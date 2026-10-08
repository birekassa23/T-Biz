import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { TrendingUp, ChevronDown, Scissors, Package } from 'lucide-react'
import { useSalonHistory } from '../../hooks/useData'
import { useAuthStore } from '../../stores'
import { LoadingScreen, ErrorMsg, EmptyState } from '../../components/shared/Feedback'

export function SalonHistoryPage() {
  const { t } = useTranslation()
  const { profile } = useAuthStore()

  // Salon employee sees their own; owner sees all
  const employeeId = profile?.role === 'salon_employee'
    ? (profile.employee_id ?? undefined)
    : undefined

  const { data: entries = [], isLoading, error, refetch } = useSalonHistory(employeeId)

  // Month filter
  const months = useMemo(() => {
    const s = new Set(entries.map((e) => e.date.slice(0, 7)))
    return Array.from(s).sort().reverse()
  }, [entries])

  const [selectedMonth, setSelectedMonth] = useState<string>('all')

  const filtered = entries.filter((e) =>
    selectedMonth === 'all' || e.date.startsWith(selectedMonth)
  )

  const totalAmount  = filtered.reduce((s, e) => s + e.amount, 0)
  const entryCount   = filtered.length

  // Group by month
  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>()
    filtered.forEach((e) => {
      const m = e.date.slice(0, 7)
      if (!map.has(m)) map.set(m, [])
      map.get(m)!.push(e)
    })
    return map
  }, [filtered])

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={error.message} onRetry={refetch} />

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center gap-2">
        <Scissors className="text-pink-600" size={22} />
        <h1 className="page-title truncate">{t('salonHistory')}</h1>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-2 gap-3">
        <div className="card border-l-4 border-pink-500 p-3.5 sm:p-4">
          <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('totalIncome')}</p>
          <p className="text-xl sm:text-2xl font-black text-pink-700 dark:text-pink-400">ETB {totalAmount.toLocaleString()}</p>
        </div>
        <div className="card border-l-4 border-gray-300 dark:border-gray-600 p-3.5 sm:p-4">
          <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('entries')}</p>
          <p className="text-xl sm:text-2xl font-black text-gray-800 dark:text-gray-100">{entryCount}</p>
        </div>
      </div>

      {/* Month filter */}
      <div className="relative">
        <select
          className="input text-base pr-8 min-h-[44px] appearance-none"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        >
          <option value="all">{t('allMonths')}</option>
          {months.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      </div>

      {filtered.length === 0
        ? <EmptyState title={t('noIncomeYet')} icon="📋" />
        : (
          <div className="space-y-6">
            {Array.from(grouped.entries()).map(([month, rows]) => {
              const monthTotal = rows.reduce((s, e) => s + e.amount, 0)
              const isCurrentMonth = month === new Date().toISOString().slice(0, 7)
              return (
                <div key={month}>
                  {/* Month header */}
                  <div className="flex items-center justify-between mb-2 px-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-800 dark:text-gray-100 text-base">{month}</span>
                      {isCurrentMonth && (
                        <span className="text-xs sm:text-sm bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 px-2.5 py-0.5 rounded-full font-bold">
                          {t('current')}
                        </span>
                      )}
                    </div>
                    <span className="text-base font-bold text-pink-600 dark:text-pink-400">
                      ETB {monthTotal.toLocaleString()}
                    </span>
                  </div>

                  {/* Entry rows */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {rows.map((entry) => (
                      <div key={entry.id} className="card flex items-start sm:items-center gap-3 p-3 sm:p-4">
                        <div className="w-9 h-9 rounded-full bg-pink-100 dark:bg-pink-900/40 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                          <TrendingUp size={16} className="text-pink-600 dark:text-pink-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          {/* Show employee name for owner view */}
                          {profile?.role === 'owner' && entry.employees && (
                            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400 truncate">
                              👤 {entry.employees.full_name}
                            </p>
                          )}
                          <p className="font-bold text-gray-800 dark:text-gray-100 text-sm sm:text-base">
                            ETB {entry.amount.toLocaleString()}
                          </p>
                          {entry.notes && (
                            <p className="text-xs text-gray-400 truncate">{entry.notes}</p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1 text-right shrink-0">
                          <p className="text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-300">{entry.date}</p>
                          <div className="flex items-center gap-1 text-[11px] text-gray-400">
                            <Package size={11} />
                            <span className="max-w-[110px] sm:max-w-none truncate">{t('materialsUsed')}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )
      }
    </div>
  )
}
