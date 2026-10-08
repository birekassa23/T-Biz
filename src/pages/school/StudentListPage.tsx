import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Plus, Search, UserCheck } from 'lucide-react'
import { useStudents } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg, EmptyState } from '../../components/shared/Feedback'
import type { Student } from '../../types'

const COURSE_LABELS: Record<string, string> = {
  computer: 'Computer', keyboard: 'Keyboard', guitar: 'Guitar', kirar: 'Kirar'
}

const MUSIC_COURSES = ['keyboard', 'guitar', 'kirar']

export function StudentListPage() {
  const { t } = useTranslation()
  const { type } = useParams<{ type: string }>()
  const isComputer = type === 'computer'
  const [search, setSearch] = useState('')
  // Music school defaults to "All" (all three instruments)
  const [selectedCourse, setSelectedCourse] = useState<string | string[]>(
    isComputer ? 'computer' : MUSIC_COURSES
  )

  const { data: students = [], isLoading, error, refetch } = useStudents(selectedCourse)

  const filtered = students.filter((s) =>
    s.full_name.toLowerCase().includes(search.toLowerCase()) ||
    (s.phone && s.phone.includes(search))
  )

  const isOverdue = (s: Student) => {
    const lastDate = new Date(s.enrolled_date)
    return (new Date().getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24) > 30
  }

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={error.message} onRetry={refetch} />

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* ── Header row ── */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="page-title leading-tight text-lg sm:text-xl truncate">
          {isComputer ? t('computerSchool') : t('musicSchool')}
        </h1>

        {/* Register button only */}
        <Link
          to={`/school/${type}/students/register`}
          className="min-h-[44px] flex items-center gap-1.5 bg-teal-700 text-white hover:bg-teal-800 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors shrink-0"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">{t('registerStudent')}</span>
          <span className="sm:hidden">{t('register')}</span>
        </Link>
      </div>

      {/* Course filter chips for music */}
      {!isComputer && (
        <div className="flex gap-1.5 sm:gap-2 flex-wrap">
          {/* All chip */}
          <button
            onClick={() => setSelectedCourse(MUSIC_COURSES)}
            className={`min-h-[38px] px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors ${
              Array.isArray(selectedCourse)
                ? 'bg-teal-700 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            🎵 {t('all')}
          </button>

          {/* Individual instrument chips */}
          {MUSIC_COURSES.map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCourse(c)}
              className={`min-h-[38px] px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                selectedCourse === c
                  ? 'bg-teal-700 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {c === 'keyboard' ? '🎹' : c === 'guitar' ? '🎸' : '🪕'} {t(c)}
            </button>
          ))}
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          className="input pl-10 min-h-[44px]"
          placeholder={t('search') + '...'}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Student count badge */}
      {students.length > 0 && (
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400 px-1">
          {filtered.length} {t('students')}
          {search && ` · "${search}"`}
        </p>
      )}

      {/* List */}
      {filtered.length === 0
        ? <EmptyState title={t('noData')} icon="🎓" subtitle={t('addFirstStudent')} />
        : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3.5">
            {filtered.map((s) => {
              const overdue = isOverdue(s)
              return (
                <Link
                  key={s.id}
                  to={`/school/${type}/students/${s.id}`}
                  className={`card flex items-center gap-3 p-3.5 sm:p-4 hover:shadow-md transition-shadow ${
                    overdue ? 'border-l-4 border-red-500' : ''
                  }`}
                >
                  {/* Avatar */}
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                    overdue ? 'bg-red-100 dark:bg-red-900/40' : 'bg-teal-100 dark:bg-teal-900/40'
                  }`}>
                    <span className={`font-bold text-base ${overdue ? 'text-red-700 dark:text-red-400' : 'text-teal-700 dark:text-teal-400'}`}>
                      {s.full_name.charAt(0).toUpperCase()}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <p className="font-bold text-gray-800 dark:text-gray-100 text-base sm:text-lg truncate">{s.full_name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 truncate">
                      {COURSE_LABELS[s.course]} · ETB {s.monthly_fee.toLocaleString()}/mo
                      {s.duration_months && ` · ${s.duration_months}mo`}
                    </p>
                  </div>

                  {/* Status */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {overdue && (
                      <span className="text-xs bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 px-2 py-0.5 rounded-full font-bold">
                        ⚠ {t('overdue')}
                      </span>
                    )}
                    {s.is_active
                      ? <UserCheck size={18} className="text-green-500" />
                      : <span className="badge-inactive text-xs font-semibold">{t('inactive')}</span>
                    }
                  </div>
                </Link>
              )
            })}
          </div>
        )
      }
    </div>
  )
}
