import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Banknote, CheckCircle, AlertTriangle } from 'lucide-react'
import { useStudent, usePayments } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg } from '../../components/shared/Feedback'

export function StudentDetailPage() {
  const { t } = useTranslation()
  const { type, id } = useParams<{ type: string; id: string }>()
  const { data: student, isLoading: sLoading, error: sError } = useStudent(id!)
  const { data: payments = [], isLoading: pLoading } = usePayments(id!)

  if (sLoading || pLoading) return <LoadingScreen />
  if (sError || !student) return <ErrorMsg message="Student not found" />

  const lastPayment = payments[0]
  const daysSince = lastPayment
    ? Math.floor((Date.now() - new Date(lastPayment.payment_date).getTime()) / 86400000)
    : Math.floor((Date.now() - new Date(student.enrolled_date).getTime()) / 86400000)
  const isOverdue = daysSince > 30

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <Link to={`/school/${type}/students`} className="p-1 hover:bg-gray-100 rounded-lg">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="page-title">{student.full_name}</h1>
      </div>

      {/* Info card */}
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
          <div className="bg-teal-50 rounded-lg p-2 col-span-2 border border-teal-200">
            <p className="text-teal-600 text-xs font-medium">{t('totalFee')}</p>
            <p className="font-black text-teal-800 text-lg">
              ETB {(student.monthly_fee * student.duration_months).toLocaleString()}
            </p>
            <p className="text-xs text-gray-400">
              {student.monthly_fee} × {student.duration_months} {t('months')}
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2">
            <p className="text-gray-500">{t('enrolledDate')}</p>
            <p className="font-medium">{student.enrolled_date}</p>
          </div>
        </div>
      </div>

      {/* Payment status banner */}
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

      {/* Payment history */}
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
