import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PenLine, Package } from 'lucide-react'
import { useAuthStore } from '../stores'

export function EmployeeHome() {
  const { t } = useTranslation()
  const { profile } = useAuthStore()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">{t('dashboard')}</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome, {profile?.full_name}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          to="/salon/income/write"
          className="card border-l-4 border-pink-500 hover:shadow-md transition-shadow flex items-center gap-4 p-6"
        >
          <div className="bg-pink-100 p-3 rounded-xl">
            <PenLine className="text-pink-600" size={28} />
          </div>
          <div>
            <p className="font-bold text-gray-800 text-lg">{t('writeDailyIncome')}</p>
            <p className="text-gray-500 text-sm">Record today's earnings</p>
          </div>
        </Link>

        <Link
          to="/salon/stock"
          className="card border-l-4 border-purple-500 hover:shadow-md transition-shadow flex items-center gap-4 p-6"
        >
          <div className="bg-purple-100 p-3 rounded-xl">
            <Package className="text-purple-600" size={28} />
          </div>
          <div>
            <p className="font-bold text-gray-800 text-lg">{t('stock')}</p>
            <p className="text-gray-500 text-sm">View available materials</p>
          </div>
        </Link>
      </div>
    </div>
  )
}
