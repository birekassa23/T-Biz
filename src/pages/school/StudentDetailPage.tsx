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
    <div className="max-w-lg mx-auto space-y-4">

      {/* ── Header ── */}
      <div className="flex items-center gap-3">
        <Link to={`/school/${type}/students`} className="p-1 hover:bg-gray-100 rounded-lg">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="page-title flex-1 truncate">{student.full_name}</h1>
        {!editing && (
          <button
            onClick={startEdit}
            className="p-1.5 hover:bg-gray-100 rounded-lg"
            title={t('edit')}
          >
            <Pencil size={16} className="text-gray-500" />
          </button>
        )}
      </div>

      {/* ── Edit form (toggle) ── */}
      {editing ? (
        <div className="card space-y-4 border-l-4 border-teal-500">
          <p className="font-semibold text-gray-700 text-sm">{t('editStudent')}</p>

          {/* Full Name */}
          <div>
            <label className="label">{t('fullName')} *</label>
            <input
              className="input"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
            />
          </div>

          {/* Phone */}
          <div>
            <label className="label">{t('phone')}</label>
            <input
              className="input"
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
                className="input pl-12"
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
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                editActive
                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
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
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 font-semibold transition-colors disabled:opacity-50"
            >
              <X size={15} /> {t('cancel')}
            </button>
            <button
              onClick={saveEdit}
              disabled={updateStudent.isPending || !editName.trim()}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold disabled:opacity-50 transition-colors"
            >
              {updateStudent.isPending
                ? <Spinner className="w-4 h-4" />
                : <><Save size={15} /> {t('save')}</>
              }
            </button>
          </div>
        </div>
      ) : (
        /* ── Info card (read mode) ── */
        <div className="card space-y-3">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-teal-100 flex items-center justify-center">
              <span className="text-2xl font-black text-teal-700">
                {student.full_name.charAt(0)}
              </span>
            </div>
            <div>
              <p className="font-bold text-lg">{student.full_name}</p>
              <p className="text-gray-500 text-sm capitalize">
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
            <div className="ml-auto">
              <span className={student.is_active ? 'badge-active' : 'badge-inactive'}>
                {student.is_active ? t('active') : t('inactive')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="bg-gray-50 rounded-lg p-2">
              <p className="text-gray-500">{t('phone')}</p>
              <p className="font-medium">{student.phone || '-'}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-2">
              <p className="text-gray-500">{t('monthlyFee')}</p>
              <p className="font-medium">ETB {student.monthly_fee.toLocaleString()}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-2">
              <p className="text-gray-500">{t('duration')}</p>
              <p className="font-medium">
                {student.duration_months === 12
                  ? t('oneYear')
                  : `${student.duration_months} ${t('months')}`}
              </p>
            </div>
            <div className="bg-teal-50 rounded-lg p-2 border border-teal-200">
              <p className="text-teal-600 text-xs font-medium">{t('totalFee')}</p>
              <p className="font-black text-teal-800">
                ETB {(student.monthly_fee * student.duration_months).toLocaleString()}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-2 col-span-2">
              <p className="text-gray-500">{t('enrolledDate')}</p>
              <p className="font-medium">{student.enrolled_date}</p>
            </div>
            {student.notes && (
              <div className="bg-gray-50 rounded-lg p-2 col-span-2">
                <p className="text-gray-500">{t('notes')}</p>
                <p className="font-medium text-sm">{student.notes}</p>
              </div>
            )}
          </div>

          {/* Update metadata */}
          {student.updated_at && (
            <p className="text-xs text-gray-400 pt-1 border-t">
              {t('lastUpdated')}: {new Date(student.updated_at).toLocaleDateString()}
            </p>
          )}
        </div>
      )}

      {/* ── Payment status banner ── */}
      <div className={`flex items-center gap-3 p-3 rounded-xl border ${
        isOverdue
          ? 'bg-red-50 border-red-200 text-red-700'
          : 'bg-green-50 border-green-200 text-green-700'
      }`}>
        {isOverdue
          ? <AlertTriangle size={20} className="shrink-0" />
          : <CheckCircle size={20} className="shrink-0" />
        }
        <p className="font-medium text-sm">
          {isOverdue
            ? `OVERDUE — ${daysSince} ${t('daysOverdue')}`
            : `${t('paymentUpToDate')} (${daysSince} days ago)`
          }
        </p>
        <Link
          to={`/school/${type}/students/${id}/payment`}
          className="ml-auto flex items-center gap-1 bg-teal-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-teal-800 shrink-0"
        >
          <Banknote size={14} />
          {t('recordPayment')}
        </Link>
      </div>

      {/* ── Payment history ── */}
      <div>
        <h2 className="font-semibold text-gray-700 mb-2">{t('paymentHistory')}</h2>
        {payments.length === 0
          ? <p className="text-gray-400 text-sm text-center py-8">{t('noPayments')}</p>
          : (
            <div className="space-y-2">
              {payments.map((p) => (
                <div key={p.id} className="card flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                    <Banknote size={16} className="text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">ETB {p.amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">
                      For: {p.month_paid_for} · Paid: {p.payment_date}
                    </p>
                  </div>
                  {p.notes && (
                    <p className="text-xs text-gray-400 max-w-[100px] truncate">{p.notes}</p>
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
