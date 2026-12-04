import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores'
import type { Profile } from '../types'

// ─── SALON EMPLOYEE PROFILES & ACCESS ─────────────────────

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
      return (data as Profile | null) ?? null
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
      return (data ?? []) as Profile[]
    },
  })
}

export function useAllProfiles() {
  return useQuery({
    queryKey: ['all-profiles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, role, employee_id, school_employee_id, can_manage_stock, can_manage_school')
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
      qc.invalidateQueries({ queryKey: ['all-profiles'] })
    },
  })
}

export function useToggleSchoolAccess() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ profileId, canManageSchool }: { profileId: string; canManageSchool: boolean }) => {
      const { error } = await supabase
        .from('profiles')
        .update({ can_manage_school: canManageSchool })
        .eq('id', profileId)
      if (error) throw error

      const { profile, setProfile } = useAuthStore.getState()
      if (profile && profile.id === profileId) {
        setProfile({ ...profile, can_manage_school: canManageSchool })
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employee-profile'] })
      qc.invalidateQueries({ queryKey: ['salon-profiles'] })
      qc.invalidateQueries({ queryKey: ['employees'] })
      qc.invalidateQueries({ queryKey: ['all-profiles'] })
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
      const updates: { employee_id: string; can_manage_stock?: boolean; can_manage_school?: boolean } = {
        employee_id: employeeId,
      }
      if (canManageStock !== undefined) {
        updates.can_manage_stock = canManageStock
      }
      if (canManageSchool !== undefined) {
        updates.can_manage_school = canManageSchool
      }
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', profileId)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employee-profile'] })
      qc.invalidateQueries({ queryKey: ['salon-profiles'] })
      qc.invalidateQueries({ queryKey: ['employees'] })
      qc.invalidateQueries({ queryKey: ['all-profiles'] })
    },
  })
}
