import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookOpen, Scissors, AlertTriangle, TrendingUp, Package } from 'lucide-react'
import { useAuthStore } from '../stores'
import { useOverdueStudents, useTodayIncome, useLowStockCount } from '../hooks/useData'
import { LoadingScreen } from '../components/shared/Feedback'

export function OwnerDashboard() {
  const { t } = useTranslation()
  const { profile } = useAuthStore()
  const navigate = useNavigate()

  const { data: overdue = [], isLoading: l1 } = useOverdueStudents()
  const { data: todayIncome = 0, isLoading: l2 } = useTodayIncome()
  const { data: lowStock = 0, isLoading: l3 } = useLowStockCount()

  if (l1 || l2 || l3) return <LoadingScreen />

  return (
    <div className="space-y-5 max-w-lg mx-auto">
      {/* Greeting */}
      <div>
        <p className="text-gray-500 text-sm">{t('welcomeBack')}, <span className="font-semibold text-gray-800">{profile?.full_name}</span> 👑</p>
        <h1 className="page-title mt-0.5">{t('dashboard')}</h1>
      </div>

      {/* ── MODULE CARDS — 2 columns ── */}
      <div className="grid grid-cols-2 gap-3">
        {/* School card */}
        <button
          onClick={() => navigate('/school/computer/students')}
          className="card flex flex-col items-center gap-3 py-6 hover:shadow-md hover:border-blue-300 border border-transparent transition-all text-center group"
        >
          <div className="w-14 h-14 bg-blue-100 group-hover:bg-blue-200 rounded-2xl flex items-center justify-center transition-colors">
            <BookOpen className="text-blue-600" size={28} />
          </div>
          <div>
            <p className="font-bold text-gray-800">{t('school')}</p>
            <p className="text-xs text-gray-400 mt-0.5">{t('studentSubtitle')}</p>
          </div>
        </button>

        {/* Beauty Salon card */}
        <button
          onClick={() => navigate('/salon/employees')}
          className="card flex flex-col items-center gap-3 py-6 hover:shadow-md hover:border-pink-300 border border-transparent transition-all text-center group"
        >
          <div className="w-14 h-14 bg-pink-100 group-hover:bg-pink-200 rounded-2xl flex items-center justify-center transition-colors">
            <Scissors className="text-pink-600" size={28} />
          </div>
          <div>
            <p className="font-bold text-gray-800">{t('beautySalon')}</p>
            <p className="text-xs text-gray-400 mt-0.5">{t('salonSubtitle')}</p>
          </div>
        </button>
      </div>

      {/* ── STATS ── */}
      <div className="space-y-3">
        {/* Overdue students */}
        <button
          onClick={() => navigate('/school/computer/overdue')}
          className={`card w-full flex items-center gap-4 hover:shadow-md transition-shadow text-left border-l-4 ${
            overdue.length > 0 ? 'border-red-400' : 'border-gray-200'
          }`}
        >
          <div className={`p-2.5 rounded-xl ${overdue.length > 0 ? 'bg-red-100' : 'bg-gray-100'}`}>
            <AlertTriangle className={overdue.length > 0 ? 'text-red-500' : 'text-gray-400'} size={22} />
          </div>
          <div>
            <p className={`text-2xl font-black ${overdue.length > 0 ? 'text-red-600' : 'text-gray-700'}`}>
              {overdue.length}
            </p>
            <p className="text-sm text-gray-500">{t('overdueStudents')}</p>
          </div>
        </button>

        {/* Today's income */}
        <button
          onClick={() => navigate('/salon/income')}
          className="card w-full flex items-center gap-4 hover:shadow-md transition-shadow text-left border-l-4 border-green-400"
        >
          <div className="bg-green-100 p-2.5 rounded-xl">
            <TrendingUp className="text-green-500" size={22} />
          </div>
          <div>
            <p className="text-2xl font-black text-green-700">ETB {todayIncome.toLocaleString()}</p>
            <p className="text-sm text-gray-500">{t('todayDailyIncome')}</p>
          </div>
        </button>

        {/* Low stock */}
        <button
          onClick={() => navigate('/salon/stock')}
          className={`card w-full flex items-center gap-4 hover:shadow-md transition-shadow text-left border-l-4 ${
            lowStock > 0 ? 'border-orange-400' : 'border-gray-200'
          }`}
        >
          <div className={`p-2.5 rounded-xl ${lowStock > 0 ? 'bg-orange-100' : 'bg-gray-100'}`}>
            <Package className={lowStock > 0 ? 'text-orange-500' : 'text-gray-400'} size={22} />
          </div>
          <div>
            <p className={`text-2xl font-black ${lowStock > 0 ? 'text-orange-600' : 'text-gray-700'}`}>
              {lowStock}
            </p>
            <p className="text-sm text-gray-500">{t('lowStock')}</p>
          </div>
        </button>
      </div>
    </div>
  )
}
