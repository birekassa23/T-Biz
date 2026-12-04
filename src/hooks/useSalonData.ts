import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { getLocalTodayStr, getLocalYearMonth } from '../lib/date'
import type { Employee, DailyIncome } from '../types'

// ─── SALON HISTORY & INCOME WITH EMPLOYEE ────────────────
export interface IncomeWithEmployee extends DailyIncome {
  employees: { full_name: string } | null
}

export function useSalonHistory(employeeId?: string) {
  return useQuery({
    queryKey: ['salon_history', employeeId ?? 'all'],
    queryFn: async () => {
      let q = supabase
        .from('daily_income')
        .select('*, employees(full_name)')
        .order('date', { ascending: false })
      if (employeeId) q = q.eq('employee_id', employeeId)
      const { data, error } = await q
      if (error) throw error
      return data as IncomeWithEmployee[]
    },
  })
}

// ─── EMPLOYEES ───────────────────────────────────────────
export function useEmployees() {
  return useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('full_name')
      if (error) throw error
      return data as Employee[]
    },
  })
}

export function useEmployee(id: string) {
  return useQuery({
    queryKey: ['employee', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('id', id)
        .single()
      if (error) throw error
      return data as Employee
    },
  })
}

export function useAddEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<Employee>) => {
      const { data: result, error } = await supabase
        .from('employees')
        .insert(data)
        .select()
        .single()
      if (error) throw error
      return result as Employee
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employees'] }),
  })
}

export function useUpdateEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Employee> & { id: string }) => {
      const { error } = await supabase.from('employees').update(data).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employees'] }),
  })
}

// ─── DAILY INCOME ─────────────────────────────────────────
export function useDailyIncome(employeeId: string) {
  return useQuery({
    queryKey: ['income', employeeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('daily_income')
        .select('*')
        .eq('employee_id', employeeId)
        .order('date', { ascending: false })
      if (error) throw error
      return data as DailyIncome[]
    },
    enabled: !!employeeId,
  })
}

export function useTodayIncome() {
  return useQuery({
    queryKey: ['income', 'today'],
    queryFn: async () => {
      const today = getLocalTodayStr()
      const { data, error } = await supabase
        .from('daily_income')
        .select('amount')
        .eq('date', today)
      if (error) throw error
      return (data as { amount: number }[]).reduce((s, r) => s + r.amount, 0)
    },
  })
}

export function useAddIncome() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<DailyIncome>) => {
      const { error } = await supabase.from('daily_income').insert(data)
      if (error) throw error
    },
    onSuccess: (_, data) => {
      qc.invalidateQueries({ queryKey: ['income', data.employee_id] })
      qc.invalidateQueries({ queryKey: ['income', 'today'] })
    },
  })
}

// My own income stats (salon employee)
export function useMyIncomeStats(employeeId: string) {
  return useQuery({
    queryKey: ['income', 'stats', employeeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('daily_income')
        .select('amount, date')
        .eq('employee_id', employeeId)
        .order('date', { ascending: false })
      if (error) throw error

      const now = new Date()
      const currentYear = now.getFullYear()
      const currentMonth = now.getMonth() + 1
      const today = getLocalTodayStr(now)
      const records = data as { amount: number; date: string }[]

      const monthTotal = records
        .filter((r) => {
          const ym = getLocalYearMonth(r.date)
          return ym !== null && ym.year === currentYear && ym.month === currentMonth
        })
        .reduce((s, r) => s + r.amount, 0)

      const todayTotal = records
        .filter((r) => r.date === today)
        .reduce((s, r) => s + r.amount, 0)

      return { monthTotal, todayTotal, count: records.length }
    },
    enabled: !!employeeId,
  })
}
