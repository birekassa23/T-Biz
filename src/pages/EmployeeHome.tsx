import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookOpen, Music, Scissors, PenLine, Package } from 'lucide-react'
import { useAuthStore } from '../stores'

export function EmployeeHome() {
  const { t } = useTranslation()
  const { profile } = useAuthStore()
  const navigate = useNavigate()

  // salon_employee → salon tools only
  if (profile?.role === 'salon_employee') {
    return (
      <div className="space-y-4">
        <div>
          <p className="text-gray-500 text-sm">{t('welcomeBack')}, <span className="font-semibold text-gray-800">{profile.full_name}</span> 👋</p>
          <h1 className="page-title mt-1">{t('beautySalon')}</h1>
        </div>

        <button
          onClick={() => navigate('/salon/income/write')}
          className="card w-full flex items-center gap-4 hover:shadow-md transition-shadow border-l-4 border-pink-500 text-left"
        >
          <div className="bg-pink-100 p-3 rounded-xl">
            <PenLine className="text-pink-600" size={24} />
          </div>
          <div>
            <p className="font-bold text-gray-800">{t('writeDailyIncome')}</p>
            <p className="text-sm text-gray-500">{t('recordEarnings')}</p>
          </div>
        </button>

        <button
          onClick={() => navigate('/salon/stock')}
          className="card w-full flex items-center gap-4 hover:shadow-md transition-shadow border-l-4 border-purple-500 text-left"
        >
          <div className="bg-purple-100 p-3 rounded-xl">
            <Package className="text-purple-600" size={24} />
          </div>
          <div>
            <p className="font-bold text-gray-800">{t('stock')}</p>
            <p className="text-sm text-gray-500">{t('viewMaterials')}</p>
          </div>
        </button>
      </div>
    )
  }

  // school_employee → school tools only
  if (profile?.role === 'school_employee') {
    return (
      <div className="space-y-4">
        <div>
          <p className="text-gray-500 text-sm">{t('welcomeBack')}, <span className="font-semibold text-gray-800">{profile.full_name}</span> 👋</p>
          <h1 className="page-title mt-1">{t('schools')}</h1>
        </div>

        <button
          onClick={() => navigate('/school/computer/students')}
          className="card w-full flex items-center gap-4 hover:shadow-md transition-shadow border-l-4 border-blue-500 text-left"
        >
          <div className="bg-blue-100 p-3 rounded-xl">
            <BookOpen className="text-blue-600" size={24} />
          </div>
          <div>
            <p className="font-bold text-gray-800">{t('computerSchool')}</p>
            <p className="text-sm text-gray-500">{t('studentSubtitle')}</p>
          </div>
        </button>

        <button
          onClick={() => navigate('/school/music/students')}
          className="card w-full flex items-center gap-4 hover:shadow-md transition-shadow border-l-4 border-purple-500 text-left"
        >
          <div className="bg-purple-100 p-3 rounded-xl">
            <Music className="text-purple-600" size={24} />
          </div>
          <div>
            <p className="font-bold text-gray-800">{t('musicSchool')}</p>
            <p className="text-sm text-gray-500">{t('musicSubtitle')}</p>
          </div>
        </button>
      </div>
    )
  }

  // Fallback for unknown roles
  return (
    <div className="text-center py-16 text-gray-400">
      <Scissors size={40} className="mx-auto mb-3 opacity-30" />
      <p>{t('noData')}</p>
    </div>
  )
}
