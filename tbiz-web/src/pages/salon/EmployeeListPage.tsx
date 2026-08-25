import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Plus, Phone } from 'lucide-react'
import { useEmployees } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg, EmptyState } from '../../components/shared/Feedback'

export function EmployeeListPage() {
  const { t } = useTranslation()
  const { data: employees = [], isLoading, error, refetch } = useEmployees()

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={error.message} onRetry={refetch} />

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="page-title">{t('beautySalon')} — {t('employees')}</h1>
        <div className="flex gap-2">
          <Link
            to="/salon/income"
            className="bg-green-100 text-green-700 hover:bg-green-200 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
          >
            📊 {t('incomeReport')}
          </Link>
          <Link
            to="/salon/employees/add"
            className="flex items-center gap-1.5 bg-pink-600 text-white hover:bg-pink-700 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={15} />
            {t('addEmployee')}
          </Link>
        </div>
      </div>

      {employees.length === 0
        ? <EmptyState title={t('noData')} icon="👤" subtitle="Add your first employee" />
        : (
          <div className="space-y-2">
            {employees.map((emp) => (
              <Link
                key={emp.id}
                to={`/salon/employees/${emp.id}`}
                className="card flex items-center gap-4 hover:shadow-md transition-shadow"
              >
                <div className="w-11 h-11 rounded-full bg-pink-100 flex items-center justify-center shrink-0">
                  <span className="text-pink-600 font-bold text-lg">
                    {emp.full_name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800">{emp.full_name}</p>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    {emp.phone && <><Phone size={12} />{emp.phone} · </>}
                    Since {emp.hire_date.slice(0, 7)}
                  </p>
                </div>
                <span className={emp.is_active ? 'badge-active' : 'badge-inactive'}>
                  {emp.is_active ? t('active') : t('inactive')}
                </span>
              </Link>
            ))}
          </div>
        )
      }
    </div>
  )
}
