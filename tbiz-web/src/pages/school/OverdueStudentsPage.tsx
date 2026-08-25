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
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <Link to={`/school/${type}/students`} className="p-1 hover:bg-gray-100 rounded-lg">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="page-title">{t('overdueStudents')}</h1>
        {students.length > 0 && (
          <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">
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
                <div key={s.id} className="card border-l-4 border-red-400">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={18} />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-800">{s.full_name}</p>
                      <p className="text-sm text-gray-500 capitalize">{s.course}</p>
                      <p className="text-sm text-red-600 font-medium mt-1">
                        {days}+ {t('daysOverdue')}
                      </p>
                    </div>
                    <Link
                      to={`/school/${type}/students/${s.id}/payment`}
                      className="flex items-center gap-1.5 bg-teal-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-teal-800 shrink-0"
                    >
                      <Banknote size={13} />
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
