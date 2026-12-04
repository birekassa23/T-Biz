import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Banknote, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { useOverdueStudents } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg, EmptyState } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'
import { daysSinceLocalDate } from '../../lib/date'
import { studentDetailPath } from '../../lib/routes'

export function OverdueStudentsPage() {
  const { t } = useTranslation()
  const { type } = useParams<{ type: string }>()
  const { data: students = [], isLoading, error, refetch } = useOverdueStudents()

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={error.message} onRetry={refetch} />

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center gap-2 sm:gap-3">
        <BackButton
          ownerTarget={`/school/${type || 'computer'}/students`}
          schoolEmployeeTarget="/employee-home"
          fallback={`/school/${type || 'computer'}/students`}
        />
        <h1 className="page-title text-lg sm:text-2xl">{t('overdueStudents')}</h1>
        {students.length > 0 && (
          <span className="bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 text-xs sm:text-sm font-bold px-2.5 py-0.5 rounded-full">
            {students.length}
          </span>
        )}
      </div>

      {students.length === 0
        ? <EmptyState title={t('allUpToDate')} icon={<CheckCircle2 size={32} className="text-emerald-500" />} />
        : (
          <div className="space-y-3">
            {students.map((s) => {
              const days =
                typeof s.days_overdue === 'number' && s.last_payment_date
                  ? s.days_overdue
                  : daysSinceLocalDate(s.last_payment_date || s.enrolled_date)
              return (
                <div key={s.id} className="card border-l-4 border-red-500 p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={22} />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="font-bold text-gray-800 dark:text-gray-100 text-base sm:text-lg truncate">{s.full_name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300 capitalize">{s.course}</p>
                        <p className="text-sm sm:text-base text-red-600 dark:text-red-400 font-bold mt-1">
                          {days}+ {t('daysOverdue')}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`${studentDetailPath(s.id, s.course)}/payment`}
                      className="btn-action w-full sm:w-auto text-sm sm:text-base justify-center"
                    >
                      <Banknote size={17} />
                      {t('recordPayment')}
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )
      }
    </div>
  )
}
