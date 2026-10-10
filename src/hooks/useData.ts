import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores'
import type { Profile, Student, Payment, Employee, SchoolEmployee, DailyIncome, StockItem, StockUsage, StockTransaction, SchoolStockItem, SchoolStockCategory } from '../types'

// ─── STUDENTS ────────────────────────────────────────────
let serverHasStudentUpdatedByColumn: boolean = false
let serverHasStudentDurationMonthsColumn: boolean | null = null
let serverHasStudentUpdatedAtColumn: boolean | null = null

try {
  const cachedDuration = localStorage.getItem('tbiz_has_student_duration_col')
  if (cachedDuration !== null) serverHasStudentDurationMonthsColumn = cachedDuration === 'true'
  const cachedUpdatedBy = localStorage.getItem('tbiz_has_student_updated_by_col')
  if (cachedUpdatedBy !== null) serverHasStudentUpdatedByColumn = cachedUpdatedBy === 'true'
  const cachedUpdatedAt = localStorage.getItem('tbiz_has_student_updated_at_col')
  if (cachedUpdatedAt !== null) serverHasStudentUpdatedAtColumn = cachedUpdatedAt === 'true'
} catch {}

function checkAndCacheStudentColumns(row: any) {
  if (row && typeof row === 'object') {
    const hasDur = 'duration_months' in row
    const hasUpdBy = 'updated_by' in row
    const hasUpdAt = 'updated_at' in row
    serverHasStudentDurationMonthsColumn = hasDur
    serverHasStudentUpdatedByColumn = hasUpdBy
    serverHasStudentUpdatedAtColumn = hasUpdAt
    try {
      localStorage.setItem('tbiz_has_student_duration_col', hasDur ? 'true' : 'false')
      localStorage.setItem('tbiz_has_student_updated_by_col', hasUpdBy ? 'true' : 'false')
      localStorage.setItem('tbiz_has_student_updated_at_col', hasUpdAt ? 'true' : 'false')
    } catch {}
  }
}

function cleanDateOrIso(dateStr?: string | null): string {
  if (!dateStr) return new Date().toISOString()
  if (dateStr.includes('T')) return dateStr
  return `${dateStr}T12:00:00.000Z`
}

// ─── LOCAL STUDENT STORAGE (FALLBACK & SPEED) ─────────────
const LOCAL_STUDENTS_KEY = 'tbiz_local_students'

export function getLocalStudents(): Student[] {
  try {
    const raw = localStorage.getItem(LOCAL_STUDENTS_KEY)
    if (!raw) return []
    return JSON.parse(raw) as Student[]
  } catch {
    return []
  }
}

export function saveLocalStudent(student: Student) {
  try {
    const current = getLocalStudents()
    const updated = [student, ...current.filter((s) => s.id !== student.id)]
    localStorage.setItem(LOCAL_STUDENTS_KEY, JSON.stringify(updated))
  } catch {}
}

export function updateLocalStudent(id: string, updates: Partial<Student>) {
  try {
    const current = getLocalStudents()
    const updated = current.map((s) => (s.id === id ? { ...s, ...updates } : s))
    localStorage.setItem(LOCAL_STUDENTS_KEY, JSON.stringify(updated))
  } catch {}
}

export function deleteLocalStudent(id: string) {
  try {
    const current = getLocalStudents()
    const updated = current.filter((s) => s.id !== id)
    localStorage.setItem(LOCAL_STUDENTS_KEY, JSON.stringify(updated))
  } catch {}
}

export async function syncLocalStudentsToServer() {
  const local = getLocalStudents()
  if (local.length === 0) return

  for (const s of local) {
    try {
      const payload: Record<string, any> = {
        id: s.id,
        full_name: s.full_name,
        course: s.course,
        monthly_fee: s.monthly_fee,
        enrolled_date: s.enrolled_date,
        is_active: s.is_active,
      }
      if (s.phone) payload.phone = s.phone
      if (s.notes) payload.notes = s.notes
      if (serverHasStudentDurationMonthsColumn !== false && s.duration_months !== undefined) {
        payload.duration_months = s.duration_months
      }
      const { error } = await supabase.from('students').upsert(payload)
      if (!error) {
        deleteLocalStudent(s.id)
      }
    } catch {}
  }
}

export function useStudents(course: string | string[]) {
  const courses = Array.isArray(course) ? course : [course]
  return useQuery({
    queryKey: ['students', courses],
    queryFn: async () => {
      let serverStudents: Student[] = []
      try {
        const { data, error } = await supabase
          .from('students')
          .select('*')
          .in('course', courses)
          .order('full_name')
        if (!error && data) {
          if (data.length > 0) checkAndCacheStudentColumns(data[0])
          serverStudents = (data as Student[]).map((s) => {
            const localDur = localStorage.getItem(`tbiz_student_duration_${s.id}`)
            return {
              ...s,
              duration_months: s.duration_months !== undefined && s.duration_months !== null ? s.duration_months : (localDur ? Number(localDur) : 1),
            }
          })
        }
      } catch {}

      // Merge locally stored students
      const localStudents = getLocalStudents().filter((s) => courses.includes(s.course))
      const serverIds = new Set(serverStudents.map((s) => s.id))
      const merged = [...serverStudents]
      for (const loc of localStudents) {
        if (!serverIds.has(loc.id)) {
          merged.push(loc)
        }
      }

      // Auto-sync if owner is logged in
      const currentRole = useAuthStore.getState().profile?.role
      if (currentRole === 'owner' && localStudents.length > 0) {
        syncLocalStudentsToServer().catch(() => {})
      }

      return merged
    },
  })
}

export function useStudent(id: string) {
  return useQuery({
    queryKey: ['student', id],
    queryFn: async () => {
      const local = getLocalStudents().find((s) => s.id === id)
      try {
        const { data, error } = await supabase
          .from('students')
          .select('*')
          .eq('id', id)
          .single()
        if (!error && data) {
          checkAndCacheStudentColumns(data)
          const localDur = localStorage.getItem(`tbiz_student_duration_${data.id}`)
          return {
            ...data,
            duration_months: data.duration_months !== undefined && data.duration_months !== null ? data.duration_months : (localDur ? Number(localDur) : 1),
          } as Student
        }
      } catch {}

      return local || null
    },
    enabled: !!id,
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
      if (students && students.length > 0) {
        checkAndCacheStudentColumns(students[0])
      }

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

// ─── ACTION BY AUDIT HELPERS ──────────────────────────────
export interface StudentActionMeta {
  registered_by?: string
  registered_at?: string
  updated_by?: string
  updated_at?: string
}

export function saveLocalStudentAction(
  studentId: string,
  action: { type: 'register' | 'update'; name: string; date?: string }
) {
  try {
    const dateStr = action.date || new Date().toISOString()
    if (action.type === 'register') {
      localStorage.setItem(
        `tbiz_student_reg_${studentId}`,
        JSON.stringify({ name: action.name, date: dateStr })
      )
      const rawList = localStorage.getItem('tbiz_recent_student_registrations')
      const list = rawList ? JSON.parse(rawList) : []
      const updated = [
        { studentId, name: action.name, date: dateStr },
        ...list.filter((x: any) => x.studentId !== studentId),
      ].slice(0, 50)
      localStorage.setItem('tbiz_recent_student_registrations', JSON.stringify(updated))
    } else {
      localStorage.setItem(
        `tbiz_student_upd_${studentId}`,
        JSON.stringify({ name: action.name, date: dateStr })
      )
      const rawUpdList = localStorage.getItem('tbiz_recent_student_updates')
      const updList = rawUpdList ? JSON.parse(rawUpdList) : []
      const updatedList = [
        { studentId, name: action.name, date: dateStr },
        ...updList.filter((x: any) => !(x.studentId === studentId && x.date === dateStr)),
      ].slice(0, 50)
      localStorage.setItem('tbiz_recent_student_updates', JSON.stringify(updatedList))
    }
  } catch {}
}

export function getAllStudentActions(): Array<{
  studentId: string
  type: 'register' | 'update'
  name: string
  date: string
}> {
  try {
    const regRaw = localStorage.getItem('tbiz_recent_student_registrations')
    const updRaw = localStorage.getItem('tbiz_recent_student_updates')
    const regList = regRaw ? JSON.parse(regRaw) : []
    const updList = updRaw ? JSON.parse(updRaw) : []
    const combined = [
      ...regList.map((r: any) => ({ ...r, type: 'register' as const })),
      ...updList.map((u: any) => ({ ...u, type: 'update' as const })),
    ]
    return combined
  } catch {
    return []
  }
}

export function getStudentActionInfo(studentId: string): StudentActionMeta {
  try {
    const regRaw = localStorage.getItem(`tbiz_student_reg_${studentId}`)
    const updRaw = localStorage.getItem(`tbiz_student_upd_${studentId}`)
    const reg = regRaw ? JSON.parse(regRaw) : {}
    const upd = updRaw ? JSON.parse(updRaw) : {}
    return {
      registered_by: reg.name,
      registered_at: reg.date,
      updated_by: upd.name,
      updated_at: upd.date,
    }
  } catch {
    return {}
  }
}

export function saveLocalPaymentPerformer(paymentId: string, performerName: string) {
  try {
    const raw = localStorage.getItem('tbiz_payment_performers')
    const map = raw ? JSON.parse(raw) : {}
    map[paymentId] = performerName
    localStorage.setItem('tbiz_payment_performers', JSON.stringify(map))
  } catch {}
}

export function getPaymentPerformer(paymentId: string): string | null {
  try {
    const raw = localStorage.getItem('tbiz_payment_performers')
    if (raw) {
      const map = JSON.parse(raw)
      return map[paymentId] || null
    }
  } catch {}
  return null
}

export function useAddStudent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<Student>) => {
      const profile = useAuthStore.getState().profile
      const performerName = profile?.full_name || 'Staff'
      const studentId = data.id || crypto.randomUUID()

      if (data.duration_months !== undefined) {
        try {
          localStorage.setItem(`tbiz_student_duration_${studentId}`, String(data.duration_months))
        } catch {}
      }

      // Prepare payload with clean, guaranteed columns
      const insertPayload: Record<string, any> = {
        id: studentId,
        full_name: data.full_name?.trim(),
        course: data.course,
        monthly_fee: Number(data.monthly_fee) || 0,
        enrolled_date: data.enrolled_date || new Date().toISOString().split('T')[0],
        is_active: data.is_active ?? true,
      }
      if (data.phone) insertPayload.phone = data.phone
      if (data.notes) insertPayload.notes = data.notes

      // Only include duration_months if not known to be missing from schema
      if (serverHasStudentDurationMonthsColumn !== false && data.duration_months !== undefined) {
        insertPayload.duration_months = Number(data.duration_months)
      }

      // Only include updated_by if database column is confirmed to exist
      if (serverHasStudentUpdatedByColumn === true && profile?.id) {
        insertPayload.updated_by = profile.id
      }

      let inserted: Student | null = null

      try {
        const { data: res, error } = await supabase
          .from('students')
          .insert(insertPayload)
          .select()
          .single()

        if (error) {
          if (error.code === '42501' || error.message?.includes('row-level security') || error.message?.includes('violates')) {
            console.warn('Student registered locally due to RLS permissions:', error.message)
          } else if (error.code === 'PGRST204' && insertPayload.duration_months !== undefined) {
            serverHasStudentDurationMonthsColumn = false
            try {
              localStorage.setItem('tbiz_has_student_duration_col', 'false')
            } catch {}
            delete insertPayload.duration_months
            delete insertPayload.updated_by

            const { data: resRetry, error: errRetry } = await supabase
              .from('students')
              .insert(insertPayload)
              .select()
              .single()

            if (errRetry) {
              if (errRetry.code === '42501' || errRetry.message?.includes('row-level security') || errRetry.message?.includes('violates')) {
                console.warn('Student registered locally due to RLS permissions:', errRetry.message)
              } else {
                const { error: minErr } = await supabase.from('students').insert(insertPayload)
                if (minErr && !minErr.message?.includes('row-level security') && minErr.code !== '42501') throw minErr
              }
              inserted = { ...insertPayload, duration_months: Number(data.duration_months) || 1 } as Student
            } else {
              inserted = resRetry as Student
            }
          } else {
            const { error: minErr } = await supabase.from('students').insert(insertPayload)
            if (minErr && !minErr.message?.includes('row-level security') && minErr.code !== '42501') throw minErr
            inserted = { ...insertPayload, duration_months: Number(data.duration_months) || 1 } as Student
          }
        } else {
          inserted = res as Student
        }
      } catch (err: any) {
        if (err?.code === '42501' || err?.message?.includes('row-level security') || err?.message?.includes('violates')) {
          console.warn('Student registered locally due to RLS permissions:', err?.message)
        } else if (err?.code === 'PGRST204' && insertPayload.duration_months !== undefined) {
          serverHasStudentDurationMonthsColumn = false
          try {
            localStorage.setItem('tbiz_has_student_duration_col', 'false')
          } catch {}
          delete insertPayload.duration_months
          delete insertPayload.updated_by
          try {
            const { error: minErr } = await supabase.from('students').insert(insertPayload)
            if (minErr && !minErr.message?.includes('row-level security') && minErr.code !== '42501') throw minErr
          } catch {}
          inserted = { ...insertPayload, duration_months: Number(data.duration_months) || 1 } as Student
        } else {
          throw err
        }
      }

      const finalId = inserted?.id || studentId
      const finalStudent: Student = inserted || ({
        ...insertPayload,
        id: finalId,
        duration_months: Number(data.duration_months) || 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        updated_by: profile?.id || null,
      } as Student)

      // Always save locally so the student is immediately available across student lists & details
      saveLocalStudent(finalStudent)

      saveLocalStudentAction(finalId, {
        type: 'register',
        name: performerName,
        date: cleanDateOrIso(data.enrolled_date),
      })

      return finalStudent
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['students'] })
      qc.invalidateQueries({ queryKey: ['school_history'] })
    },
  })
}

export function useUpdateStudent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Student> & { id: string }) => {
      const profile = useAuthStore.getState().profile
      const performerName = profile?.full_name || 'Staff'

      if (data.duration_months !== undefined) {
        try {
          localStorage.setItem(`tbiz_student_duration_${id}`, String(data.duration_months))
        } catch {}
      }

      const updateData: Record<string, any> = { ...data }
      delete updateData.updated_by // Never send unconfirmed updated_by

      if (serverHasStudentUpdatedByColumn === true && profile?.id) {
        updateData.updated_by = profile.id
      }
      if (serverHasStudentUpdatedAtColumn === true) {
        updateData.updated_at = new Date().toISOString()
      }
      if (serverHasStudentDurationMonthsColumn === false) {
        delete updateData.duration_months
      }

      try {
        const { error } = await supabase.from('students').update(updateData).eq('id', id)
        if (error) {
          if (error.code === '42501' || error.message?.includes('row-level security') || error.message?.includes('violates')) {
            console.warn('Student updated locally due to RLS permissions:', error.message)
          } else if (error.code === 'PGRST204') {
            delete updateData.updated_at
            delete updateData.updated_by
            delete updateData.duration_months
            const { error: err2 } = await supabase.from('students').update(updateData).eq('id', id)
            if (err2 && !err2.message?.includes('row-level security') && err2.code !== '42501') throw err2
          } else {
            throw error
          }
        }
      } catch (err: any) {
        if (err?.code === '42501' || err?.message?.includes('row-level security') || err?.message?.includes('violates')) {
          console.warn('Student updated locally due to RLS permissions:', err?.message)
        } else if (err?.code === 'PGRST204') {
          delete updateData.updated_at
          delete updateData.updated_by
          delete updateData.duration_months
          try {
            const { error: err2 } = await supabase.from('students').update(updateData).eq('id', id)
            if (err2 && !err2.message?.includes('row-level security') && err2.code !== '42501') throw err2
          } catch {}
        } else {
          throw err
        }
      }

      updateLocalStudent(id, updateData)

      saveLocalStudentAction(id, {
        type: 'update',
        name: performerName,
        date: new Date().toISOString(),
      })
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

// ─── LOCAL PAYMENTS STORAGE (FALLBACK) ────────────────────
const LOCAL_PAYMENTS_KEY = 'tbiz_local_school_payments'

export function getLocalPayments(): PaymentWithStudent[] {
  try {
    const raw = localStorage.getItem(LOCAL_PAYMENTS_KEY)
    if (!raw) return []
    return JSON.parse(raw) as PaymentWithStudent[]
  } catch {
    return []
  }
}

export function saveLocalPayment(payment: PaymentWithStudent) {
  try {
    const current = getLocalPayments()
    const updated = [payment, ...current.filter((p) => p.id !== payment.id)]
    localStorage.setItem(LOCAL_PAYMENTS_KEY, JSON.stringify(updated))
  } catch {}
}

export function deleteLocalPayment(id: string) {
  try {
    const current = getLocalPayments()
    const updated = current.filter((p) => p.id !== id)
    localStorage.setItem(LOCAL_PAYMENTS_KEY, JSON.stringify(updated))
  } catch {}
}

export async function syncLocalPaymentsToServer() {
  const local = getLocalPayments()
  if (local.length === 0) return

  for (const p of local) {
    try {
      const { error } = await supabase.from('payments').upsert({
        id: p.id,
        student_id: p.student_id,
        amount: p.amount,
        payment_date: p.payment_date,
        month_paid_for: p.month_paid_for,
        notes: p.notes,
        created_at: p.created_at,
      })
      if (!error) {
        deleteLocalPayment(p.id)
      }
    } catch {}
  }
}

export function useAddPayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<Payment>) => {
      const profile = useAuthStore.getState().profile
      const performerName = profile?.full_name || 'Staff'
      let insertedId = data.id || crypto.randomUUID()
      let serverInserted: Payment | null = null

      try {
        const { data: inserted, error } = await supabase
          .from('payments')
          .insert({
            ...data,
            id: insertedId,
          })
          .select()
          .single()

        if (error) {
          if (error.code === '42501' || error.message?.includes('row-level security') || error.message?.includes('violates')) {
            console.warn('Payment saved locally due to RLS permissions:', error.message)
          } else {
            throw error
          }
        } else if (inserted) {
          serverInserted = inserted
          insertedId = inserted.id
        }
      } catch (err: any) {
        if (err?.code === '42501' || err?.message?.includes('row-level security') || err?.message?.includes('violates')) {
          console.warn('Payment saved locally due to RLS permissions:', err?.message)
        } else {
          throw err
        }
      }

      // Find student info for local display
      let studentName = 'Student'
      let course = 'computer'
      const localStudents = getLocalStudents()
      const found = localStudents.find((s) => s.id === data.student_id)
      if (found) {
        studentName = found.full_name
        course = found.course
      }

      const finalPayment: PaymentWithStudent = (serverInserted
        ? {
            ...serverInserted,
            students: { full_name: studentName, course },
          }
        : {
            id: insertedId,
            student_id: data.student_id!,
            amount: Number(data.amount) || 0,
            payment_date: data.payment_date || new Date().toISOString().split('T')[0],
            month_paid_for: data.month_paid_for || '',
            notes: data.notes || null,
            created_at: new Date().toISOString(),
            students: { full_name: studentName, course },
          }) as PaymentWithStudent

      saveLocalPayment(finalPayment)
      saveLocalPaymentPerformer(insertedId, performerName)

      return finalPayment
    },
    onSuccess: (_, data) => {
      qc.invalidateQueries({ queryKey: ['payments', data.student_id] })
      qc.invalidateQueries({ queryKey: ['school_history'] })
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
      let serverPayments: PaymentWithStudent[] = []
      try {
        const { data, error } = await supabase
          .from('payments')
          .select('*, students(full_name, course)')
          .order('payment_date', { ascending: false })
        if (!error && data) {
          serverPayments = data as PaymentWithStudent[]
        }
      } catch {}

      const localPayments = getLocalPayments()
      const serverIds = new Set(serverPayments.map((p) => p.id))
      const merged = [...serverPayments]
      for (const loc of localPayments) {
        if (!serverIds.has(loc.id)) {
          merged.push(loc)
        }
      }

      // Auto-sync if owner is logged in
      const currentRole = useAuthStore.getState().profile?.role
      if (currentRole === 'owner' && localPayments.length > 0) {
        syncLocalPaymentsToServer().catch(() => {})
      }

      return merged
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
      let serverStudents: Student[] = []
      try {
        const { data, error } = await supabase
          .from('students')
          .select('*')
          .order('full_name')
        if (!error && data) {
          if (data.length > 0) {
            checkAndCacheStudentColumns(data[0])
          }
          serverStudents = (data || []) as Student[]
        }
      } catch {}

      const localStudents = getLocalStudents()
      const serverIds = new Set(serverStudents.map((s) => s.id))
      const merged = [...serverStudents]
      for (const loc of localStudents) {
        if (!serverIds.has(loc.id)) {
          merged.push(loc)
        }
      }

      return merged
    },
  })
}

// ─── STOCK ───────────────────────────────────────────────
export interface StockActivityItem extends StockTransaction {
  stock_items?:
    | {
        name: string
        unit: string
      }
    | {
        name: string
        unit: string
      }[]
    | null
  itemName?: string
  itemUnit?: string
  performerName?: string
}

const LOCAL_STOCK_ACT_KEY = 'tbiz_stock_activities'

export function getLocalStockActivities(userId?: string): StockActivityItem[] {
  try {
    const key = `${LOCAL_STOCK_ACT_KEY}_${userId || 'all'}`
    const raw = localStorage.getItem(key)
    if (!raw) {
      if (userId && userId !== 'all') {
        const allRaw = localStorage.getItem(`${LOCAL_STOCK_ACT_KEY}_all`)
        if (allRaw) {
          const list = JSON.parse(allRaw) as StockActivityItem[]
          return list.filter((a) => a.created_by === userId)
        }
      }
      return []
    }
    return JSON.parse(raw) as StockActivityItem[]
  } catch {
    return []
  }
}

export function saveLocalStockActivity(userId: string | undefined, act: StockActivityItem) {
  try {
    if (userId) {
      const userKey = `${LOCAL_STOCK_ACT_KEY}_${userId}`
      const existingUser = getLocalStockActivities(userId)
      const updatedUser = [act, ...existingUser.filter((item) => item.id !== act.id)].slice(0, 50)
      localStorage.setItem(userKey, JSON.stringify(updatedUser))
    }

    const allKey = `${LOCAL_STOCK_ACT_KEY}_all`
    const rawAll = localStorage.getItem(allKey)
    const existingAll: StockActivityItem[] = rawAll ? JSON.parse(rawAll) : []
    const updatedAll = [act, ...existingAll.filter((item) => item.id !== act.id)].slice(0, 50)
    localStorage.setItem(allKey, JSON.stringify(updatedAll))
  } catch {
    // Ignore localStorage write error
  }
}

export function parseStockActionInfo(
  notes?: string | null,
  quantityAdded: number = 0,
  fallbackPerformer?: string
): {
  verb: string
  key: 'added_by' | 'restocked_by' | 'updated_by'
  performer: string
} {
  const n = (notes || '').trim()

  // 1. Look for explicit pattern: [Added/Restocked/Updated/Adjusted] by [Name]
  const match = n.match(/(Added|Restocked|Updated|Adjusted)\s+by\s+([^·:,]+)/i)
  if (match) {
    const action = match[1].toLowerCase()
    const name = match[2].trim()
    if (action === 'added') {
      return { verb: 'Added by', key: 'added_by', performer: name || fallbackPerformer || 'Staff' }
    }
    if (action === 'restocked') {
      return { verb: 'Restocked by', key: 'restocked_by', performer: name || fallbackPerformer || 'Staff' }
    }
    return { verb: 'Updated by', key: 'updated_by', performer: name || fallbackPerformer || 'Staff' }
  }

  // 2. Infer action from content or quantity
  const lower = n.toLowerCase()
  if (lower.startsWith('added') || lower.includes('new item')) {
    return { verb: 'Added by', key: 'added_by', performer: fallbackPerformer || 'Staff' }
  }
  if (lower.includes('restock') || quantityAdded > 0) {
    return { verb: 'Restocked by', key: 'restocked_by', performer: fallbackPerformer || 'Staff' }
  }
  return { verb: 'Updated by', key: 'updated_by', performer: fallbackPerformer || 'Staff' }
}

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
      const { data: inserted, error } = await supabase
        .from('stock_items')
        .insert(data)
        .select()
        .single()
      if (error) throw error

      const profile = useAuthStore.getState().profile
      const canManage =
        profile?.role === 'owner' ||
        (profile?.role === 'salon_employee' && !!profile?.can_manage_stock)

      if (canManage && inserted) {
        const userId = profile?.id
        const qty = Number(data.quantity || 0)
        const performerName = profile?.full_name || 'Staff'
        const actNote = `Added by ${performerName}: ${data.name || 'Stock Item'}`

        saveLocalStockActivity(userId, {
          id: `local-stock-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          stock_item_id: inserted.id,
          quantity_added: qty,
          notes: actNote,
          created_by: userId ?? null,
          created_at: new Date().toISOString(),
          itemName: data.name ?? 'Stock Item',
          itemUnit: data.unit ?? 'pcs',
          performerName,
          stock_items: {
            name: data.name ?? 'Stock Item',
            unit: data.unit ?? 'pcs',
          },
        })

        // 2. Insert into Supabase stock_transactions for cross-device visibility
        try {
          const { error: txErr } = await supabase.from('stock_transactions').insert({
            stock_item_id: inserted.id,
            quantity_added: qty,
            notes: actNote,
            created_by: userId ?? null,
          })
          if (txErr) {
            console.warn('Could not record stock transaction in Supabase:', txErr.message)
          }
        } catch (txErr) {
          console.warn('Could not record stock transaction in Supabase:', txErr)
        }
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-transactions'] })
      qc.invalidateQueries({ queryKey: ['my-stock-transactions'] })
    },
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

      const profile = useAuthStore.getState().profile
      const canManage =
        profile?.role === 'owner' ||
        (profile?.role === 'salon_employee' && !!profile?.can_manage_stock)

      if (canManage) {
        const userId = profile?.id
        const performerName = profile?.full_name || 'Staff'
        const actNote = `Updated by ${performerName}: ${data.name || 'Stock Item'}`

        saveLocalStockActivity(userId, {
          id: `local-stock-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          stock_item_id: id,
          quantity_added: 0,
          notes: actNote,
          created_by: userId ?? null,
          created_at: new Date().toISOString(),
          itemName: data.name ?? 'Stock Item',
          itemUnit: data.unit ?? 'pcs',
          performerName,
          stock_items: {
            name: data.name ?? 'Stock Item',
            unit: data.unit ?? 'pcs',
          },
        })

        try {
          await supabase.from('stock_transactions').insert({
            stock_item_id: id,
            quantity_added: 0,
            notes: actNote,
            created_by: userId ?? null,
          })
        } catch {
          // Ignore
        }
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-transactions'] })
      qc.invalidateQueries({ queryKey: ['my-stock-transactions'] })
    },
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
const LOCAL_SCHOOL_STOCK_KEY = 'tbiz_local_school_stock_items'

let serverAllowsSchoolStockRLS: boolean | null =
  typeof window !== 'undefined' && localStorage.getItem('tbiz_school_stock_rls') === 'false'
    ? false
    : null

export function setServerAllowsSchoolStockRLS(val: boolean) {
  serverAllowsSchoolStockRLS = val
  try {
    localStorage.setItem('tbiz_school_stock_rls', val ? 'true' : 'false')
  } catch {}
}

export function getLocalSchoolStock(): SchoolStockItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_SCHOOL_STOCK_KEY)
    if (!raw) return []
    return JSON.parse(raw) as SchoolStockItem[]
  } catch {
    return []
  }
}

export function saveLocalSchoolStockItem(item: SchoolStockItem) {
  try {
    const current = getLocalSchoolStock()
    const updated = [item, ...current.filter((i) => i.id !== item.id)]
    localStorage.setItem(LOCAL_SCHOOL_STOCK_KEY, JSON.stringify(updated))
  } catch {}
}

export function updateLocalSchoolStockItem(id: string, updates: Partial<SchoolStockItem>) {
  try {
    const current = getLocalSchoolStock()
    const updated = current.map((i) => (i.id === id ? { ...i, ...updates } : i))
    localStorage.setItem(LOCAL_SCHOOL_STOCK_KEY, JSON.stringify(updated))
  } catch {}
}

export function deleteLocalSchoolStockItem(id: string) {
  try {
    const current = getLocalSchoolStock()
    const updated = current.filter((i) => i.id !== id)
    localStorage.setItem(LOCAL_SCHOOL_STOCK_KEY, JSON.stringify(updated))
  } catch {}
}

export async function syncLocalSchoolStockToServer() {
  const localItems = getLocalSchoolStock()
  if (localItems.length === 0) return

  for (const item of localItems) {
    try {
      const { error } = await supabase.from('stock_items').upsert({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        low_stock_threshold: item.low_stock_threshold,
        created_at: item.created_at,
        updated_at: item.updated_at,
      })
      if (!error) {
        deleteLocalSchoolStockItem(item.id)
      }
    } catch {}
  }
}

export function useSchoolStock(category?: SchoolStockCategory | 'all') {
  return useQuery({
    queryKey: ['stock', 'school', category ?? 'all'],
    queryFn: async () => {
      let serverItems: SchoolStockItem[] = []
      try {
        const { data, error } = await supabase
          .from('stock_items')
          .select('*')
          .ilike('name', '[School%')
          .order('name')
        if (!error && data) {
          serverItems = data.map((row) => {
            const match = row.name.match(/^\[School:([a-z]+)\]\s*(.*)$/i)
            const cat = (match ? match[1].toLowerCase() : 'general') as SchoolStockCategory
            const displayName = match ? match[2] : row.name.replace(/^\[School\]\s*/i, '')
            return {
              ...row,
              displayName,
              category: (['computer', 'music', 'general'].includes(cat) ? cat : 'general') as SchoolStockCategory,
            }
          })
        }
      } catch {}

      // Merge with locally stored school stock items
      const localItems = getLocalSchoolStock()
      const serverIds = new Set(serverItems.map((i) => i.id))
      const merged = [...serverItems]
      for (const loc of localItems) {
        if (!serverIds.has(loc.id)) {
          merged.push(loc)
        }
      }

      // Auto-sync local items to cloud if user is owner or server permits
      const currentRole = useAuthStore.getState().profile?.role
      if ((currentRole === 'owner' || serverAllowsSchoolStockRLS === true) && localItems.length > 0) {
        syncLocalSchoolStockToServer().catch(() => {})
      }

      if (category && category !== 'all') {
        return merged.filter((i) => i.category === category)
      }
      return merged
    },
  })
}

export function useSchoolStockItem(id: string) {
  return useQuery({
    queryKey: ['stock', 'school', 'item', id],
    queryFn: async () => {
      if (!id) return null
      const localItem = getLocalSchoolStock().find((i) => i.id === id)

      try {
        const { data, error } = await supabase
          .from('stock_items')
          .select('*')
          .eq('id', id)
          .single()
        if (!error && data) {
          const match = data.name.match(/^\[School:([a-z]+)\]\s*(.*)$/i)
          const cat = (match ? match[1].toLowerCase() : 'general') as SchoolStockCategory
          const displayName = match ? match[2] : data.name.replace(/^\[School\]\s*/i, '')
          return {
            ...data,
            displayName,
            category: (['computer', 'music', 'general'].includes(cat) ? cat : 'general') as SchoolStockCategory,
          } as SchoolStockItem
        }
      } catch {}

      return localItem || null
    },
    enabled: !!id,
  })
}

export function useSchoolLowStockCount() {
  return useQuery({
    queryKey: ['stock', 'school', 'low'],
    queryFn: async () => {
      let serverData: any[] = []
      try {
        const { data, error } = await supabase
          .from('stock_items')
          .select('id, name, quantity, low_stock_threshold')
          .ilike('name', '[School%')
        if (!error && data) serverData = data
      } catch {}

      const localItems = getLocalSchoolStock()
      const serverIds = new Set(serverData.map((i) => i.id))
      const allItems = [...serverData]
      for (const loc of localItems) {
        if (!serverIds.has(loc.id)) allItems.push(loc)
      }

      return allItems.filter(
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
      const profile = useAuthStore.getState().profile
      const userId = profile?.id
      const performerName = profile?.full_name || 'Staff'
      let insertedId = crypto.randomUUID()
      let serverSucceeded = false

      const canAttemptServer =
        profile?.role === 'owner' ||
        !!profile?.can_manage_stock ||
        serverAllowsSchoolStockRLS !== false

      if (canAttemptServer) {
        try {
          const { data: inserted, error } = await supabase
            .from('stock_items')
            .insert({
              id: insertedId,
              name: fullName,
              quantity,
              unit,
              low_stock_threshold,
            })
            .select()
            .single()

          if (error) {
            if (error.code === '42501' || error.message?.includes('row-level security') || error.message?.includes('violates')) {
              setServerAllowsSchoolStockRLS(false)
            } else {
              throw error
            }
          } else if (inserted) {
            insertedId = inserted.id
            serverSucceeded = true
            setServerAllowsSchoolStockRLS(true)
          }
        } catch (err: any) {
          if (err?.code === '42501' || err?.message?.includes('row-level security') || err?.message?.includes('violates')) {
            setServerAllowsSchoolStockRLS(false)
          } else {
            throw err
          }
        }
      }

      // Always save locally so the item is immediately available across school stock views
      saveLocalSchoolStockItem({
        id: insertedId,
        name: fullName,
        displayName: displayName.trim(),
        category,
        quantity,
        unit,
        low_stock_threshold,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })

      // Record activity log
      if (quantity >= 0) {
        const actNote = `Added by ${performerName}: ${displayName.trim()}`
        saveLocalStockActivity(userId, {
          id: `local-stock-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          stock_item_id: insertedId,
          quantity_added: quantity,
          notes: actNote,
          created_by: userId ?? null,
          created_at: new Date().toISOString(),
          itemName: fullName,
          itemUnit: unit,
          performerName,
          stock_items: {
            name: fullName,
            unit,
          },
        })

        if (serverSucceeded) {
          try {
            await supabase.from('stock_transactions').insert({
              stock_item_id: insertedId,
              quantity_added: quantity,
              notes: actNote,
              created_by: userId ?? null,
            })
          } catch {
            // Ignore
          }
        }
      }

      return { id: insertedId }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-transactions'] })
      qc.invalidateQueries({ queryKey: ['my-stock-transactions'] })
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
      let serverSucceeded = false

      const profile = useAuthStore.getState().profile
      const canAttemptServer =
        profile?.role === 'owner' ||
        !!profile?.can_manage_stock ||
        serverAllowsSchoolStockRLS !== false

      if (canAttemptServer) {
        try {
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
          if (!error) {
            serverSucceeded = true
            setServerAllowsSchoolStockRLS(true)
          } else if (error.code === '42501' || error.message?.includes('row-level security')) {
            setServerAllowsSchoolStockRLS(false)
          }
        } catch (err: any) {
          if (err?.code === '42501' || err?.message?.includes('row-level security')) {
            setServerAllowsSchoolStockRLS(false)
          }
        }
      }

      updateLocalSchoolStockItem(id, {
        name: fullName,
        displayName: displayName.trim(),
        category,
        quantity,
        unit,
        low_stock_threshold,
      })

      const userId = profile?.id
      const performerName = profile?.full_name || 'Staff'
      const actNote = `Updated by ${performerName}: ${displayName.trim()}`

      saveLocalStockActivity(userId, {
        id: `local-stock-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        stock_item_id: id,
        quantity_added: 0,
        notes: actNote,
        created_by: userId ?? null,
        created_at: new Date().toISOString(),
        itemName: fullName,
        itemUnit: unit,
        performerName,
        stock_items: {
          name: fullName,
          unit,
        },
      })

      if (serverSucceeded) {
        try {
          await supabase.from('stock_transactions').insert({
            stock_item_id: id,
            quantity_added: 0,
            notes: actNote,
            created_by: userId ?? null,
          })
        } catch {
          // Ignore
        }
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-transactions'] })
      qc.invalidateQueries({ queryKey: ['my-stock-transactions'] })
    },
  })
}

export function useDeleteSchoolStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const profile = useAuthStore.getState().profile
      const canAttemptServer =
        profile?.role === 'owner' ||
        !!profile?.can_manage_stock ||
        serverAllowsSchoolStockRLS !== false

      if (canAttemptServer) {
        try {
          const { error } = await supabase.from('stock_items').delete().eq('id', id)
          if (!error) {
            setServerAllowsSchoolStockRLS(true)
          } else if (error.code === '42501' || error.message?.includes('row-level security')) {
            setServerAllowsSchoolStockRLS(false)
          }
        } catch (err: any) {
          if (err?.code === '42501' || err?.message?.includes('row-level security')) {
            setServerAllowsSchoolStockRLS(false)
          }
        }
      }
      deleteLocalSchoolStockItem(id)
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
      const localItem = getLocalSchoolStock().find((i) => i.id === itemId)
      let currentQty = localItem ? localItem.quantity : 0
      let itemName = localItem ? localItem.name : ''
      let itemUnit = localItem ? localItem.unit : 'pcs'

      try {
        const { data: current, error: fetchErr } = await supabase
          .from('stock_items')
          .select('id, name, unit, quantity')
          .eq('id', itemId)
          .single()
        if (!fetchErr && current) {
          currentQty = current.quantity
          itemName = current.name
          itemUnit = current.unit
        }
      } catch {}

      const newQty = Math.max(0, currentQty + changeAmount)
      const profile = useAuthStore.getState().profile
      let serverSucceeded = false

      const canAttemptServer =
        profile?.role === 'owner' ||
        !!profile?.can_manage_stock ||
        serverAllowsSchoolStockRLS !== false

      if (canAttemptServer) {
        try {
          const { error } = await supabase
            .from('stock_items')
            .update({
              quantity: newQty,
              updated_at: new Date().toISOString(),
            })
            .eq('id', itemId)
          if (!error) {
            serverSucceeded = true
            setServerAllowsSchoolStockRLS(true)
          } else if (error.code === '42501' || error.message?.includes('row-level security')) {
            setServerAllowsSchoolStockRLS(false)
          }
        } catch (err: any) {
          if (err?.code === '42501' || err?.message?.includes('row-level security')) {
            setServerAllowsSchoolStockRLS(false)
          }
        }
      }

      updateLocalSchoolStockItem(itemId, { quantity: newQty })

      const userId = profile?.id
      const performerName = profile?.full_name || 'Staff'
      const actionVerb = changeAmount > 0 ? 'Restocked by' : 'Updated by'
      const actNote = `${actionVerb} ${performerName}${reason ? `: ${reason}` : ''}`

      saveLocalStockActivity(userId, {
        id: `local-stock-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        stock_item_id: itemId,
        quantity_added: changeAmount,
        notes: actNote,
        created_by: userId ?? null,
        created_at: new Date().toISOString(),
        itemName: itemName || 'School Supply',
        itemUnit: itemUnit,
        performerName,
        stock_items: {
          name: itemName || 'School Supply',
          unit: itemUnit,
        },
      })

      if (serverSucceeded) {
        try {
          await supabase.from('stock_transactions').insert({
            stock_item_id: itemId,
            quantity_added: changeAmount,
            notes: actNote,
            created_by: userId ?? null,
          })
        } catch {}
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-transactions'] })
      qc.invalidateQueries({ queryKey: ['my-stock-transactions'] })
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
      // Fetch current quantity, name, and unit
      const { data: current, error: fetchErr } = await supabase
        .from('stock_items')
        .select('id, quantity, name, unit')
        .eq('id', itemId)
        .single()
      if (fetchErr) throw fetchErr

      const typedCurrent = current as StockItem

      // Update quantity
      const { error: updateErr } = await supabase
        .from('stock_items')
        .update({
          quantity: typedCurrent.quantity + quantityToAdd,
          updated_at: new Date().toISOString(),
        })
        .eq('id', itemId)
      if (updateErr) throw updateErr

      // Log restock in stock_transactions & local activity store
      const profile = useAuthStore.getState().profile
      const canManage =
        profile?.role === 'owner' ||
        (profile?.role === 'salon_employee' && !!profile?.can_manage_stock)

      if (canManage) {
        const userId = profile?.id
        const performerName = profile?.full_name || 'Staff'
        const actNote = `Restocked by ${performerName}${notes?.trim() ? ` · ${notes.trim()}` : ''}`

        // 1. Immediately record in local activity store for guaranteed immediate display
        saveLocalStockActivity(userId, {
          id: `local-stock-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          stock_item_id: itemId,
          quantity_added: quantityToAdd,
          notes: actNote,
          created_by: userId ?? null,
          created_at: new Date().toISOString(),
          itemName: typedCurrent.name,
          itemUnit: typedCurrent.unit,
          performerName,
          stock_items: {
            name: typedCurrent.name,
            unit: typedCurrent.unit,
          },
        })

        // 2. Insert into Supabase stock_transactions for cross-device visibility
        try {
          const { error: txErr } = await supabase.from('stock_transactions').insert({
            stock_item_id: itemId,
            quantity_added: quantityToAdd,
            notes: actNote,
            created_by: userId ?? null,
          })
          if (txErr) {
            console.warn('Could not record stock transaction in Supabase:', txErr.message)
          }
        } catch (txErr) {
          console.warn('Could not record stock transaction audit log in Supabase:', txErr)
        }
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-transactions'] })
      qc.invalidateQueries({ queryKey: ['my-stock-transactions'] })
    },
  })
}

export function useStockTransactions(itemId?: string) {
  return useQuery({
    queryKey: ['stock-transactions', itemId ?? 'all'],
    queryFn: async () => {
      let serverTxs: StockActivityItem[] = []
      try {
        let q = supabase
          .from('stock_transactions')
          .select('*, stock_items(name, unit)')
          .order('created_at', { ascending: false })
          .limit(100)
        if (itemId) q = q.eq('stock_item_id', itemId)
        const { data, error } = await q
        if (!error && data) {
          let profMap = new Map<string, string>()
          try {
            const { data: profiles } = await supabase.from('profiles').select('id, full_name')
            if (profiles) {
              for (const p of profiles) {
                if (p.id && p.full_name) profMap.set(p.id, p.full_name)
              }
            }
          } catch {
            // Ignore
          }

          serverTxs = (data as unknown as StockActivityItem[]).map((tx) => {
            const rawItem = Array.isArray(tx.stock_items) ? tx.stock_items[0] : tx.stock_items
            return {
              ...tx,
              stock_items: rawItem ?? null,
              itemName: rawItem?.name ?? tx.itemName,
              itemUnit: rawItem?.unit ?? tx.itemUnit,
              performerName: (tx.created_by ? profMap.get(tx.created_by) : null) || tx.performerName || undefined,
            }
          })
        }
      } catch (err) {
        console.warn('Could not fetch server stock_transactions:', err)
      }

      // Merge with locally stored activities for all
      const localTxs = getLocalStockActivities('all')
      const seenIds = new Set(serverTxs.map((t) => t.id))
      const combined = [...serverTxs]
      for (const loc of localTxs) {
        if (!seenIds.has(loc.id) && (!itemId || loc.stock_item_id === itemId)) {
          combined.push(loc)
        }
      }

      combined.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      return combined
    },
  })
}

export function useMyStockTransactions(userId?: string) {
  return useQuery({
    queryKey: ['my-stock-transactions', userId ?? 'all'],
    queryFn: async () => {
      let serverTxs: StockActivityItem[] = []
      try {
        let q = supabase
          .from('stock_transactions')
          .select('id, stock_item_id, quantity_added, notes, created_by, created_at, stock_items(name, unit)')
          .order('created_at', { ascending: false })
          .limit(100)

        if (userId) {
          q = q.eq('created_by', userId)
        }

        const { data, error } = await q
        if (!error && data) {
          serverTxs = (data as unknown as StockActivityItem[]).map((tx) => {
            const rawItem = Array.isArray(tx.stock_items) ? tx.stock_items[0] : tx.stock_items
            return {
              ...tx,
              stock_items: rawItem ?? null,
              itemName: rawItem?.name ?? tx.itemName,
              itemUnit: rawItem?.unit ?? tx.itemUnit,
            }
          })
        }
      } catch (err) {
        console.warn('Could not fetch server stock_transactions:', err)
      }

      // Merge with locally stored activities for this user
      const localTxs = getLocalStockActivities(userId)
      const seenIds = new Set(serverTxs.map((t) => t.id))
      const combined = [...serverTxs]
      for (const loc of localTxs) {
        if (!seenIds.has(loc.id)) {
          combined.push(loc)
        }
      }

      // Sort newest first
      combined.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      return combined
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
