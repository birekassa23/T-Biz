import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Plus,
  Search,
  Phone,
  Calendar,
  ChevronRight,
  Users,
  UserCheck,
  UserX,
  X,
  School,
  Monitor,
  Piano,
  Guitar,
  GraduationCap,
  type LucideIcon,
} from 'lucide-react'
import { KirarIcon } from '../../components/icons/CourseIcons'
import { useSchoolEmployees } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg, EmptyState } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'

type FilterStatus = 'all' | 'active' | 'inactive'

export function SchoolEmployeesPage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all')

  const { data: employees = [], isLoading, error, refetch } = useSchoolEmployees()

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={(error as Error).message} onRetry={refetch} />

  const activeCount = employees.filter((e) => e.is_active).length
  const inactiveCount = employees.length - activeCount

  const filtered = employees.filter((e) => {
    const matchesSearch =
      e.full_name.toLowerCase().includes(search.toLowerCase()) ||
      (e.phone && e.phone.includes(search)) ||
      (e.subject && e.subject.toLowerCase().includes(search.toLowerCase()))

    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'active'
        ? e.is_active
        : !e.is_active

    return matchesSearch && matchesStatus
  })

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  }

  const getSubjectBadge = (subject: string | null): { label: string; icon: LucideIcon | typeof KirarIcon; color: string } => {
    if (!subject) {
      return {
        label: 'School Staff',
        icon: School,
        color: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border-blue-200 dark:border-blue-800',
      }
    }
    const s = subject.toLowerCase()
    if (s.includes('computer')) {
      return {
        label: subject,
        icon: Monitor,
        color: 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300 border-sky-200 dark:border-sky-800',
      }
    }
    if (s.includes('keyboard')) {
      return {
        label: subject,
        icon: Piano,
        color: 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300 border-purple-200 dark:border-purple-800',
      }
    }
    if (s.includes('guitar')) {
      return {
        label: subject,
        icon: Guitar,
        color: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      }
    }
    if (s.includes('kirar')) {
      return {
        label: subject,
        icon: KirarIcon,
        color: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border-rose-200 dark:border-rose-800',
      }
    }
    return {
      label: subject,
      icon: GraduationCap,
      color: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    }
  }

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
                <Users size={22} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-gray-950 dark:text-white tracking-tight">
                {t('employeeManagement')}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
              {t('yabokSchool')} · {activeCount} {t('active')} · {employees.length} total
            </p>
          </div>
        </div>

        {/* Add Employee CTA */}
        <Link
          to="/school/employees/add"
          className="btn-action bg-blue-600 hover:bg-blue-700 active:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-md flex items-center justify-center gap-2 transition-all self-stretch sm:self-auto shrink-0"
        >
          <Plus size={18} />
          <span>{t('addEmployee')}</span>
        </Link>
      </div>

      {/* ── Summary Stat Pills / Filter Bar ── */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {/* All Filter */}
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
              {t('total')}
            </p>
            <p className="text-lg sm:text-xl font-black leading-tight mt-0.5">
              {employees.length}
            </p>
          </div>
          <Users size={20} className="text-blue-500 shrink-0 opacity-80" />
        </button>

        {/* Active Filter */}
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
              {t('active')}
            </p>
            <p className="text-lg sm:text-xl font-black leading-tight mt-0.5">
              {activeCount}
            </p>
          </div>
          <UserCheck size={20} className="text-emerald-500 shrink-0 opacity-80" />
        </button>

        {/* Inactive Filter */}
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
              {t('inactive')}
            </p>
            <p className="text-lg sm:text-xl font-black leading-tight mt-0.5">
              {inactiveCount}
            </p>
          </div>
          <UserX size={20} className="text-gray-400 shrink-0 opacity-80" />
        </button>
      </div>

      {/* ── Search Bar ── */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none"
        />
        <input
          type="text"
          aria-label={t('search')}
          placeholder="Search by name, phone, or subject..."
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

      {/* ── Employee Cards Grid ── */}
      {filtered.length === 0 ? (
        employees.length === 0 ? (
          <EmptyState
            title="No school employees registered"
            icon={<School size={32} className="text-blue-500" />}
            subtitle='Tap "+ Add Employee" to add the first school staff member.'
          />
        ) : (
          <div className="text-center py-12 card border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-3 text-gray-400">
              <Search size={22} />
            </div>
            <p className="text-gray-800 dark:text-gray-200 font-bold text-base">
              No employees match your search
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
              Try adjusting your search terms or filter
            </p>
            <button
              onClick={() => {
                setSearch('')
                setStatusFilter('all')
              }}
              className="mt-3 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Reset Filters
            </button>
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {filtered.map((emp) => {
            const badge = getSubjectBadge(emp.subject)
            const initials = emp.full_name
              .split(' ')
              .map((w) => w[0])
              .join('')
              .toUpperCase()
              .slice(0, 2)

            return (
              <Link
                key={emp.id}
                to={`/school/employees/${emp.id}`}
                className="card flex items-center justify-between gap-3.5 p-4 sm:p-5 border-2 border-gray-200/90 dark:border-gray-800 hover:border-blue-500 dark:hover:border-blue-400 hover:shadow-lg transition-all rounded-2xl group bg-white dark:bg-gray-800/90 relative overflow-hidden"
              >
                {/* Left accent stripe */}
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                    emp.is_active ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-700'
                  }`}
                />

                {/* Main Content */}
                <div className="flex items-center gap-3.5 min-w-0 pl-1">
                  {/* Avatar */}
                  <div
                    className={`w-13 h-13 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center font-black text-lg sm:text-xl shrink-0 shadow-sm border-2 ${
                      emp.is_active
                        ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-blue-200 dark:border-blue-700'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-400 border-gray-200 dark:border-gray-600'
                    }`}
                  >
                    {initials}
                  </div>

                  {/* Details */}
                  <div className="min-w-0 space-y-1">
                    <p className="font-black text-gray-950 dark:text-white truncate text-base sm:text-lg group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {emp.full_name}
                    </p>

                    {/* Subject Pill */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${badge.color}`}
                      >
                        <badge.icon size={12} className="shrink-0" />
                        <span>{badge.label}</span>
                      </span>
                    </div>

                    {/* Phone or Joined info */}
                    <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 font-medium pt-0.5">
                      {emp.phone ? (
                        <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300 font-semibold truncate">
                          <Phone size={12} className="text-gray-400" />
                          <span>{emp.phone}</span>
                        </span>
                      ) : (
                        emp.hire_date && (
                          <span className="flex items-center gap-1">
                            <Calendar size={12} className="text-gray-400" />
                            <span>Joined {formatDate(emp.hire_date)}</span>
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Status badge & Chevron */}
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black border ${
                      emp.is_active
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        emp.is_active ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'
                      }`}
                    />
                    <span>{emp.is_active ? 'Active' : 'Inactive'}</span>
                  </span>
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
