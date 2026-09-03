import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Plus, Search, BarChart2, Phone, Calendar } from 'lucide-react'
import { useEmployees } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg, EmptyState } from '../../components/shared/Feedback'

export function EmployeeListPage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const { data: employees = [], isLoading, error, refetch } = useEmployees()

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={error.message} onRetry={refetch} />

  const filtered = employees.filter((e) =>
    e.full_name.toLowerCase().includes(search.toLowerCase()) ||
    (e.phone && e.phone.includes(search))
  )

  const activeCount = employees.filter((e) => e.is_active).length

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  }

  return (
    <div className="max-w-lg mx-auto space-y-4">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="page-title">💅 Salon Employees</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {activeCount} active · {employees.length} total
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 mt-1">
          {/* Income Report — secondary action */}
          <Link
            to="/salon/income"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium transition-colors"
          >
            <BarChart2 size={15} />
            Report
          </Link>
          {/* Add Employee — primary action */}
          <Link
            to="/salon/employees/add"
            className="flex items-center gap-1.5 bg-teal-700 text-white hover:bg-teal-800 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={15} />
            Employee
          </Link>
        </div>
      </div>

      {/* ── Search ── */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white dark:bg-gray-900"
        />
      </div>

      {/* ── List ── */}
      {filtered.length === 0 ? (
        employees.length === 0 ? (
          <EmptyState
            title="No employees yet"
            icon="💅"
            subtitle='Tap "+ Employee" to add the first one'
          />
        ) : (
          <p className="text-center text-gray-400 py-8 text-sm">
            No results for "{search}"
          </p>
        )
      ) : (
        <div className="space-y-2">
          {filtered.map((emp) => (
            <Link
              key={emp.id}
              to={`/salon/employees/${emp.id}`}
              className="card flex items-center gap-4 hover:shadow-md transition-shadow"
            >
              {/* Avatar */}
              <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                emp.is_active ? 'bg-pink-100' : 'bg-gray-100'
              }`}>
                <span className={`font-bold text-lg ${
                  emp.is_active ? 'text-pink-600' : 'text-gray-400'
                }`}>
                  {emp.full_name.charAt(0).toUpperCase()}
                </span>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0 space-y-0.5">
                <p className="font-semibold text-gray-800 dark:text-gray-100 truncate">
                  {emp.full_name}
                </p>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  {emp.phone && (
                    <span className="flex items-center gap-1">
                      <Phone size={11} /> {emp.phone}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar size={11} /> Since {formatDate(emp.hire_date)}
                  </span>
                </div>
              </div>

              {/* Badge */}
              <span className={emp.is_active ? 'badge-active' : 'badge-inactive'}>
                {emp.is_active ? t('active') : t('inactive')}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
