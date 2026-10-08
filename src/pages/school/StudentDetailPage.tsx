import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Banknote, CheckCircle, AlertTriangle, Pencil, X, Save } from 'lucide-react'
import { useStudent, usePayments, useUpdateStudent } from '../../hooks/useData'
import { useAuthStore } from '../../stores'
import { LoadingScreen, ErrorMsg, Spinner } from '../../components/shared/Feedback'

export function StudentDetailPage() {
  const { t } = useTranslation()
  const { type, id } = useParams<{ type: string; id: string }>()
  const { profile } = useAuthStore()
  const { data: student, isLoading: sLoading, error: sError } = useStudent(id!)
  const { data: payments = [], isLoading: pLoading } = usePayments(id!)
  const updateStudent = useUpdateStudent()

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
  const daysSince = lastPayment
    ? Math.floor((Date.now() - new Date(lastPayment.payment_date).getTime()) / 86400000)
    : Math.floor((Date.now() - new Date(student.enrolled_date).getTime()) / 86400000)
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
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">

      {/* ── Header ── */}
      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to={`/school/${type}/students`}
          aria-label="Back to students list"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg -ml-1 text-gray-700 dark:text-gray-200"
        >
          <ArrowLeft size={20} />
        </Link>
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
        <div className="card space-y-4 border-l-4 border-teal-500 p-4 sm:p-6">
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
            <p className="text-red-500 text-sm">{(updateStudent.error as Error).message}</p>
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
              className="flex-1 min-h-[44px] btn-primary flex items-center justify-center gap-2"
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
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center shrink-0">
              <span className="text-xl sm:text-2xl font-black text-teal-700 dark:text-teal-400">
                {student.full_name.charAt(0)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-base sm:text-lg text-gray-800 dark:text-gray-100 truncate">{student.full_name}</p>
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm capitalize truncate">
                {student.course === 'computer'
                  ? `🖥️ ${t('basicComputer')}`
                  : `🎵 ${t('musicSchool')} — ${
                      student.course === 'keyboard' ? `🎹 ${t('keyboard')}` :
                      student.course === 'guitar'   ? `🎸 ${t('guitar')}` :
                      `🪕 ${t('kirar')}`
                    }`
                }
              </p>
            </div>
            <div className="shrink-0">
              <span className={student.is_active ? 'badge-active' : 'badge-inactive'}>
                {student.is_active ? t('active') : t('inactive')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-base">
            <div className="bg-gray-50 dark:bg-gray-850 rounded-lg p-3">
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-semibold">{t('phone')}</p>
              <p className="font-bold text-base sm:text-lg text-gray-800 dark:text-gray-100 mt-0.5">{student.phone || '-'}</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-850 rounded-lg p-3">
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-semibold">{t('monthlyFee')}</p>
              <p className="font-bold text-base sm:text-lg text-gray-800 dark:text-gray-100 mt-0.5">ETB {student.monthly_fee.toLocaleString()}</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-850 rounded-lg p-3">
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-semibold">{t('duration')}</p>
              <p className="font-bold text-base sm:text-lg text-gray-800 dark:text-gray-100 mt-0.5">
                {student.duration_months === 12
                  ? t('oneYear')
                  : `${student.duration_months} ${t('months')}`}
              </p>
            </div>
            <div className="bg-teal-50 dark:bg-teal-950/40 rounded-lg p-3 border border-teal-200 dark:border-teal-800">
              <p className="text-teal-700 dark:text-teal-400 text-xs sm:text-sm font-bold">{t('totalFee')}</p>
              <p className="font-black text-lg sm:text-xl text-teal-800 dark:text-teal-300 mt-0.5">
                ETB {(student.monthly_fee * student.duration_months).toLocaleString()}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-850 rounded-lg p-3 sm:col-span-2">
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-semibold">{t('enrolledDate')}</p>
              <p className="font-bold text-base text-gray-800 dark:text-gray-100 mt-0.5">{student.enrolled_date}</p>
            </div>
            {student.notes && (
              <div className="bg-gray-50 dark:bg-gray-850 rounded-lg p-3 sm:col-span-2">
                <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-semibold">{t('notes')}</p>
                <p className="font-medium text-base text-gray-800 dark:text-gray-200 mt-0.5">{student.notes}</p>
              </div>
            )}
          </div>

          {/* Update metadata */}
          {student.updated_at && (
            <p className="text-xs text-gray-400 pt-2 border-t dark:border-gray-700">
              {t('lastUpdated')}: {new Date(student.updated_at).toLocaleDateString()}
            </p>
          )}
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
          className="w-full sm:w-auto min-h-[44px] flex items-center justify-center gap-2 bg-teal-700 text-white text-sm sm:text-base font-bold px-4 py-2.5 rounded-xl hover:bg-teal-800 shrink-0 transition-colors shadow-sm"
        >
          <Banknote size={17} />
          {t('recordPayment')}
        </Link>
      </div>

      {/* ── Payment history ── */}
      <div>
        <h2 className="font-bold text-base sm:text-lg text-gray-800 dark:text-gray-100 mb-2.5">{t('paymentHistory')}</h2>
        {payments.length === 0
          ? <p className="text-gray-400 text-base text-center py-8">{t('noPayments')}</p>
          : (
            <div className="space-y-2">
              {payments.map((p) => (
                <div key={p.id} className="card flex items-center gap-3 p-3 sm:p-4">
                  <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-950/40 flex items-center justify-center shrink-0">
                    <Banknote size={18} className="text-green-600 dark:text-green-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-base sm:text-lg text-gray-800 dark:text-gray-100">ETB {p.amount.toLocaleString()}</p>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-medium">
                      For: {p.month_paid_for} · Paid: {p.payment_date}
                    </p>
                  </div>
                  {p.notes && (
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-[120px] truncate">{p.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  )
}
