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
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="page-title">{isComputer ? t('computerSchool') : t('musicSchool')}</h1>
        <div className="flex gap-2">
          <Link
            to={`/school/${type}/overdue`}
            className="flex items-center gap-1.5 bg-red-100 text-red-700 hover:bg-red-200 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
          >
            <AlertCircle size={15} />
            {t('overdueStudents')}
          </Link>
          <Link
            to={`/school/${type}/students/register`}
            className="flex items-center gap-1.5 bg-teal-700 text-white hover:bg-teal-800 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={15} />
            {t('registerStudent')}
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
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedCourse === c
                  ? 'bg-teal-700 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {t(c)}
            </button>
          ))}
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          className="input pl-9"
          placeholder={t('search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0
        ? <EmptyState title={t('noData')} icon="🎓" subtitle="Add your first student" />
        : (
          <div className="space-y-2">
            {filtered.map((s) => (
              <Link
                key={s.id}
                to={`/school/${type}/students/${s.id}`}
                className={`card flex items-center gap-4 hover:shadow-md transition-shadow ${
                  isOverdue(s) ? 'border-l-4 border-red-400' : ''
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center shrink-0">
                  <span className="text-teal-700 font-bold">
                    {s.full_name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 truncate">{s.full_name}</p>
                  <p className="text-sm text-gray-500">
                    {COURSE_LABELS[s.course]} · ETB {s.monthly_fee}/mo
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {isOverdue(s) && <span className="badge-overdue">Overdue</span>}
                  {s.is_active
                    ? <UserCheck size={16} className="text-green-500" />
                    : <span className="badge-inactive">{t('inactive')}</span>
                  }
                </div>
              </Link>
            ))}
          </div>
        )
      }
    </div>
  )
}
