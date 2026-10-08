import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Pencil, TrendingUp } from 'lucide-react'
import { useEmployee, useDailyIncome } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg } from '../../components/shared/Feedback'

export function EmployeeDetailPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const { data: employee, isLoading: eLoading, error } = useEmployee(id!)
  const { data: income = [], isLoading: iLoading } = useDailyIncome(id!)

  if (eLoading || iLoading) return <LoadingScreen />
  if (error || !employee) return <ErrorMsg message="Employee not found" />

  const now = new Date()
  const monthTotal = income
    .filter((i) => {
      const d = new Date(i.date)
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    })
    .reduce((s, i) => s + i.amount, 0)

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-8">
      <div className="flex items-center gap-2">
        <Link
          to="/salon/employees"
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
          aria-label="Back to employees"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="page-title truncate flex-1 min-w-0">{employee.full_name}</h1>
        <Link
          to={`/salon/employees/${id}/edit`}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors shrink-0"
          aria-label="Edit employee"
        >
          <Pencil size={18} className="text-gray-500 dark:text-gray-400" />
        </Link>
      </div>

      {/* Info card */}
      <div className="card p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3.5">
            <div className="w-13 h-13 rounded-full bg-pink-100 dark:bg-pink-950/40 flex items-center justify-center shrink-0">
              <span className="text-2xl font-black text-pink-600 dark:text-pink-400">
                {employee.full_name.charAt(0)}
              </span>
            </div>
            <div className="min-w-0">
              <p className="font-bold text-base sm:text-lg text-gray-800 dark:text-gray-100 truncate">{employee.full_name}</p>
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm truncate">{employee.phone ?? '-'}</p>
            </div>
          </div>
          <span className={`self-start sm:self-center shrink-0 text-xs ${employee.is_active ? 'badge-active' : 'badge-inactive'}`}>
            {employee.is_active ? t('active') : t('inactive')}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 pt-2.5 mt-2">
          {t('hireDate')}: {employee.hire_date}
        </p>
      </div>

      {/* Month total */}
      <div className="card flex items-center gap-3 border-l-4 border-green-500 p-4">
        <TrendingUp className="text-green-500 shrink-0" size={24} />
        <div className="min-w-0">
          <p className="text-xl sm:text-2xl font-black text-green-700 dark:text-green-400 truncate">ETB {monthTotal.toLocaleString()}</p>
          <p className="text-xs sm:text-sm text-gray-500 truncate">{t('thisMonth')}</p>
        </div>
      </div>

      {/* Income history */}
      <div>
        <h2 className="font-semibold text-gray-700 dark:text-gray-200 mb-2">{t('dailyIncome')}</h2>
        {income.length === 0
          ? <p className="text-gray-400 text-sm text-center py-8">{t('noData')}</p>
          : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {income.map((i) => (
                <div key={i.id} className="card flex items-center gap-3 p-3">
                  <div className="w-9 h-9 rounded-full bg-pink-100 dark:bg-pink-950/40 flex items-center justify-center shrink-0">
                    <TrendingUp size={14} className="text-pink-600 dark:text-pink-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm sm:text-base text-gray-800 dark:text-gray-100">ETB {i.amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{i.date}</p>
                  </div>
                  {i.notes && <p className="text-xs text-gray-400 max-w-[120px] truncate shrink-0">{i.notes}</p>}
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  )
}
