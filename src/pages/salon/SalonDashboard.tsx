import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PenLine, Package, TrendingUp, Calendar, AlertTriangle } from 'lucide-react'
import { useAuthStore } from '../../stores'
import { useMyIncomeStats, useLowStockCount, useDailyIncome } from '../../hooks/useData'
import { LoadingScreen } from '../../components/shared/Feedback'

export function SalonDashboard() {
  const { t } = useTranslation()
  const { profile } = useAuthStore()
  const navigate = useNavigate()

  const employeeId = profile?.employee_id ?? ''
  const { data: stats, isLoading: l1 } = useMyIncomeStats(employeeId)
  const { data: lowStock = 0, isLoading: l2 } = useLowStockCount()
  const { data: income = [], isLoading: l3 } = useDailyIncome(employeeId)

  if (l1 || l2 || l3) return <LoadingScreen />

  const recentIncome = income.slice(0, 5)
  const monthTotal  = stats?.monthTotal ?? 0
  const todayTotal  = stats?.todayTotal ?? 0

  return (
    <div className="space-y-5 max-w-lg mx-auto">
      {/* Greeting */}
      <div>
        <p className="text-gray-500 text-sm">
          {t('welcomeBack')}, <span className="font-semibold text-gray-800">{profile?.full_name}</span> 💅
        </p>
        <h1 className="page-title mt-0.5">{t('salonDashboard')}</h1>
      </div>

      {/* ── Top stat row ── */}
      <div className="grid grid-cols-2 gap-3">
        {/* Month total */}
        <div className="card border-l-4 border-pink-400">
          <p className="text-xs text-gray-500 mb-1">{t('thisMonth')}</p>
          <p className="text-2xl font-black text-pink-700">ETB {monthTotal.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-1">{t('totalIncome')}</p>
        </div>

        {/* Today */}
        <div className="card border-l-4 border-green-400">
          <p className="text-xs text-gray-500 mb-1">{t('today')}</p>
          <p className="text-2xl font-black text-green-700">
            {todayTotal > 0 ? `ETB ${todayTotal.toLocaleString()}` : '—'}
          </p>
          <p className="text-xs text-gray-400 mt-1">{t('todayEarnings')}</p>
        </div>
      </div>

      {/* Low stock warning */}
      {lowStock > 0 && (
        <button
          onClick={() => navigate('/salon/stock')}
          className="card w-full flex items-center gap-3 border-l-4 border-orange-400 hover:shadow-md transition-shadow text-left"
        >
          <div className="bg-orange-100 p-2.5 rounded-xl">
            <AlertTriangle className="text-orange-500" size={20} />
          </div>
          <div>
            <p className="font-bold text-orange-700">{lowStock} {t('itemsLowStock')}</p>
            <p className="text-xs text-gray-500">{t('checkStock')}</p>
          </div>
        </button>
      )}

      {/* ── Quick actions ── */}
      <h2 className="font-bold text-gray-600 text-sm uppercase tracking-wide">{t('quickActions')}</h2>
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => navigate('/salon/income/write')}
          className="card flex flex-col items-center gap-3 py-6 hover:shadow-md hover:border-pink-300 border border-transparent transition-all group"
        >
          <div className="w-12 h-12 bg-pink-100 group-hover:bg-pink-200 rounded-2xl flex items-center justify-center transition-colors">
            <PenLine className="text-pink-600" size={22} />
          </div>
          <p className="font-bold text-sm text-gray-800">{t('writeDailyIncome')}</p>
        </button>

        <button
          onClick={() => navigate('/salon/stock')}
          className="card flex flex-col items-center gap-3 py-6 hover:shadow-md hover:border-purple-300 border border-transparent transition-all group"
        >
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
            lowStock > 0
              ? 'bg-orange-100 group-hover:bg-orange-200'
              : 'bg-purple-100 group-hover:bg-purple-200'
          }`}>
            <Package className={lowStock > 0 ? 'text-orange-600' : 'text-purple-600'} size={22} />
          </div>
          <div className="text-center">
            <p className="font-bold text-sm text-gray-800">{t('stock')}</p>
            {lowStock > 0 && (
              <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-bold">
                {lowStock} {t('lowStock')}
              </span>
            )}
          </div>
        </button>
      </div>

      {/* ── Recent income ── */}
      {recentIncome.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-bold text-gray-600 text-sm uppercase tracking-wide">
              {t('recentIncome')}
            </h2>
            <button
              onClick={() => navigate('/salon/income/write')}
              className="text-xs text-teal-600 font-semibold"
            >
              + {t('addNew')}
            </button>
          </div>
          <div className="space-y-2">
            {recentIncome.map((entry) => (
              <div key={entry.id} className="card flex items-center gap-3 py-3">
                <div className="bg-pink-100 p-2 rounded-xl shrink-0">
                  <Calendar className="text-pink-600" size={16} />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">ETB {entry.amount.toLocaleString()}</p>
                  {entry.notes && <p className="text-xs text-gray-400">{entry.notes}</p>}
                </div>
                <div className="flex items-center gap-1 text-gray-400">
                  <TrendingUp size={14} />
                  <p className="text-xs">{entry.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {recentIncome.length === 0 && (
        <div className="card text-center py-10">
          <p className="text-4xl mb-3">📝</p>
          <p className="font-semibold text-gray-600">{t('noIncomeYet')}</p>
          <button
            onClick={() => navigate('/salon/income/write')}
            className="mt-4 btn-primary text-sm px-6"
          >
            {t('writeDailyIncome')}
          </button>
        </div>
      )}
    </div>
  )
}
