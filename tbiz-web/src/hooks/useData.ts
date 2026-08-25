import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Student, Payment, Employee, DailyIncome, StockItem } from '../types'

// ─── STUDENTS ────────────────────────────────────────────
export function useStudents(course: string) {
  return useQuery({
    queryKey: ['students', course],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('course', course)
        .order('full_name')
      if (error) throw error
      return data as Student[]
    },
  })
}

export function useStudent(id: string) {
  return useQuery({
    queryKey: ['student', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('id', id)
        .single()
      if (error) throw error
      return data as Student
    },
  })
}

export function useOverdueStudents() {
  return useQuery({
    queryKey: ['students', 'overdue'],
    queryFn: async () => {
      // Get all active students
      const { data: students, error } = await supabase
        .from('students')
        .select('*')
        .eq('is_active', true)
      if (error) throw error

      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      // For each student, check last payment
      const overdue: Student[] = []
      for (const student of students as Student[]) {
        const { data: payments } = await supabase
          .from('payments')
          .select('payment_date')
          .eq('student_id', student.id)
          .order('payment_date', { ascending: false })
          .limit(1)

        const lastDate = payments?.[0]?.payment_date
          ? new Date(payments[0].payment_date)
          : new Date(student.enrolled_date)

        if (lastDate < thirtyDaysAgo) {
          overdue.push(student)
        }
      }
      return overdue
    },
  })
}

export function useAddStudent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<Student>) => {
      const { error } = await supabase.from('students').insert(data)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['students'] }),
  })
}

export function useUpdateStudent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Student> & { id: string }) => {
      const { error } = await supabase.from('students').update(data).eq('id', id)
      if (error) throw error
    },
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['students'] })
      qc.invalidateQueries({ queryKey: ['student', id] })
    },
  })
}

// ─── PAYMENTS ────────────────────────────────────────────
export function usePayments(studentId: string) {
  return useQuery({
    queryKey: ['payments', studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('student_id', studentId)
        .order('payment_date', { ascending: false })
      if (error) throw error
      return data as Payment[]
    },
  })
}

export function useAddPayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<Payment>) => {
      const { error } = await supabase.from('payments').insert(data)
      if (error) throw error
    },
    onSuccess: (_, data) => {
      qc.invalidateQueries({ queryKey: ['payments', data.student_id] })
      qc.invalidateQueries({ queryKey: ['students', 'overdue'] })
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
      const today = new Date().toISOString().split('T')[0]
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

// ─── STOCK ───────────────────────────────────────────────
export function useStock() {
  return useQuery({
    queryKey: ['stock'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stock_items')
        .select('*')
        .order('name')
      if (error) throw error
      return data as StockItem[]
    },
  })
}

export function useLowStockCount() {
  return useQuery({
    queryKey: ['stock', 'low'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stock_items')
        .select('quantity, low_stock_threshold')
      if (error) throw error
      return (data as StockItem[]).filter(
        (i) => i.quantity <= i.low_stock_threshold
      ).length
    },
  })
}

export function useAddStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<StockItem>) => {
      const { error } = await supabase.from('stock_items').insert(data)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['stock'] }),
  })
}

export function useUpdateStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<StockItem> & { id: string }) => {
      const { error } = await supabase
        .from('stock_items')
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['stock'] }),
  })
}

export function useDeleteStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('stock_items').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['stock'] }),
  })
}
