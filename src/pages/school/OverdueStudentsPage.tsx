import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Banknote, AlertTriangle } from 'lucide-react'
import { useOverdueStudents } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg, EmptyState } from '../../components/shared/Feedback'

export function OverdueStudentsPage() {
  const { t } = useTranslation()
  const { type } = useParams<{ type: string }>()
  const { data: students = [], isLoading, error, refetch } = useOverdueStudents()

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={error.message} onRetry={refetch} />

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to={`/school/${type}/students`}
          aria-label="Back"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg -ml-1 text-gray-700 dark:text-gray-200"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="page-title text-lg sm:text-2xl">{t('overdueStudents')}</h1>
        {students.length > 0 && (
          <span className="bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 text-xs sm:text-sm font-bold px-2.5 py-0.5 rounded-full">
            {students.length}
          </span>
        )}
      </div>

      {students.length === 0
        ? <EmptyState title="All students are up to date! ✅" icon="🎉" />
        : (
          <div className="space-y-3">
            {students.map((s) => {
              const days = Math.floor(
                (Date.now() - new Date(s.enrolled_date).getTime()) / 86400000
              )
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
                      to={`/school/${type}/students/${s.id}/payment`}
                      className="w-full sm:w-auto min-h-[44px] flex items-center justify-center gap-2 bg-teal-700 text-white text-sm sm:text-base font-bold px-4 py-2.5 rounded-xl hover:bg-teal-800 shrink-0 transition-colors shadow-sm"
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
