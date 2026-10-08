import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { useSchoolEmployees } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg, EmptyState } from '../../components/shared/Feedback'

export function SchoolEmployeesPage() {
  const [search, setSearch] = useState('')
  const { data: employees = [], isLoading, error, refetch } = useSchoolEmployees()

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={(error as Error).message} onRetry={refetch} />

  const filtered = employees.filter((e) =>
    e.full_name.toLowerCase().includes(search.toLowerCase()) ||
    (e.phone && e.phone.includes(search))
  )

  return (
    <div className="max-w-5xl mx-auto space-y-4 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="page-title truncate">🏫 School Employees</h1>
        <Link
          to="/school/employees/add"
          className="flex items-center gap-1.5 bg-teal-700 text-white hover:bg-teal-800 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors shrink-0 min-h-[44px]"
        >
          <Plus size={16} />
          <span>Employee</span>
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white dark:bg-gray-900 min-h-[44px]"
        />
      </div>

      {/* Count */}
      {filtered.length > 0 && (
        <p className="text-xs text-gray-500">
          {filtered.length} employee{filtered.length !== 1 ? 's' : ''}
        </p>
      )}

      {/* List */}
      {filtered.length === 0 ? (
        employees.length === 0 ? (
          <EmptyState
            title="No school employees yet"
            icon="🏫"
            subtitle='Tap "+ Employee" to add the first one'
          />
        ) : (
          <p className="text-center text-gray-400 py-8 text-sm">No results for "{search}"</p>
        )
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {filtered.map((emp) => (
            <Link
              key={emp.id}
              to={`/school/employees/${emp.id}`}
              className="card flex items-center gap-3 sm:gap-4 p-3 sm:p-4 hover:shadow-md transition-shadow"
            >
              <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                emp.is_active ? 'bg-teal-100 dark:bg-teal-950/40' : 'bg-gray-100 dark:bg-gray-800'
              }`}>
                <span className={`font-bold text-lg ${emp.is_active ? 'text-teal-700 dark:text-teal-400' : 'text-gray-400'}`}>
                  {emp.full_name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0 space-y-0.5">
                <p className="font-bold text-gray-800 dark:text-gray-100 truncate text-base sm:text-lg">{emp.full_name}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 truncate">{emp.subject ?? 'School Employee'}</p>
              </div>
              <span className={`shrink-0 text-xs sm:text-sm ${emp.is_active ? 'badge-active' : 'badge-inactive'}`}>
                {emp.is_active ? 'Active' : 'Inactive'}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
