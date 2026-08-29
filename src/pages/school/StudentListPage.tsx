import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Plus, Search, AlertCircle, UserCheck } from 'lucide-react'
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
  const courses = isComputer ? ['computer'] : MUSIC_COURSES
  const [search, setSearch] = useState('')
  const [selectedCourse, setSelectedCourse] = useState(courses[0])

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
    <div className="space-y-3">
      {/* ── Header row ── */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="page-title leading-tight">
          {isComputer ? t('computerSchool') : t('musicSchool')}
        </h1>

        <div className="flex items-center gap-2 shrink-0">
          {/* Overdue — icon only on mobile */}
          <Link
            to={`/school/${type}/overdue`}
            className="flex items-center gap-1.5 bg-red-100 text-red-700 hover:bg-red-200 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors"
            title={t('overdueStudents')}
          >
            <AlertCircle size={16} />
            {/* Hidden on xs, visible on sm+ */}
            <span className="hidden sm:inline">{t('overdue')}</span>
          </Link>

          {/* Register — icon + short text */}
          <Link
            to={`/school/${type}/students/register`}
            className="flex items-center gap-1.5 bg-teal-700 text-white hover:bg-teal-800 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">{t('registerStudent')}</span>
            <span className="sm:hidden">{t('register')}</span>
          </Link>
        </div>
      </div>

      {/* Course filter chips for music */}
      {!isComputer && (
        <div className="flex gap-2 flex-wrap">
          {MUSIC_COURSES.map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCourse(c)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                selectedCourse === c
                  ? 'bg-teal-700 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {c === 'keyboard' ? '🎹' : c === 'guitar' ? '🎸' : '🪕'} {t(c)}
            </button>
          ))}
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          className="input pl-9"
          placeholder={t('search') + '...'}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Student count badge */}
      {students.length > 0 && (
        <p className="text-xs text-gray-400 px-1">
          {filtered.length} {t('students')}
          {search && ` · "${search}"`}
        </p>
      )}

      {/* List */}
      {filtered.length === 0
        ? <EmptyState title={t('noData')} icon="🎓" subtitle={t('addFirstStudent')} />
        : (
          <div className="space-y-2">
            {filtered.map((s) => {
              const overdue = isOverdue(s)
              return (
                <Link
                  key={s.id}
                  to={`/school/${type}/students/${s.id}`}
                  className={`card flex items-center gap-3 hover:shadow-md transition-shadow ${
                    overdue ? 'border-l-4 border-red-400' : ''
                  }`}
                >
                  {/* Avatar */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    overdue ? 'bg-red-100' : 'bg-teal-100'
                  }`}>
                    <span className={`font-bold text-sm ${overdue ? 'text-red-700' : 'text-teal-700'}`}>
                      {s.full_name.charAt(0).toUpperCase()}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{s.full_name}</p>
                    <p className="text-xs text-gray-500">
                      {COURSE_LABELS[s.course]} · ETB {s.monthly_fee.toLocaleString()}/mo
                      {s.duration_months && ` · ${s.duration_months}mo`}
                    </p>
                  </div>

                  {/* Status */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {overdue && (
                      <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-semibold">
                        ⚠ {t('overdue')}
                      </span>
                    )}
                    {s.is_active
                      ? <UserCheck size={15} className="text-green-500" />
                      : <span className="badge-inactive text-xs">{t('inactive')}</span>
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
