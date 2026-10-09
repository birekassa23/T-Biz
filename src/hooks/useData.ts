import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores'
import type { Profile, Student, Payment, Employee, SchoolEmployee, DailyIncome, StockItem, StockUsage, StockTransaction, SchoolStockItem, SchoolStockCategory } from '../types'

// ─── STUDENTS ────────────────────────────────────────────
export function useStudents(course: string | string[]) {
  const courses = Array.isArray(course) ? course : [course]
  return useQuery({
    queryKey: ['students', courses],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .in('course', courses)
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

// All payments with student info — school history
export interface PaymentWithStudent extends Payment {
  students: { full_name: string; course: string }
}
export function useSchoolHistory() {
  return useQuery({
    queryKey: ['school_history'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('payments')
        .select('*, students(full_name, course)')
        .order('payment_date', { ascending: false })
      if (error) throw error
      return data as PaymentWithStudent[]
    },
  })
}

// Income history with employee name — salon history (owner: all, employee: own via RLS)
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
      return data as Profile | null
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
      return data as Profile[]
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
      const updates: { employee_id: string; can_manage_stock?: boolean; can_manage_school?: boolean } = { employee_id: employeeId }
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
    },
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
      const today = now.toISOString().split('T')[0]
      const records = data as { amount: number; date: string }[]

      const monthTotal = records
        .filter((r) => {
          const d = new Date(r.date)
          return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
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

// All students regardless of course (school employee dashboard)
export function useAllStudents() {
  return useQuery({
    queryKey: ['students', 'all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('students')
        .select('id, course, is_active')
        .eq('is_active', true)
      if (error) throw error
      return data as { id: string; course: string; is_active: boolean }[]
    },
  })
}

// ─── STOCK ───────────────────────────────────────────────
export function useStock() {
  return useQuery({
    queryKey: ['stock', 'salon'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stock_items')
        .select('*')
        .not('name', 'ilike', '[School%')
        .order('name')
      if (error) throw error
      return data as StockItem[]
    },
  })
}

export function useLowStockCount() {
  return useQuery({
    queryKey: ['stock', 'salon', 'low'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stock_items')
        .select('name, quantity, low_stock_threshold')
        .not('name', 'ilike', '[School%')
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

// ─── SCHOOL STOCK ─────────────────────────────────────────
export function useSchoolStock(category?: SchoolStockCategory | 'all') {
  return useQuery({
    queryKey: ['stock', 'school', category ?? 'all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stock_items')
        .select('*')
        .ilike('name', '[School%')
        .order('name')
      if (error) throw error

      const parsed: SchoolStockItem[] = (data || []).map((row) => {
        const match = row.name.match(/^\[School:([a-z]+)\]\s*(.*)$/i)
        const cat = (match ? match[1].toLowerCase() : 'general') as SchoolStockCategory
        const displayName = match ? match[2] : row.name.replace(/^\[School\]\s*/i, '')
        return {
          ...row,
          displayName,
          category: (['computer', 'music', 'general'].includes(cat) ? cat : 'general') as SchoolStockCategory,
        }
      })

      if (category && category !== 'all') {
        return parsed.filter((i) => i.category === category)
      }
      return parsed
    },
  })
}

export function useSchoolStockItem(id: string) {
  return useQuery({
    queryKey: ['stock', 'school', 'item', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stock_items')
        .select('*')
        .eq('id', id)
        .single()
      if (error) throw error

      const match = data.name.match(/^\[School:([a-z]+)\]\s*(.*)$/i)
      const cat = (match ? match[1].toLowerCase() : 'general') as SchoolStockCategory
      const displayName = match ? match[2] : data.name.replace(/^\[School\]\s*/i, '')
      return {
        ...data,
        displayName,
        category: (['computer', 'music', 'general'].includes(cat) ? cat : 'general') as SchoolStockCategory,
      } as SchoolStockItem
    },
    enabled: !!id,
  })
}

export function useSchoolLowStockCount() {
  return useQuery({
    queryKey: ['stock', 'school', 'low'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stock_items')
        .select('name, quantity, low_stock_threshold')
        .ilike('name', '[School%')
      if (error) throw error
      return (data || []).filter(
        (i) => i.quantity <= i.low_stock_threshold
      ).length
    },
  })
}

export function useAddSchoolStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      displayName,
      category,
      quantity,
      unit,
      low_stock_threshold,
    }: {
      displayName: string
      category: SchoolStockCategory
      quantity: number
      unit: string
      low_stock_threshold: number
    }) => {
      const fullName = `[School:${category}] ${displayName.trim()}`
      const { error } = await supabase.from('stock_items').insert({
        name: fullName,
        quantity,
        unit,
        low_stock_threshold,
      })
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
    },
  })
}

export function useUpdateSchoolStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      displayName,
      category,
      quantity,
      unit,
      low_stock_threshold,
    }: {
      id: string
      displayName: string
      category: SchoolStockCategory
      quantity: number
      unit: string
      low_stock_threshold: number
    }) => {
      const fullName = `[School:${category}] ${displayName.trim()}`
      const { error } = await supabase
        .from('stock_items')
        .update({
          name: fullName,
          quantity,
          unit,
          low_stock_threshold,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
    },
  })
}

export function useDeleteSchoolStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('stock_items').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
    },
  })
}

export function useAdjustSchoolStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      itemId,
      changeAmount,
      reason,
    }: {
      itemId: string
      changeAmount: number
      reason: string
    }) => {
      const { data: current, error: fetchErr } = await supabase
        .from('stock_items')
        .select('quantity')
        .eq('id', itemId)
        .single()
      if (fetchErr) throw fetchErr

      const newQty = Math.max(0, current.quantity + changeAmount)

      const { error: updateErr } = await supabase
        .from('stock_items')
        .update({
          quantity: newQty,
          updated_at: new Date().toISOString(),
        })
        .eq('id', itemId)
      if (updateErr) throw updateErr

      const { data: { user } } = await supabase.auth.getUser()
      await supabase.from('stock_transactions').insert({
        stock_item_id: itemId,
        quantity_added: changeAmount,
        notes: reason || (changeAmount > 0 ? 'Restocked' : 'Supplies used'),
        created_by: user?.id ?? null,
      })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-transactions'] })
    },
  })
}

// ─── STOCK RESTOCKING ─────────────────────────────────────
export function useRestockItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      itemId,
      quantityToAdd,
      notes,
    }: {
      itemId: string
      quantityToAdd: number
      notes?: string
    }) => {
      // Fetch current quantity
      const { data: current, error: fetchErr } = await supabase
        .from('stock_items')
        .select('quantity')
        .eq('id', itemId)
        .single()
      if (fetchErr) throw fetchErr

      // Update quantity
      const { error: updateErr } = await supabase
        .from('stock_items')
        .update({ quantity: (current as StockItem).quantity + quantityToAdd, updated_at: new Date().toISOString() })
        .eq('id', itemId)
      if (updateErr) throw updateErr

      // Log the restock event
      const { data: { user } } = await supabase.auth.getUser()
      const { error: logErr } = await supabase.from('stock_transactions').insert({
        stock_item_id: itemId,
        quantity_added: quantityToAdd,
        notes: notes || null,
        created_by: user?.id ?? null,
      })
      if (logErr) throw logErr
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-transactions'] })
    },
  })
}

export function useStockTransactions(itemId?: string) {
  return useQuery({
    queryKey: ['stock-transactions', itemId ?? 'all'],
    queryFn: async () => {
      let q = supabase
        .from('stock_transactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50)
      if (itemId) q = q.eq('stock_item_id', itemId)
      const { data, error } = await q
      if (error) throw error
      return data as StockTransaction[]
    },
  })
}




// ─── STOCK USAGE ─────────────────────────────────────────
export function useStockUsageByIncome(incomeId: string) {
  return useQuery({
    queryKey: ['stock_usage', incomeId],
    queryFn: async () => {
      if (!incomeId) return []
      const { data, error } = await supabase
        .from('stock_usage')
        .select('*, stock_items(name, unit)')
        .eq('daily_income_id', incomeId)
      if (error) throw error
      return data as (StockUsage & { stock_items: { name: string; unit: string } })[]
    },
    enabled: !!incomeId,
  })
}

export interface UsedMaterialInput {
  stock_item_id: string
  quantity_used: number
}

export function useRecordIncomeWithMaterials() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      income,
      materials,
    }: {
      income: { employee_id: string; date: string; amount: number; notes: string | null }
      materials: UsedMaterialInput[]
    }) => {
      // 1. Insert daily income
      const { data: incomeData, error: incomeErr } = await supabase
        .from('daily_income')
        .insert(income)
        .select()
        .single()
      if (incomeErr) throw incomeErr

      if (materials.length === 0) return incomeData

      // 2. Insert stock_usage rows
      const usageRows = materials.map((m) => ({
        daily_income_id: incomeData.id,
        stock_item_id: m.stock_item_id,
        quantity_used: m.quantity_used,
      }))
      const { error: usageErr } = await supabase.from('stock_usage').insert(usageRows)
      if (usageErr) throw usageErr

      // 3. Deduct each material from stock_items quantity
      for (const m of materials) {
        const { data: item } = await supabase
          .from('stock_items')
          .select('quantity')
          .eq('id', m.stock_item_id)
          .single()
        if (item) {
          const newQty = Math.max(0, item.quantity - m.quantity_used)
          await supabase
            .from('stock_items')
            .update({ quantity: newQty, updated_at: new Date().toISOString() })
            .eq('id', m.stock_item_id)
        }
      }
      return incomeData
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['income'] })
      qc.invalidateQueries({ queryKey: ['daily_income'] })
      qc.invalidateQueries({ queryKey: ['salon_history'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock_usage'] })
    },
  })
}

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
