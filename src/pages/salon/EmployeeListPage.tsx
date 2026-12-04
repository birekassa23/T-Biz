import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Plus,
  Search,
  Phone,
  Calendar,
  Package,
  GraduationCap,
  Users,
  UserCheck,
  ChevronRight,
  X,
  ShieldCheck,
} from 'lucide-react'
import { useEmployees, useAllSalonProfiles } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg, EmptyState } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'

export function EmployeeListPage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'stock_manager' | 'school_manager'>('all')

  const { data: employees = [], isLoading, error, refetch } = useEmployees()
  const { data: salonProfiles = [] } = useAllSalonProfiles()

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={error.message} onRetry={refetch} />

  const profileMap = new Map(salonProfiles.filter((p) => p.employee_id).map((p) => [p.employee_id, p]))
  const stockManagersCount = employees.filter((e) => profileMap.get(e.id)?.can_manage_stock).length
  const schoolManagersCount = employees.filter((e) => profileMap.get(e.id)?.can_manage_school).length
  const activeCount = employees.filter((e) => e.is_active).length

  // Filter employees
  const filtered = employees.filter((emp) => {
    // Search
    const matchesSearch =
      emp.full_name.toLowerCase().includes(search.toLowerCase()) ||
      (emp.phone && emp.phone.includes(search))

    if (!matchesSearch) return false

    // Status filter
    if (statusFilter === 'active') return emp.is_active
    if (statusFilter === 'stock_manager') return !!profileMap.get(emp.id)?.can_manage_stock
    if (statusFilter === 'school_manager') return !!profileMap.get(emp.id)?.can_manage_school

    return true
  })

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-12">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <BackButton
            ownerTarget="/salon"
            salonEmployeeTarget="/employee-home"
            fallback="/salon"
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-colors shrink-0"
          />
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-pink-100 dark:bg-pink-900/60 text-pink-700 dark:text-pink-300 flex items-center justify-center border-2 border-pink-200 dark:border-pink-700 shrink-0">
                <Users size={22} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-gray-950 dark:text-white tracking-tight">
                {t('employees')}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
              Beauty Salon · {activeCount} active · {stockManagersCount}{' '}
              {stockManagersCount === 1 ? t('stockManager') : t('stockManagers')} · {schoolManagersCount}{' '}
              {schoolManagersCount === 1 ? t('schoolManager') : t('schoolManagers')} · {employees.length} total
            </p>
          </div>
        </div>

        {/* Actions CTA */}
        <div className="flex items-center gap-2 self-stretch sm:self-auto shrink-0">
          <Link
            to="/salon/employees/add"
            className="flex-1 sm:flex-initial btn-action bg-pink-600 hover:bg-pink-700 active:bg-pink-800 dark:bg-pink-600 dark:hover:bg-pink-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all shrink-0 text-xs sm:text-sm"
          >
            <Plus size={18} />
            <span>{t('addEmployee')}</span>
          </Link>
        </div>
      </div>

      {/* ── Summary Stat Pills / Filter Bar ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        {/* All Filter */}
        <button
          onClick={() => setStatusFilter('all')}
          className={`p-3 rounded-2xl border-2 transition-all text-left flex items-center justify-between gap-2 ${
            statusFilter === 'all'
              ? 'border-pink-500 bg-pink-50 dark:bg-pink-950/40 text-pink-900 dark:text-pink-200 shadow-xs'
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
          <Users size={20} className="text-pink-500 shrink-0 opacity-80" />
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

        {/* Stock Managers Filter */}
        <button
          onClick={() => setStatusFilter('stock_manager')}
          className={`p-3 rounded-2xl border-2 transition-all text-left flex items-center justify-between gap-2 ${
            statusFilter === 'stock_manager'
              ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200 shadow-xs'
              : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-300'
          }`}
        >
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 truncate">
              {t('stock')}
            </p>
            <p className="text-lg sm:text-xl font-black leading-tight mt-0.5">
              {stockManagersCount}
            </p>
          </div>
          <ShieldCheck size={20} className="text-purple-500 shrink-0 opacity-80" />
        </button>

        {/* School Managers Filter */}
        <button
          onClick={() => setStatusFilter('school_manager')}
          className={`p-3 rounded-2xl border-2 transition-all text-left flex items-center justify-between gap-2 ${
            statusFilter === 'school_manager'
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 shadow-xs'
              : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-300'
          }`}
        >
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 truncate">
              {t('school')}
            </p>
            <p className="text-lg sm:text-xl font-black leading-tight mt-0.5">
              {schoolManagersCount}
            </p>
          </div>
          <GraduationCap size={20} className="text-blue-500 shrink-0 opacity-80" />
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
          placeholder="Search by name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-11 pr-10 py-2.5 rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-semibold text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500 shadow-xs min-h-[46px]"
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
            title="No salon employees registered"
            icon={<Users size={32} className="text-pink-600 dark:text-pink-400" />}
            subtitle='Tap "+ Add Employee" to register the first salon team member.'
          />
        ) : (
          <div className="text-center py-12 card border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-3 text-gray-400">
              <Search size={24} />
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
              className="mt-3 text-sm font-bold text-pink-600 dark:text-pink-400 hover:underline"
            >
              Reset Filters
            </button>
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {filtered.map((emp) => {
            const profile = profileMap.get(emp.id)
            const hasStockAccess = !!profile?.can_manage_stock
            const hasSchoolAccess = !!profile?.can_manage_school
            const initials = emp.full_name
              .split(' ')
              .map((w) => w[0])
              .join('')
              .toUpperCase()
              .slice(0, 2)

            return (
              <Link
                key={emp.id}
                to={`/salon/employees/${emp.id}`}
                className="card flex items-center justify-between gap-3.5 p-4 sm:p-5 border-2 border-gray-200/90 dark:border-gray-800 hover:border-pink-500 dark:hover:border-pink-400 hover:shadow-lg transition-all rounded-2xl group bg-white dark:bg-gray-800/90 relative overflow-hidden"
              >
                {/* Left accent stripe */}
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                    emp.is_active ? 'bg-pink-500' : 'bg-gray-300 dark:bg-gray-700'
                  }`}
                />

                {/* Main Content */}
                <div className="flex items-center gap-3.5 min-w-0 pl-1">
                  {/* Avatar */}
                  <div
                    className={`w-13 h-13 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center font-black text-lg sm:text-xl shrink-0 shadow-sm border-2 ${
                      emp.is_active
                        ? 'bg-gradient-to-br from-pink-500 to-rose-600 text-white border-pink-200 dark:border-pink-800'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-400 border-gray-200 dark:border-gray-600'
                    }`}
                  >
                    {initials}
                  </div>

                  {/* Details */}
                  <div className="min-w-0 space-y-1">
                    <p className="font-black text-gray-950 dark:text-white truncate text-base sm:text-lg group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">
                      {emp.full_name}
                    </p>

                    {/* Stock & School Access Pills */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {hasStockAccess && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                          <Package size={12} />
                          <span>{t('hasStockAccess')}</span>
                        </span>
                      )}
                      {hasSchoolAccess && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                          <GraduationCap size={12} />
                          <span>{t('hasSchoolAccess')}</span>
                        </span>
                      )}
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
                            <span>Since {formatDate(emp.hire_date)}</span>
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
                    <span>{emp.is_active ? t('active') : t('inactive')}</span>
                  </span>
                  <ChevronRight
                    size={20}
                    className="text-gray-300 dark:text-gray-600 group-hover:text-pink-500 group-hover:translate-x-1 transition-all"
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
