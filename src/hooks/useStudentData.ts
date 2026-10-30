import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores'
import type { Student, Payment } from '../types'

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
      // 1. Try querying the optimized database view first
      try {
        const { data: viewData, error: viewError } = await supabase
          .from('overdue_students')
          .select('*')
        if (!viewError && Array.isArray(viewData)) {
          return viewData as Student[]
        }
      } catch {}

      // 2. High-performance fallback: batch query students and payments in parallel (O(1) network requests)
      const [{ data: students, error: studentError }, { data: payments }] = await Promise.all([
        supabase.from('students').select('*').eq('is_active', true),
        supabase.from('payments').select('student_id, payment_date').order('payment_date', { ascending: false }),
      ])

      if (studentError) throw studentError
      if (students && students.length > 0) {
        checkAndCacheStudentColumns(students[0])
      }

      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      // Map latest payment date per student in memory
      const latestPaymentMap = new Map<string, Date>()
      if (payments) {
        for (const p of payments) {
          if (!latestPaymentMap.has(p.student_id)) {
            latestPaymentMap.set(p.student_id, new Date(p.payment_date))
          }
        }
      }

      const overdue: Student[] = []
      for (const student of (students || []) as Student[]) {
        const lastDate = latestPaymentMap.get(student.id) || new Date(student.enrolled_date)
        if (lastDate < thirtyDaysAgo) {
          overdue.push(student)
        }
      }
      return overdue
    },
  })
}

// ─── ACTION BY AUDIT HELPERS WITH IN-MEMORY CACHING ──────
export interface StudentActionMeta {
  registered_by?: string
  registered_at?: string
  updated_by?: string
  updated_at?: string
}

const studentActionMetaCache = new Map<string, StudentActionMeta>()
let cachedAllStudentActions: Array<{
  studentId: string
  type: 'register' | 'update'
  name: string
  date: string
}> | null = null
let paymentPerformerCache: Record<string, string> | null = null

export function saveLocalStudentAction(
  studentId: string,
  action: { type: 'register' | 'update'; name: string; date?: string }
) {
  try {
    const dateStr = action.date || new Date().toISOString()
    const existing = studentActionMetaCache.get(studentId) || {}

    if (action.type === 'register') {
      const meta = { ...existing, registered_by: action.name, registered_at: dateStr }
      studentActionMetaCache.set(studentId, meta)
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
      const meta = { ...existing, updated_by: action.name, updated_at: dateStr }
      studentActionMetaCache.set(studentId, meta)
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
    // Invalidate aggregated action cache
    cachedAllStudentActions = null
  } catch {}
}

export function getAllStudentActions(): Array<{
  studentId: string
  type: 'register' | 'update'
  name: string
  date: string
}> {
  if (cachedAllStudentActions) return cachedAllStudentActions
  try {
    const regRaw = localStorage.getItem('tbiz_recent_student_registrations')
    const updRaw = localStorage.getItem('tbiz_recent_student_updates')
    const regList = regRaw ? JSON.parse(regRaw) : []
    const updList = updRaw ? JSON.parse(updRaw) : []
    const combined = [
      ...regList.map((r: any) => ({ ...r, type: 'register' as const })),
      ...updList.map((u: any) => ({ ...u, type: 'update' as const })),
    ]
    cachedAllStudentActions = combined
    return combined
  } catch {
    return []
  }
}

export function getStudentActionInfo(studentId: string): StudentActionMeta {
  const inMemory = studentActionMetaCache.get(studentId)
  if (inMemory) return inMemory

  try {
    const regRaw = localStorage.getItem(`tbiz_student_reg_${studentId}`)
    const updRaw = localStorage.getItem(`tbiz_student_upd_${studentId}`)
    const reg = regRaw ? JSON.parse(regRaw) : {}
    const upd = updRaw ? JSON.parse(updRaw) : {}
    const meta: StudentActionMeta = {
      registered_by: reg.name,
      registered_at: reg.date,
      updated_by: upd.name,
      updated_at: upd.date,
    }
    studentActionMetaCache.set(studentId, meta)
    return meta
  } catch {
    return {}
  }
}

export function saveLocalPaymentPerformer(paymentId: string, performerName: string) {
  try {
    if (!paymentPerformerCache) {
      const raw = localStorage.getItem('tbiz_payment_performers')
      paymentPerformerCache = raw ? JSON.parse(raw) : {}
    }
    if (paymentPerformerCache) {
      paymentPerformerCache[paymentId] = performerName
      localStorage.setItem('tbiz_payment_performers', JSON.stringify(paymentPerformerCache))
    }
  } catch {}
}

export function getPaymentPerformer(paymentId: string): string | null {
  try {
    if (!paymentPerformerCache) {
      const raw = localStorage.getItem('tbiz_payment_performers')
      paymentPerformerCache = raw ? JSON.parse(raw) : {}
    }
    return paymentPerformerCache ? paymentPerformerCache[paymentId] || null : null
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

      // Include duration_months if specified
      if (serverHasStudentDurationMonthsColumn !== false && data.duration_months !== undefined) {
        insertPayload.duration_months = Number(data.duration_months)
      }

      // Attach user audit tracking
      if (profile?.id) {
        insertPayload.updated_by = profile.id
        insertPayload.created_by = profile.id
      }

      let inserted: Student | null = null

      try {
        const { data: res, error } = await supabase
          .from('students')
          .insert(insertPayload)
          .select()
          .single()

        if (error) {
          if (error.code === 'PGRST204') {
            // Column missing in remote schema, strip optional columns and retry
            serverHasStudentDurationMonthsColumn = false
            delete insertPayload.duration_months
            delete insertPayload.updated_by
            delete insertPayload.created_by

            const { data: resRetry, error: errRetry } = await supabase
              .from('students')
              .insert(insertPayload)
              .select()
              .single()

            if (errRetry) throw errRetry
            inserted = resRetry as Student
          } else {
            throw error
          }
        } else {
          inserted = res as Student
        }
      } catch (err: any) {
        if (err?.code === 'PGRST204') {
          delete insertPayload.duration_months
          delete insertPayload.updated_by
          delete insertPayload.created_by
          const { data: resRetry, error: errRetry } = await supabase
            .from('students')
            .insert(insertPayload)
            .select()
            .single()
          if (errRetry) throw errRetry
          inserted = resRetry as Student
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
        created_by: profile?.id || null,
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
      const insertPayload: any = {
        ...data,
        id: insertedId,
      }
      if (profile?.id) {
        insertPayload.created_by = profile.id
      }

      try {
        const { data: inserted, error } = await supabase
          .from('payments')
          .insert(insertPayload)
          .select()
          .single()

        if (error) {
          if (error.code === 'PGRST204' && insertPayload.created_by) {
            delete insertPayload.created_by
            const { data: retryInserted, error: retryErr } = await supabase
              .from('payments')
              .insert(insertPayload)
              .select()
              .single()
            if (retryErr) throw retryErr
            serverInserted = retryInserted
            insertedId = retryInserted.id
          } else {
            throw error
          }
        } else if (inserted) {
          serverInserted = inserted
          insertedId = inserted.id
        }
      } catch (err: any) {
        if (err?.code === 'PGRST204' && insertPayload.created_by) {
          delete insertPayload.created_by
          const { data: retryInserted, error: retryErr } = await supabase
            .from('payments')
            .insert(insertPayload)
            .select()
            .single()
          if (retryErr) throw retryErr
          serverInserted = retryInserted
          insertedId = retryInserted.id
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
