import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Plus,
  Search,
  Banknote,
  Phone,
  ChevronRight,
  AlertTriangle,
  UserCheck,
  UserX,
  X,
  GraduationCap,
  Monitor,
  Piano,
  Guitar,
  type LucideIcon,
} from 'lucide-react'
import { KirarIcon } from '../../components/icons/CourseIcons'
import { useStudents, useOverdueStudents } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg, EmptyState } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'
import type { Student } from '../../types'

const ALL_COURSES = ['computer', 'keyboard', 'guitar', 'kirar']
const MUSIC_COURSES = ['keyboard', 'guitar', 'kirar']

type StatusFilter = 'all' | 'active' | 'overdue' | 'inactive'

const COURSE_CONFIG: Record<string, { label: string; icon: LucideIcon | typeof KirarIcon; badgeColor: string }> = {
  computer: {
    label: 'Computer',
    icon: Monitor,
    badgeColor: 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300 border-sky-200 dark:border-sky-800',
  },
  keyboard: {
    label: 'Keyboard',
    icon: Piano,
    badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  },
  guitar: {
    label: 'Guitar',
    icon: Guitar,
    badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
  kirar: {
    label: 'Kirar',
    icon: KirarIcon,
    badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  },
}

export function StudentListPage() {
  const { t } = useTranslation()
  const { type } = useParams<{ type: string }>()

  const isSpecificComputer = type === 'computer'
  const isSpecificMusic = type === 'music'

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [courseFilter, setCourseFilter] = useState<string>(
    isSpecificComputer ? 'computer' : isSpecificMusic ? 'music_all' : 'all'
  )

  // Query all courses so the user can easily toggle in Student Management
  const queryCourses =
    isSpecificComputer
      ? 'computer'
      : isSpecificMusic
      ? MUSIC_COURSES
      : ALL_COURSES

  const { data: students = [], isLoading, error, refetch } = useStudents(queryCourses)
  const { data: overdueList = [] } = useOverdueStudents()

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={(error as Error).message} onRetry={refetch} />

  const overdueSet = new Set(overdueList.map((s) => s.id))

  const isStudentOverdue = (s: Student) => {
    if (overdueSet.has(s.id)) return true
    if (!s.is_active) return false
    const lastDate = new Date(s.enrolled_date)
    return (new Date().getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24) > 30
  }

  const activeCount = students.filter((s) => s.is_active).length
  const overdueCount = students.filter((s) => isStudentOverdue(s)).length
  const inactiveCount = students.length - activeCount

  const filtered = students.filter((s) => {
    // Search filter
    const matchesSearch =
      s.full_name.toLowerCase().includes(search.toLowerCase()) ||
      (s.phone && s.phone.includes(search)) ||
      (s.course && s.course.toLowerCase().includes(search.toLowerCase()))

    // Course filter
    let matchesCourse = true
    if (courseFilter === 'all') {
      matchesCourse = true
    } else if (courseFilter === 'music_all') {
      matchesCourse = MUSIC_COURSES.includes(s.course)
    } else {
      matchesCourse = s.course === courseFilter
    }

    // Status filter
    let matchesStatus = true
    if (statusFilter === 'active') {
      matchesStatus = s.is_active
    } else if (statusFilter === 'overdue') {
      matchesStatus = isStudentOverdue(s)
    } else if (statusFilter === 'inactive') {
      matchesStatus = !s.is_active
    }

    return matchesSearch && matchesCourse && matchesStatus
  })

  // Determine registration link path based on current course filter or route
  const registerPath =
    courseFilter === 'computer' || isSpecificComputer
      ? '/school/computer/students/register'
      : MUSIC_COURSES.includes(courseFilter) || isSpecificMusic
      ? '/school/music/students/register'
      : '/school/students/register'

  const pageTitle = isSpecificComputer
    ? t('computerSchool')
    : isSpecificMusic
    ? t('musicSchool')
    : t('studentManagement')

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-10">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <BackButton
            ownerTarget="/school"
            schoolEmployeeTarget="/employee-home"
            fallback="/school"
          />
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center border-2 border-blue-200 dark:border-blue-700 shrink-0">
                <GraduationCap size={22} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-gray-950 dark:text-white tracking-tight">
                {pageTitle}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
              {t('yabokSchool')} · {activeCount} {t('active')} · {overdueCount} {t('overdue')} · {students.length} total
            </p>
          </div>
        </div>

        {/* Register CTA */}
        <Link
          to={registerPath}
          className="btn-action bg-blue-600 hover:bg-blue-700 active:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-md flex items-center justify-center gap-2 transition-all self-stretch sm:self-auto shrink-0"
        >
          <Plus size={18} />
          <span>{t('registerStudent')}</span>
        </Link>
      </div>

      {/* ── Summary Stat Pills / Status Filters ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        {/* All Students */}
        <button
          onClick={() => setStatusFilter('all')}
          className={`p-3 rounded-2xl border-2 transition-all text-left flex items-center justify-between gap-2 ${
            statusFilter === 'all'
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 shadow-xs'
              : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-300'
          }`}
        >
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Total
            </p>
            <p className="text-lg sm:text-xl font-black leading-tight mt-0.5">
              {students.length}
            </p>
          </div>
          <GraduationCap size={20} className="text-blue-500 shrink-0 opacity-80" />
        </button>

        {/* Active Students */}
        <button
          onClick={() => setStatusFilter('active')}
          className={`p-3 rounded-2xl border-2 transition-all text-left flex items-center justify-between gap-2 ${
            statusFilter === 'active'
              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 shadow-xs'
              : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-300'
          }`}
        >
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Active
            </p>
            <p className="text-lg sm:text-xl font-black leading-tight mt-0.5">
              {activeCount}
            </p>
          </div>
          <UserCheck size={20} className="text-emerald-500 shrink-0 opacity-80" />
        </button>

        {/* Overdue Students */}
        <button
          onClick={() => setStatusFilter('overdue')}
          className={`p-3 rounded-2xl border-2 transition-all text-left flex items-center justify-between gap-2 ${
            statusFilter === 'overdue'
              ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 shadow-xs'
              : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-300'
          }`}
        >
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Overdue
            </p>
            <p className="text-lg sm:text-xl font-black leading-tight mt-0.5">
              {overdueCount}
            </p>
          </div>
          <AlertTriangle size={20} className="text-rose-500 shrink-0 opacity-80" />
        </button>

        {/* Inactive Students */}
        <button
          onClick={() => setStatusFilter('inactive')}
          className={`p-3 rounded-2xl border-2 transition-all text-left flex items-center justify-between gap-2 ${
            statusFilter === 'inactive'
              ? 'border-gray-500 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-xs'
              : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-300'
          }`}
        >
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Inactive
            </p>
            <p className="text-lg sm:text-xl font-black leading-tight mt-0.5">
              {inactiveCount}
            </p>
          </div>
          <UserX size={20} className="text-gray-400 shrink-0 opacity-80" />
        </button>
      </div>

      {/* ── Course Filter Chips ── */}
      {!isSpecificComputer && (
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setCourseFilter('all')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 border flex items-center gap-1.5 ${
              courseFilter === 'all'
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-gray-400'
            }`}
          >
            <GraduationCap size={14} className="shrink-0" />
            <span>{t('all')} Courses</span>
          </button>

          <button
            onClick={() => setCourseFilter('computer')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 border flex items-center gap-1.5 ${
              courseFilter === 'computer'
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-gray-400'
            }`}
          >
            <Monitor size={14} className="shrink-0" />
            <span>Computer</span>
          </button>

          <button
            onClick={() => setCourseFilter('keyboard')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 border flex items-center gap-1.5 ${
              courseFilter === 'keyboard'
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-gray-400'
            }`}
          >
            <Piano size={14} className="shrink-0" />
            <span>Keyboard</span>
          </button>

          <button
            onClick={() => setCourseFilter('guitar')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 border flex items-center gap-1.5 ${
              courseFilter === 'guitar'
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-gray-400'
            }`}
          >
            <Guitar size={14} className="shrink-0" />
            <span>Guitar</span>
          </button>

          <button
            onClick={() => setCourseFilter('kirar')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 border flex items-center gap-1.5 ${
              courseFilter === 'kirar'
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-gray-400'
            }`}
          >
            <KirarIcon size={14} className="shrink-0" />
            <span>Kirar</span>
          </button>
        </div>
      )}

      {/* ── Search Bar ── */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none"
        />
        <input
          type="text"
          aria-label={t('search')}
          placeholder="Search by student name, phone, or course..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input pl-10 pr-10 min-h-[46px] rounded-2xl border-2 border-gray-200 dark:border-gray-700 text-base font-semibold shadow-xs"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* ── Student Cards Grid ── */}
      {filtered.length === 0 ? (
        students.length === 0 ? (
          <EmptyState
            title={t('noData')}
            icon={<GraduationCap size={32} className="text-blue-500" />}
            subtitle='Tap "+ Register Student" to add the first student.'
          />
        ) : (
          <div className="text-center py-12 card border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-3 text-gray-400">
              <Search size={22} />
            </div>
            <p className="text-gray-800 dark:text-gray-200 font-bold text-base">
              No students match your filter
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
              Try adjusting your search query, status, or course selection
            </p>
            <button
              onClick={() => {
                setSearch('')
                setStatusFilter('all')
                setCourseFilter('all')
              }}
              className="mt-3 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Reset Filters
            </button>
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {filtered.map((s) => {
            const overdue = isStudentOverdue(s)
            const courseCfg = COURSE_CONFIG[s.course] ?? {
              label: s.course,
              icon: GraduationCap,
              badgeColor: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border-blue-200',
            }

            const initials = s.full_name
              .split(' ')
              .map((w) => w[0])
              .join('')
              .toUpperCase()
              .slice(0, 2)

            return (
              <Link
                key={s.id}
                to={`/school/${s.course}/students/${s.id}`}
                className={`card flex items-center justify-between gap-3.5 p-4 sm:p-5 border-2 transition-all rounded-2xl group relative overflow-hidden shadow-xs hover:shadow-lg ${
                  overdue
                    ? 'border-rose-300 dark:border-rose-900/60 bg-gradient-to-br from-white to-rose-50/20 dark:from-gray-800 dark:to-rose-950/15 hover:border-rose-500'
                    : 'border-gray-200/90 dark:border-gray-800 hover:border-blue-500 dark:hover:border-blue-400 bg-white dark:bg-gray-800'
                }`}
              >
                {/* Left accent stripe */}
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                    overdue
                      ? 'bg-rose-500'
                      : s.is_active
                      ? 'bg-blue-500'
                      : 'bg-gray-300 dark:bg-gray-700'
                  }`}
                />

                {/* Main Content */}
                <div className="flex items-center gap-3.5 min-w-0 pl-1">
                  {/* Avatar */}
                  <div
                    className={`w-13 h-13 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center font-black text-lg sm:text-xl shrink-0 shadow-sm border-2 ${
                      overdue
                        ? 'bg-gradient-to-br from-amber-500 to-rose-600 text-white border-rose-200 dark:border-rose-700'
                        : s.is_active
                        ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white border-blue-200 dark:border-blue-700'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-400 border-gray-200 dark:border-gray-600'
                    }`}
                  >
                    {initials}
                  </div>

                  {/* Details */}
                  <div className="min-w-0 space-y-1">
                    <p className="font-black text-gray-950 dark:text-white truncate text-base sm:text-lg group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {s.full_name}
                    </p>

                    {/* Course Badge */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${courseCfg.badgeColor}`}
                      >
                        <courseCfg.icon size={12} className="shrink-0" />
                        <span>{courseCfg.label}</span>
                      </span>
                    </div>

                    {/* Fee & Phone Details */}
                    <div className="flex items-center gap-2.5 text-xs text-gray-600 dark:text-gray-300 font-semibold pt-0.5 flex-wrap">
                      <span className="flex items-center gap-1 text-gray-800 dark:text-gray-200 font-bold">
                        <Banknote size={13} className="text-teal-600 dark:text-teal-400 shrink-0" />
                        <span>ETB {s.monthly_fee.toLocaleString()} / mo</span>
                      </span>
                      {s.duration_months && (
                        <span className="text-gray-500 dark:text-gray-400">
                          · {s.duration_months} mo
                        </span>
                      )}
                      {s.phone && (
                        <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400 font-medium">
                          <Phone size={11} className="text-gray-400" />
                          <span>{s.phone}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Status badge & Chevron */}
                <div className="flex items-center gap-2 shrink-0">
                  {overdue ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-200 dark:border-rose-800 shadow-xs">
                      <AlertTriangle size={12} className="text-rose-600" />
                      <span>{t('overdue')}</span>
                    </span>
                  ) : s.is_active ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-50 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>{t('active')}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border border-gray-200 dark:border-gray-700">
                      <span>{t('inactive')}</span>
                    </span>
                  )}
                  <ChevronRight
                    size={20}
                    className="text-gray-300 dark:text-gray-600 group-hover:text-blue-500 group-hover:translate-x-1 transition-all"
                  />
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
