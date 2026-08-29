import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Banknote, ChevronDown, BookOpen, Music } from 'lucide-react'
import { useSchoolHistory } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg, EmptyState } from '../../components/shared/Feedback'

const COURSE_ICON: Record<string, string> = {
  computer: '🖥️',
  keyboard: '🎹',
  guitar:   '🎸',
  kirar:    '🪕',
}

export function SchoolHistoryPage() {
  const { t } = useTranslation()
  const { data: payments = [], isLoading, error, refetch } = useSchoolHistory()

  // Month filter — list of unique YYYY-MM
  const months = useMemo(() => {
    const s = new Set(payments.map((p) => p.payment_date.slice(0, 7)))
    return Array.from(s).sort().reverse()
  }, [payments])

  const [selectedMonth, setSelectedMonth] = useState<string>('all')
  const [courseFilter, setCourseFilter] = useState<string>('all')

  const filtered = payments.filter((p) => {
    const monthMatch = selectedMonth === 'all' || p.payment_date.startsWith(selectedMonth)
    const courseMatch = courseFilter === 'all' || p.students?.course === courseFilter
    return monthMatch && courseMatch
  })

  const totalAmount = filtered.reduce((s, p) => s + p.amount, 0)

  // Group by month for display
  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>()
    filtered.forEach((p) => {
      const m = p.payment_date.slice(0, 7)
      if (!map.has(m)) map.set(m, [])
      map.get(m)!.push(p)
    })
    return map
  }, [filtered])

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={error.message} onRetry={refetch} />

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-2">
        <BookOpen className="text-blue-600" size={22} />
        <h1 className="page-title">{t('schoolHistory')}</h1>
      </div>

      {/* Summary card */}
      <div className="card border-l-4 border-blue-500 flex items-center gap-4">
        <div className="bg-blue-100 p-2.5 rounded-xl">
          <Banknote className="text-blue-600" size={20} />
        </div>
        <div>
          <p className="text-xl font-black text-blue-700">ETB {totalAmount.toLocaleString()}</p>
          <p className="text-sm text-gray-500">{filtered.length} {t('payments')}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {/* Month */}
        <div className="relative flex-1">
          <select
            className="input text-sm pr-8 appearance-none"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            <option value="all">{t('allMonths')}</option>
            {months.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>

        {/* Course */}
        <div className="relative flex-1">
          <select
            className="input text-sm pr-8 appearance-none"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
          >
            <option value="all">{t('allCourses')}</option>
            <option value="computer">🖥️ {t('computer')}</option>
            <option value="keyboard">🎹 {t('keyboard')}</option>
            <option value="guitar">🎸 {t('guitar')}</option>
            <option value="kirar">🪕 {t('kirar')}</option>
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {filtered.length === 0
        ? <EmptyState title={t('noPayments')} icon="💸" />
        : (
          <div className="space-y-5">
            {Array.from(grouped.entries()).map(([month, entries]) => {
              const monthTotal = entries.reduce((s, p) => s + p.amount, 0)
              return (
                <div key={month}>
                  {/* Month header */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Music size={14} className="text-gray-400" />
                      <span className="font-bold text-gray-700 text-sm">{month}</span>
                    </div>
                    <span className="text-sm font-semibold text-blue-600">
                      ETB {monthTotal.toLocaleString()}
                    </span>
                  </div>

                  {/* Payment rows */}
                  <div className="space-y-2">
                    {entries.map((p) => (
                      <div key={p.id} className="card flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center shrink-0 text-base">
                          {COURSE_ICON[p.students?.course ?? 'computer']}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 truncate">
                            {p.students?.full_name ?? '—'}
                          </p>
                          <p className="text-xs text-gray-400">
                            {t('for')} {p.month_paid_for} · {p.payment_date}
                          </p>
                          {p.notes && (
                            <p className="text-xs text-gray-400 truncate">{p.notes}</p>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-bold text-gray-800">ETB {p.amount.toLocaleString()}</p>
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
