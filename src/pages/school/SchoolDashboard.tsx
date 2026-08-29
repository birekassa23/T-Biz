import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PenLine, BookOpen, Music, AlertTriangle, Banknote } from 'lucide-react'
import { useAuthStore } from '../../stores'
import { useAllStudents, useOverdueStudents, useSchoolHistory } from '../../hooks/useData'
import { LoadingScreen } from '../../components/shared/Feedback'

export function SchoolDashboard() {
  const { t } = useTranslation()
  const { profile } = useAuthStore()
  const navigate = useNavigate()

  const { data: allStudents = [], isLoading: l1 } = useAllStudents()
  const { data: overdue = [], isLoading: l2 } = useOverdueStudents()
  const { data: allPayments = [], isLoading: l3 } = useSchoolHistory()

  if (l1 || l2 || l3) return <LoadingScreen />

  const computerCount = allStudents.filter((s) => s.course === 'computer').length
  const keyboardCount = allStudents.filter((s) => s.course === 'keyboard').length
  const guitarCount   = allStudents.filter((s) => s.course === 'guitar').length
  const kirarCount    = allStudents.filter((s) => s.course === 'kirar').length
  const musicCount    = keyboardCount + guitarCount + kirarCount

  const recentPayments = allPayments.slice(0, 5)

  return (
    <div className="space-y-5 max-w-lg mx-auto">
      {/* Greeting */}
      <div>
        <p className="text-gray-500 text-sm">
          {t('welcomeBack')}, <span className="font-semibold text-gray-800">{profile?.full_name}</span> 🏫
        </p>
        <h1 className="page-title mt-0.5">{t('schoolDashboard')}</h1>
      </div>

      {/* ── Overdue alert banner (only if there are overdue students) ── */}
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

      {/* ── Quick actions — Register only ── */}
      <h2 className="font-bold text-gray-600 text-sm uppercase tracking-wide">{t('quickActions')}</h2>
      <button
        onClick={() => navigate('/school/computer/students/register')}
        className="card w-full flex items-center gap-4 hover:shadow-md hover:border-blue-200 border border-transparent transition-all text-left"
      >
        <div className="bg-blue-100 p-3 rounded-xl">
          <PenLine className="text-blue-500" size={22} />
        </div>
        <p className="font-semibold text-gray-700">{t('registerStudent')}</p>
      </button>

      {/* ── School sections ── */}
      <h2 className="font-bold text-gray-600 text-sm uppercase tracking-wide">{t('schools')}</h2>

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

      {/* ── Recent Activity ── */}
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-gray-600 text-sm uppercase tracking-wide">{t('recentActivity')}</h2>
        <button
          onClick={() => navigate('/school/history')}
          className="text-xs text-teal-600 font-semibold"
        >
          {t('viewAll')} →
        </button>
      </div>

      {recentPayments.length === 0 ? (
        <p className="text-center text-gray-400 text-sm py-6">📋 {t('noPayments')}</p>
      ) : (
        <div className="space-y-2">
          {recentPayments.map((p) => (
            <div
              key={p.id}
              className="card flex items-center gap-3 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(`/school/computer/students/${p.student_id}`)}
            >
              <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                <Banknote size={16} className="text-green-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800 truncate">
                  {p.students?.full_name ?? '—'}
                </p>
                <p className="text-xs text-gray-400">
                  {p.payment_date} · {t('for')} {p.month_paid_for}
                </p>
              </div>
              <p className="font-bold text-green-700 shrink-0">
                ETB {p.amount.toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
