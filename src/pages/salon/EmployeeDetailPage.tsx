import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Pencil, TrendingUp, Package, ShieldCheck, ShieldOff } from 'lucide-react'
import { useEmployee, useDailyIncome, useToggleStockPermission } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg } from '../../components/shared/Feedback'
import { supabase } from '../../lib/supabase'

export function EmployeeDetailPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const { data: employee, isLoading: eLoading, error } = useEmployee(id!)
  const { data: income = [], isLoading: iLoading } = useDailyIncome(id!)
  const toggleStock = useToggleStockPermission()

  // We need the profile to read can_manage_stock for this employee
  const [canManageStock, setCanManageStock] = useState<boolean | null>(null)
  const [loadingPerm, setLoadingPerm] = useState(false)

  // Load profile for this employee once we have the employee record
  if (employee && canManageStock === null) {
    supabase
      .from('profiles')
      .select('can_manage_stock, id')
      .eq('employee_id', employee.id)
      .maybeSingle()
      .then(({ data }) => {
        setCanManageStock(data?.can_manage_stock ?? false)
      })
  }

  const handleToggle = async () => {
    if (!employee) return
    setLoadingPerm(true)
    const newVal = !canManageStock

    // Find the profile row linked to this employee
    const { data: profileRow } = await supabase
      .from('profiles')
      .select('id')
      .eq('employee_id', employee.id)
      .maybeSingle()

    if (profileRow) {
      await toggleStock.mutateAsync({ userId: profileRow.id, value: newVal })
      setCanManageStock(newVal)
    }
    setLoadingPerm(false)
  }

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

      {/* Stock Management Permission Toggle */}
      <div className="card">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${canManageStock ? 'bg-green-100' : 'bg-gray-100'}`}>
            <Package size={20} className={canManageStock ? 'text-green-600' : 'text-gray-400'} />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-800 text-sm">{t('stockManagement')}</p>
            <p className="text-xs text-gray-500">{t('stockManagementDesc')}</p>
          </div>
          <button
            onClick={handleToggle}
            disabled={loadingPerm || canManageStock === null}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
              canManageStock
                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            } disabled:opacity-50`}
          >
            {canManageStock
              ? <><ShieldCheck size={15} /> {t('granted')}</>
              : <><ShieldOff size={15} /> {t('notGranted')}</>
            }
          </button>
        </div>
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
          ? <p className="text-gray-400 text-sm text-center py-8">{t('noData')}</p>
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
