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
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <Link to="/salon/employees" className="p-1 hover:bg-gray-100 rounded-lg">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="page-title">{employee.full_name}</h1>
        <Link
          to={`/salon/employees/${id}/edit`}
          className="ml-auto p-1.5 hover:bg-gray-100 rounded-lg"
        >
          <Pencil size={16} className="text-gray-500" />
        </Link>
      </div>

      {/* Info card */}
      <div className="card">
        <div className="flex items-center gap-4 mb-3">
          <div className="w-14 h-14 rounded-full bg-pink-100 flex items-center justify-center">
            <span className="text-2xl font-black text-pink-600">
              {employee.full_name.charAt(0)}
            </span>
          </div>
          <div>
            <p className="font-bold text-lg">{employee.full_name}</p>
            <p className="text-gray-500 text-sm">{employee.phone ?? '-'}</p>
          </div>
          <span className={`ml-auto ${employee.is_active ? 'badge-active' : 'badge-inactive'}`}>
            {employee.is_active ? t('active') : t('inactive')}
          </span>
        </div>
        <p className="text-sm text-gray-500">{t('hireDate')}: {employee.hire_date}</p>
      </div>

      {/* Month total */}
      <div className="card flex items-center gap-3 border-l-4 border-green-500">
        <TrendingUp className="text-green-500" size={24} />
        <div>
          <p className="text-xl font-black text-green-700">ETB {monthTotal.toLocaleString()}</p>
          <p className="text-sm text-gray-500">{t('thisMonth')}</p>
        </div>
      </div>

      {/* Income history */}
      <div>
        <h2 className="font-semibold text-gray-700 mb-2">{t('dailyIncome')}</h2>
        {income.length === 0
          ? <p className="text-gray-400 text-sm text-center py-8">No income records yet</p>
          : (
            <div className="space-y-2">
              {income.map((i) => (
                <div key={i.id} className="card flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-pink-100 flex items-center justify-center shrink-0">
                    <TrendingUp size={14} className="text-pink-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">ETB {i.amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">{i.date}</p>
                  </div>
                  {i.notes && <p className="text-xs text-gray-400">{i.notes}</p>}
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  )
}
