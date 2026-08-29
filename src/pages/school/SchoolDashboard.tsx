import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookOpen, Music, AlertTriangle, Users, PenLine } from 'lucide-react'
import { useAuthStore } from '../../stores'
import { useAllStudents, useOverdueStudents } from '../../hooks/useData'
import { LoadingScreen } from '../../components/shared/Feedback'

export function SchoolDashboard() {
  const { t } = useTranslation()
  const { profile } = useAuthStore()
  const navigate = useNavigate()

  const { data: allStudents = [], isLoading: l1 } = useAllStudents()
  const { data: overdue = [], isLoading: l2 } = useOverdueStudents()

  if (l1 || l2) return <LoadingScreen />

  const computerCount = allStudents.filter((s) => s.course === 'computer').length
  const keyboardCount = allStudents.filter((s) => s.course === 'keyboard').length
  const guitarCount   = allStudents.filter((s) => s.course === 'guitar').length
  const kirarCount    = allStudents.filter((s) => s.course === 'kirar').length
  const musicCount    = keyboardCount + guitarCount + kirarCount
  const totalActive   = computerCount + musicCount

  return (
    <div className="space-y-5 max-w-lg mx-auto">
      {/* Greeting */}
      <div>
        <p className="text-gray-500 text-sm">
          {t('welcomeBack')}, <span className="font-semibold text-gray-800">{profile?.full_name}</span> 🏫
        </p>
        <h1 className="page-title mt-0.5">{t('schoolDashboard')}</h1>
      </div>

      {/* ── Top stat row ── */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card text-center py-4">
          <p className="text-3xl font-black text-teal-700">{totalActive}</p>
          <p className="text-xs text-gray-500 mt-1">{t('totalStudents')}</p>
        </div>
        <div className="card text-center py-4">
          <p className="text-3xl font-black text-blue-600">{computerCount}</p>
          <p className="text-xs text-gray-500 mt-1">{t('computer')}</p>
        </div>
        <div
          className={`card text-center py-4 cursor-pointer hover:shadow-md transition-shadow ${
            overdue.length > 0 ? 'border-l-4 border-red-400' : ''
          }`}
          onClick={() => navigate('/school/computer/overdue')}
        >
          <p className={`text-3xl font-black ${overdue.length > 0 ? 'text-red-600' : 'text-gray-700'}`}>
            {overdue.length}
          </p>
          <p className="text-xs text-gray-500 mt-1">{t('overdue')}</p>
        </div>
      </div>

      {/* ── Overdue alert ── */}
      {overdue.length > 0 && (
        <button
          onClick={() => navigate('/school/computer/overdue')}
          className="card w-full flex items-center gap-3 border-l-4 border-red-400 hover:shadow-md transition-shadow text-left"
        >
          <div className="bg-red-100 p-2.5 rounded-xl">
            <AlertTriangle className="text-red-500" size={22} />
          </div>
          <div>
            <p className="font-bold text-red-700">{overdue.length} {t('overdueStudents')}</p>
            <p className="text-xs text-gray-500">{t('overdueDesc')}</p>
          </div>
        </button>
      )}

      {/* ── Module cards ── */}
      <h2 className="font-bold text-gray-600 text-sm uppercase tracking-wide">{t('modules')}</h2>

      {/* Computer School */}
      <button
        onClick={() => navigate('/school/computer/students')}
        className="card w-full flex items-center gap-4 hover:shadow-md transition-shadow text-left border-l-4 border-blue-400"
      >
        <div className="bg-blue-100 p-3 rounded-xl">
          <BookOpen className="text-blue-600" size={24} />
        </div>
        <div className="flex-1">
          <p className="font-bold text-gray-800">{t('computerSchool')}</p>
          <p className="text-sm text-gray-500">{t('basicComputer')}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black text-blue-600">{computerCount}</p>
          <p className="text-xs text-gray-400">{t('students')}</p>
        </div>
      </button>

      {/* Music School */}
      <button
        onClick={() => navigate('/school/music/students')}
        className="card w-full flex items-center gap-4 hover:shadow-md transition-shadow text-left border-l-4 border-purple-400"
      >
        <div className="bg-purple-100 p-3 rounded-xl">
          <Music className="text-purple-600" size={24} />
        </div>
        <div className="flex-1">
          <p className="font-bold text-gray-800">{t('musicSchool')}</p>
          <div className="flex gap-2 mt-0.5 flex-wrap">
            <span className="text-xs text-gray-400">🎹 {t('keyboard')} {keyboardCount}</span>
            <span className="text-xs text-gray-400">🎸 {t('guitar')} {guitarCount}</span>
            <span className="text-xs text-gray-400">🪕 {t('kirar')} {kirarCount}</span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black text-purple-600">{musicCount}</p>
          <p className="text-xs text-gray-400">{t('students')}</p>
        </div>
      </button>

      {/* Quick actions */}
      <h2 className="font-bold text-gray-600 text-sm uppercase tracking-wide">{t('quickActions')}</h2>
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => navigate('/school/computer/students/register')}
          className="card flex flex-col items-center gap-2 py-5 hover:shadow-md hover:border-blue-200 border border-transparent transition-all"
        >
          <PenLine className="text-blue-500" size={22} />
          <p className="font-semibold text-sm text-gray-700">{t('registerStudent')}</p>
        </button>
        <button
          onClick={() => navigate('/school/computer/overdue')}
          className="card flex flex-col items-center gap-2 py-5 hover:shadow-md hover:border-red-200 border border-transparent transition-all"
        >
          <Users className={`${overdue.length > 0 ? 'text-red-500' : 'text-gray-400'}`} size={22} />
          <p className="font-semibold text-sm text-gray-700">{t('overdue')}</p>
          {overdue.length > 0 && (
            <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">
              {overdue.length}
            </span>
          )}
        </button>
      </div>
    </div>
  )
}
