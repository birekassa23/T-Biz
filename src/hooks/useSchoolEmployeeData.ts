import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { SchoolEmployee } from '../types'

// ─── SCHOOL EMPLOYEES ─────────────────────────────────────
export function useSchoolEmployees() {
  return useQuery({
    queryKey: ['school-employees'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('school_employees')
        .select('*')
        .order('full_name')
      if (error) throw error
      return data as SchoolEmployee[]
    },
  })
}

export function useSchoolEmployee(id: string) {
  return useQuery({
    queryKey: ['school-employee', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('school_employees')
        .select('*')
        .eq('id', id)
        .single()
      if (error) throw error
      return data as SchoolEmployee
    },
  })
}

export function useAddSchoolEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Omit<SchoolEmployee, 'id' | 'created_at'>) => {
      const { error } = await supabase.from('school_employees').insert(data)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['school-employees'] }),
  })
}

export function useUpdateSchoolEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<SchoolEmployee> & { id: string }) => {
      const { id, ...rest } = data
      const { error } = await supabase
        .from('school_employees')
        .update(rest)
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['school-employees'] })
      qc.invalidateQueries({ queryKey: ['school-employee', vars.id] })
    },
  })
}
