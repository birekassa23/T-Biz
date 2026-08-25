import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Monitor, Music, Scissors, AlertTriangle, TrendingUp, Package } from 'lucide-react'
import { useOverdueStudents, useTodayIncome, useLowStockCount } from '../hooks/useData'

function StatCard({ label, value, color, icon }: {
  label: string; value: string | number; color: string; icon: React.ReactNode
}) {
  return (
    <div className={`card flex items-center gap-4 border-l-4 ${color}`}>
      <div className="opacity-70">{icon}</div>
      <div>
        <p className="text-2xl font-black">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  )
}

function ModuleCard({ to, icon, title, subtitle, color }: {
  to: string; icon: React.ReactNode; title: string; subtitle: string; color: string
}) {
  return (
    <Link to={to} className={`card hover:shadow-md transition-shadow border-t-4 ${color} block`}>
      <div className="flex items-center gap-3 mb-2">
        {icon}
        <h3 className="font-bold text-gray-800">{title}</h3>
      </div>
      <p className="text-sm text-gray-500">{subtitle}</p>
    </Link>
  )
}

export function OwnerDashboard() {
  const { t } = useTranslation()
  const { data: overdue = [] } = useOverdueStudents()
  const { data: todayIncome = 0 } = useTodayIncome()
  const { data: lowStock = 0 } = useLowStockCount()

  return (
    <div className="space-y-6">
      <h1 className="page-title">{t('dashboard')}</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label={t('overdueStudents')}
          value={overdue.length}
          color="border-red-500"
          icon={<AlertTriangle className="text-red-500" size={28} />}
        />
        <StatCard
          label={`${t('today')} ${t('dailyIncome')}`}
          value={`ETB ${todayIncome.toLocaleString()}`}
          color="border-green-500"
          icon={<TrendingUp className="text-green-500" size={28} />}
        />
        <StatCard
          label={t('lowStock')}
          value={lowStock}
          color="border-orange-500"
          icon={<Package className="text-orange-500" size={28} />}
        />
      </div>

      {/* Quick alert */}
      {overdue.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="text-red-500 shrink-0" size={20} />
          <p className="text-red-700 text-sm font-medium">
            {overdue.length} student(s) have not paid in over 30 days.{' '}
            <Link to="/school/computer/overdue" className="underline font-bold">View list →</Link>
          </p>
        </div>
      )}

      {/* Module cards */}
      <h2 className="font-semibold text-gray-600 text-sm uppercase tracking-wide">Modules</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ModuleCard
          to="/school/computer/students"
          icon={<Monitor className="text-blue-600" size={24} />}
          title={t('computerSchool')}
          subtitle="Students · Payments · Overdue"
          color="border-blue-500"
        />
        <ModuleCard
          to="/school/music/students"
          icon={<Music className="text-purple-600" size={24} />}
          title={t('musicSchool')}
          subtitle="Keyboard · Guitar · Kirar"
          color="border-purple-500"
        />
        <ModuleCard
          to="/salon/employees"
          icon={<Scissors className="text-pink-600" size={24} />}
          title={t('beautySalon')}
          subtitle="Employees · Income · Stock"
          color="border-pink-500"
        />
      </div>
    </div>
  )
}
