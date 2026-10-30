import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores'
import type { Profile } from '../types'

// ─── SALON EMPLOYEE PROFILES & ACCESS ─────────────────────
let serverHasCanManageSchoolColumn: boolean | null =
  typeof window !== 'undefined' && localStorage.getItem('tbiz_has_school_col') === 'false'
    ? false
    : null

export function checkAndCacheSchoolColumn(row: any) {
  if (row && typeof row === 'object') {
    const hasCol = 'can_manage_school' in row
    serverHasCanManageSchoolColumn = hasCol
    try {
      localStorage.setItem('tbiz_has_school_col', hasCol ? 'true' : 'false')
    } catch {
      // Ignore localStorage write error
    }
  }
}

export function useEmployeeProfile(employeeId?: string) {
  return useQuery({
    queryKey: ['employee-profile', employeeId ?? ''],
    queryFn: async () => {
      if (!employeeId) return null
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('employee_id', employeeId)
        .maybeSingle()
      if (error) throw error
      if (!data) return null
      checkAndCacheSchoolColumn(data)
      const prof = { ...(data as Profile) }
      const local = localStorage.getItem(`tbiz_school_access_${prof.id}`)
      if (local !== null) {
        prof.can_manage_school = local === 'true'
      }
      return prof
    },
    enabled: !!employeeId,
  })
}

export function useAllSalonProfiles() {
  return useQuery({
    queryKey: ['salon-profiles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'salon_employee')
      if (error) throw error
      if (data && data.length > 0) {
        checkAndCacheSchoolColumn(data[0])
      }
      return (data as Profile[]).map((p) => {
        const local = localStorage.getItem(`tbiz_school_access_${p.id}`)
        return local !== null ? { ...p, can_manage_school: local === 'true' } : p
      })
    },
  })
}

export function useAllProfiles() {
  return useQuery({
    queryKey: ['all-profiles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, role, employee_id')
      if (error) return []
      return (data || []) as Profile[]
    },
  })
}

export function useToggleStockAccess() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ profileId, canManageStock }: { profileId: string; canManageStock: boolean }) => {
      const { error } = await supabase
        .from('profiles')
        .update({ can_manage_stock: canManageStock })
        .eq('id', profileId)
      if (error) throw error

      const { profile, setProfile } = useAuthStore.getState()
      if (profile && profile.id === profileId) {
        setProfile({ ...profile, can_manage_stock: canManageStock })
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employee-profile'] })
      qc.invalidateQueries({ queryKey: ['salon-profiles'] })
      qc.invalidateQueries({ queryKey: ['employees'] })
    },
  })
}

export function useToggleSchoolAccess() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ profileId, canManageSchool }: { profileId: string; canManageSchool: boolean }) => {
      // 1. Persist locally for immediate zero-latency and offline / pre-migration availability
      localStorage.setItem(`tbiz_school_access_${profileId}`, canManageSchool ? 'true' : 'false')

      // 2. Only attempt Supabase update if database column exists (prevents HTTP 400 Bad Request in console)
      if (serverHasCanManageSchoolColumn !== false) {
        try {
          const { error } = await supabase
            .from('profiles')
            .update({ can_manage_school: canManageSchool })
            .eq('id', profileId)

          if (error) {
            if (error.code === 'PGRST204' || error.message?.includes('can_manage_school')) {
              serverHasCanManageSchoolColumn = false
              try {
                localStorage.setItem('tbiz_has_school_col', 'false')
              } catch {}
            } else {
              throw error
            }
          } else {
            serverHasCanManageSchoolColumn = true
            try {
              localStorage.setItem('tbiz_has_school_col', 'true')
            } catch {}
          }
        } catch (err: any) {
          if (err?.code === 'PGRST204' || err?.message?.includes('can_manage_school')) {
            serverHasCanManageSchoolColumn = false
            try {
              localStorage.setItem('tbiz_has_school_col', 'false')
            } catch {}
          } else {
            throw err
          }
        }
      }

      const { profile, setProfile } = useAuthStore.getState()
      if (profile && profile.id === profileId) {
        setProfile({ ...profile, can_manage_school: canManageSchool })
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employee-profile'] })
      qc.invalidateQueries({ queryKey: ['salon-profiles'] })
      qc.invalidateQueries({ queryKey: ['employees'] })
    },
  })
}

export function useLinkEmployeeProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      profileId,
      employeeId,
      canManageStock,
      canManageSchool,
    }: {
      profileId: string
      employeeId: string
      canManageStock?: boolean
      canManageSchool?: boolean
    }) => {
      if (canManageSchool !== undefined) {
        localStorage.setItem(`tbiz_school_access_${profileId}`, canManageSchool ? 'true' : 'false')
      }
      const updates: { employee_id: string; can_manage_stock?: boolean; can_manage_school?: boolean } = { employee_id: employeeId }
      if (canManageStock !== undefined) {
        updates.can_manage_stock = canManageStock
      }
      try {
        if (canManageSchool !== undefined) {
          updates.can_manage_school = canManageSchool
        }
        const { error } = await supabase
          .from('profiles')
          .update(updates)
          .eq('id', profileId)
        if (error) {
          // If can_manage_school failed due to missing column, retry without it
          if (error.code === 'PGRST204' && updates.can_manage_school !== undefined) {
            delete updates.can_manage_school
            await supabase.from('profiles').update(updates).eq('id', profileId)
          } else {
            throw error
          }
        }
      } catch (err: any) {
        if (err?.code === 'PGRST204' && updates.can_manage_school !== undefined) {
          delete updates.can_manage_school
          await supabase.from('profiles').update(updates).eq('id', profileId)
        } else {
          throw err
        }
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employee-profile'] })
      qc.invalidateQueries({ queryKey: ['salon-profiles'] })
      qc.invalidateQueries({ queryKey: ['employees'] })
    },
  })
}
