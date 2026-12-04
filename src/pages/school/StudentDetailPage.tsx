import { useState, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Banknote, CheckCircle, AlertTriangle, Pencil, X, Save, User, Monitor, Piano, Guitar, GraduationCap } from 'lucide-react'
import { KirarIcon } from '../../components/icons/CourseIcons'
import {
  useStudent,
  usePayments,
  useUpdateStudent,
  useAllProfiles,
  getStudentActionInfo,
  getPaymentPerformer,
} from '../../hooks/useData'
import { useAuthStore } from '../../stores'
import { LoadingScreen, ErrorMsg, Spinner } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'
import { daysSinceLocalDate } from '../../lib/date'

export function StudentDetailPage() {
  const { t } = useTranslation()
  const { type, id } = useParams<{ type: string; id: string }>()
  const { profile } = useAuthStore()
  const { data: student, isLoading: sLoading, error: sError } = useStudent(id!)
  const { data: payments = [], isLoading: pLoading } = usePayments(id!)
  const { data: profiles = [] } = useAllProfiles()
  const updateStudent = useUpdateStudent()

  const profileMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const p of profiles) {
      if (p.id && p.full_name) map.set(p.id, p.full_name)
    }
    return map
  }, [profiles])

  const studentMeta = useMemo(() => (id ? getStudentActionInfo(id) : {}), [id])
  const updaterName = student?.updated_by ? profileMap.get(student.updated_by) : undefined

  // ── Edit state ────────────────────────────────────────────
  const [editing, setEditing] = useState(false)
  const [editName,   setEditName]   = useState('')
  const [editPhone,  setEditPhone]  = useState('')
  const [editFee,    setEditFee]    = useState(0)
  const [editNotes,  setEditNotes]  = useState('')
  const [editActive, setEditActive] = useState(true)

  if (sLoading || pLoading) return <LoadingScreen />
  if (sError || !student) return <ErrorMsg message="Student not found" />

  const lastPayment = payments[0]
  const daysSince = daysSinceLocalDate(lastPayment ? lastPayment.payment_date : student.enrolled_date)
  const isOverdue = daysSince > 30

  const startEdit = () => {
    setEditName(student.full_name)
    setEditPhone(student.phone ?? '')
    setEditFee(student.monthly_fee)
    setEditNotes(student.notes ?? '')
    setEditActive(student.is_active)
    setEditing(true)
  }

  const cancelEdit = () => {
    setEditing(false)
    updateStudent.reset()
  }

  const saveEdit = async () => {
    if (!editName.trim()) return
    try {
      await updateStudent.mutateAsync({
        id:         student.id,
        full_name:  editName.trim(),
        phone:      editPhone || null,
        monthly_fee: editFee,
        notes:      editNotes || null,
        is_active:  editActive,
        updated_by: profile?.id ?? null,
        // updated_at is set automatically by the DB trigger
      })
      setEditing(false)
    } catch {
      // Displayed inline via updateStudent.error
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">

      {/* ── Header ── */}
      <div className="flex items-center gap-2 sm:gap-3">
        <BackButton
          ownerTarget={`/school/${type || 'computer'}/students`}
          schoolEmployeeTarget={`/school/${type || 'computer'}/students`}
          fallback={`/school/${type || 'computer'}/students`}
        />
        <h1 className="page-title flex-1 truncate text-lg sm:text-xl">{student.full_name}</h1>
        {!editing && (
          <button
            onClick={startEdit}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg -mr-1"
            title={t('edit')}
            aria-label={t('edit')}
          >
            <Pencil size={18} className="text-gray-500 dark:text-gray-400" />
          </button>
        )}
      </div>

      {/* ── Edit form (toggle) ── */}
      {editing ? (
        <div className="card space-y-4 border-l-4 border-blue-500 p-4 sm:p-6">
          <p className="font-semibold text-gray-700 dark:text-gray-200 text-sm sm:text-base">{t('editStudent')}</p>

          {/* Full Name */}
          <div>
            <label className="label">{t('fullName')} *</label>
            <input
              className="input min-h-[44px]"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
            />
          </div>

          {/* Phone */}
          <div>
            <label className="label">{t('phone')}</label>
            <input
              className="input min-h-[44px]"
              type="tel"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
            />
          </div>

          {/* Monthly Fee */}
          <div>
            <label className="label">{t('monthlyFee')}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-sm">ETB</span>
              <input
                type="number"
                className="input pl-12 min-h-[44px]"
                min={0}
                value={editFee}
                onChange={(e) => setEditFee(Number(e.target.value))}
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="label">{t('notes')}</label>
            <textarea
              className="input"
              rows={2}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
            />
          </div>

          {/* Active toggle */}
          <div className="flex items-center gap-3">
            <label className="label mb-0 flex-1">{t('active')}</label>
            <button
              type="button"
              onClick={() => setEditActive((v) => !v)}
              className={`px-4 py-2 min-h-[40px] rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                editActive
                  ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/40 dark:text-green-300'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400'
              }`}
            >
              {editActive ? t('active') : t('inactive')}
            </button>
          </div>

          {/* Error */}
          {updateStudent.error && (
            <p role="alert" aria-live="assertive" className="text-red-500 text-sm">{(updateStudent.error as Error).message}</p>
          )}

          {/* Action buttons */}
          <div className="flex gap-3 pt-1">
            <button
              onClick={cancelEdit}
              disabled={updateStudent.isPending}
              className="flex-1 min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-semibold transition-colors disabled:opacity-50"
            >
              <X size={16} /> {t('cancel')}
            </button>
            <button
              onClick={saveEdit}
              disabled={updateStudent.isPending || !editName.trim()}
              className="flex-1 min-h-[44px] btn-primary bg-blue-600 hover:bg-blue-700 active:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-700 flex items-center justify-center gap-2"
            >
              {updateStudent.isPending
                ? <Spinner className="w-4 h-4" />
                : <><Save size={16} /> {t('save')}</>
              }
            </button>
          </div>
        </div>
      ) : (
        /* ── Info card (read mode) ── */
        <div className="card space-y-4 p-4 sm:p-6">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center shrink-0">
              <span className="text-xl sm:text-2xl font-black text-blue-700 dark:text-blue-400">
                {student.full_name.charAt(0)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-base sm:text-lg text-gray-800 dark:text-gray-100 truncate">{student.full_name}</p>
              <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 text-xs sm:text-sm capitalize truncate mt-0.5">
                {student.course === 'computer' ? (
                  <>
                    <Monitor size={14} className="text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>{t('basicComputer')}</span>
                  </>
                ) : (
                  <>
                    {student.course === 'keyboard' && <Piano size={14} className="text-purple-600 dark:text-purple-400 shrink-0" />}
                    {student.course === 'guitar' && <Guitar size={14} className="text-purple-600 dark:text-purple-400 shrink-0" />}
                    {student.course === 'kirar' && <KirarIcon size={14} className="text-purple-600 dark:text-purple-400 shrink-0" />}
                    {!['keyboard', 'guitar', 'kirar'].includes(student.course) && <GraduationCap size={14} className="text-purple-600 dark:text-purple-400 shrink-0" />}
                    <span>
                      {t('musicSchool')} — {student.course === 'keyboard' ? t('keyboard') : student.course === 'guitar' ? t('guitar') : t('kirar')}
                    </span>
                  </>
                )}
              </div>
            </div>
            <div className="shrink-0">
              <span className={student.is_active ? 'badge-active' : 'badge-inactive'}>
                {student.is_active ? t('active') : t('inactive')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-base">
            <div className="card-sub">
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-semibold">{t('phone')}</p>
              <p className="font-bold text-base sm:text-lg text-gray-800 dark:text-gray-100 mt-0.5">{student.phone || '-'}</p>
            </div>
            <div className="card-sub">
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-semibold">{t('monthlyFee')}</p>
              <p className="font-bold text-base sm:text-lg text-gray-800 dark:text-gray-100 mt-0.5">ETB {student.monthly_fee.toLocaleString()}</p>
            </div>
            <div className="card-sub">
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-semibold">{t('duration')}</p>
              <p className="font-bold text-base sm:text-lg text-gray-800 dark:text-gray-100 mt-0.5">
                {student.duration_months === 12
                  ? t('oneYear')
                  : `${student.duration_months} ${t('months')}`}
              </p>
            </div>
            <div className="bg-blue-50 dark:bg-blue-950/40 rounded-xl p-3 border border-blue-200 dark:border-blue-800">
              <p className="text-blue-700 dark:text-blue-400 text-xs sm:text-sm font-bold">{t('totalFee')}</p>
              <p className="font-black text-lg sm:text-xl text-blue-800 dark:text-blue-300 mt-0.5">
                ETB {(student.monthly_fee * student.duration_months).toLocaleString()}
              </p>
            </div>
            <div className="card-sub sm:col-span-2">
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-semibold">{t('enrolledDate')}</p>
              <p className="font-bold text-base text-gray-800 dark:text-gray-100 mt-0.5">{student.enrolled_date}</p>
            </div>
            {student.notes && (
              <div className="card-sub sm:col-span-2">
                <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-semibold">{t('notes')}</p>
                <p className="font-medium text-base text-gray-800 dark:text-gray-200 mt-0.5">{student.notes}</p>
              </div>
            )}
          </div>

          {/* Registration & Update attribution */}
          <div className="pt-3 border-t border-gray-100 dark:border-gray-700 flex flex-wrap items-center gap-2.5 text-xs">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800 font-bold shadow-2xs">
              <User size={12} className="text-blue-600 dark:text-blue-400 shrink-0" />
              <span className="text-gray-500 dark:text-gray-400 font-semibold">{t('registeredBy')}:</span>
              <span className="font-black">{studentMeta.registered_by || updaterName || t('staff')}</span>
            </span>
            {student.updated_at && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 font-bold shadow-2xs">
                <User size={12} className="text-gray-500 shrink-0" />
                <span className="text-gray-500 dark:text-gray-400 font-semibold">{t('updatedBy')}:</span>
                <span className="font-black">{studentMeta.updated_by || updaterName || t('staff')}</span>
                <span className="text-[11px] font-normal text-gray-400">({new Date(student.updated_at).toLocaleDateString()})</span>
              </span>
            )}
          </div>
        </div>
      )}

      {/* ── Payment status banner ── */}
      <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl border ${
        isOverdue
          ? 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900 text-red-700 dark:text-red-300'
          : 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900 text-green-700 dark:text-green-300'
      }`}>
        <div className="flex items-center gap-2.5">
          {isOverdue
            ? <AlertTriangle size={20} className="shrink-0 text-red-600 dark:text-red-400" />
            : <CheckCircle size={20} className="shrink-0 text-green-600 dark:text-green-400" />
          }
          <p className="font-medium text-xs sm:text-sm">
            {isOverdue
              ? `OVERDUE — ${daysSince} ${t('daysOverdue')}`
              : `${t('paymentUpToDate')} (${daysSince} days ago)`
            }
          </p>
        </div>
        <Link
          to={`/school/${type}/students/${id}/payment`}
          className="btn-action bg-blue-600 hover:bg-blue-700 active:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-700 text-white w-full sm:w-auto text-sm sm:text-base justify-center"
        >
          <Banknote size={17} />
          {t('recordPayment')}
        </Link>
      </div>

      {/* ── Payment history ── */}
      <div>
        <h2 className="section-title mb-2.5">{t('paymentHistory')}</h2>
        {payments.length === 0
          ? <p className="text-gray-500 dark:text-gray-400 text-base text-center py-8 font-medium">{t('noPayments')}</p>
          : (
            <div className="space-y-2">
              {payments.map((p) => {
                const recordedBy = getPaymentPerformer(p.id) || t('staff', 'Staff')
                return (
                  <div key={p.id} className="card flex items-center gap-3 p-3 sm:p-4">
                    <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-950/40 flex items-center justify-center shrink-0">
                      <Banknote size={18} className="text-green-600 dark:text-green-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                        <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                          <User size={11} className="shrink-0" />
                          <span className="text-gray-500 dark:text-gray-400 font-semibold">{t('recordedBy')}:</span>
                          <span className="font-black text-emerald-900 dark:text-emerald-200">{recordedBy}</span>
                        </span>
                      </div>
                      <p className="font-bold text-base sm:text-lg text-gray-800 dark:text-gray-100">ETB {p.amount.toLocaleString()}</p>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-medium">
                        For: {p.month_paid_for} · Paid: {p.payment_date}
                      </p>
                    </div>
                    {p.notes && (
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-[120px] truncate">{p.notes}</p>
                    )}
                  </div>
                )
              })}
            </div>
          )
        }
      </div>
    </div>
  )
}
