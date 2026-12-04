import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react'
import { useEmployees, useDailyIncome } from '../../hooks/useData'
import { LoadingScreen } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'
import { getLocalYearMonth } from '../../lib/date'
import type { Employee, DailyIncome } from '../../types'

function EmployeeRow({ employee, month }: { employee: Employee; month: { year: number; month: number } }) {
  const { data: income = [] } = useDailyIncome(employee.id)
  const [expanded, setExpanded] = useState(false)

  const filtered = income.filter((i) => {
    const ym = getLocalYearMonth(i.date)
    return ym !== null && ym.year === month.year && ym.month === month.month
  })
  const total = filtered.reduce((s, i) => s + i.amount, 0)

  return (
    <div className="card">
      <button
        className="w-full flex items-center gap-3 p-1 min-h-[44px] text-left"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <div className="w-11 h-11 rounded-full bg-pink-100 dark:bg-pink-900/40 flex items-center justify-center shrink-0">
          <span className="text-pink-600 dark:text-pink-400 font-bold text-lg">{employee.full_name.charAt(0)}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-gray-800 dark:text-gray-100 truncate text-base sm:text-lg">{employee.full_name}</p>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium">{filtered.length} entries</p>
        </div>
        <p className="font-black text-pink-600 dark:text-pink-400 text-lg sm:text-xl shrink-0">ETB {total.toLocaleString()}</p>
        <div className="shrink-0 p-1">
          {expanded ? <ChevronUp size={20} className="text-gray-400 dark:text-gray-500" /> : <ChevronDown size={20} className="text-gray-400 dark:text-gray-500" />}
        </div>
      </button>

      {expanded && filtered.length > 0 && (
        <div className="mt-3 space-y-2 border-t border-gray-100 dark:border-gray-800 pt-3">
          {filtered.map((i: DailyIncome) => (
            <div key={i.id} className="flex items-center justify-between text-sm sm:text-base px-1 py-1.5 gap-2">
              <span className="text-gray-600 dark:text-gray-300 font-medium shrink-0">{i.date}</span>
              {i.notes && <span className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm truncate flex-1 text-center px-1">{i.notes}</span>}
              <span className="font-bold text-gray-800 dark:text-gray-100 shrink-0">ETB {i.amount.toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function IncomeReportPage() {
  const { t } = useTranslation()
  const now = new Date()
  const [month, setMonth] = useState({ year: now.getFullYear(), month: now.getMonth() + 1 })
  const { data: employees = [], isLoading } = useEmployees()

  const prevMonth = () => setMonth((m) =>
    m.month === 1 ? { year: m.year - 1, month: 12 } : { ...m, month: m.month - 1 }
  )
  const nextMonth = () => {
    if (month.year === now.getFullYear() && month.month === now.getMonth() + 1) return
    setMonth((m) =>
      m.month === 12 ? { year: m.year + 1, month: 1 } : { ...m, month: m.month + 1 }
    )
  }

  if (isLoading) return <LoadingScreen />

  const monthLabel = `${month.year}-${String(month.month).padStart(2, '0')}`

  return (
    <div className="max-w-5xl mx-auto space-y-4 pb-16">
      <div className="flex items-center gap-3">
        <BackButton
          ownerTarget="/salon"
          salonEmployeeTarget="/employee-home"
          fallback="/salon"
        />
        <h1 className="page-title truncate">{t('incomeReport')}</h1>
      </div>

      {/* Month navigator */}
      <div className="card flex items-center justify-center gap-4 py-3">
        <button
          onClick={prevMonth}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
          aria-label="Previous month"
        >
          <ChevronLeft size={20} />
        </button>
        <span className="text-base sm:text-lg font-bold text-gray-800 dark:text-gray-100 w-28 text-center">{monthLabel}</span>
        <button
          onClick={nextMonth}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
          aria-label="Next month"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Employee rows */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {employees.map((emp) => (
          <EmployeeRow key={emp.id} employee={emp} month={month} />
        ))}
      </div>

      {/* Grand total footer */}
      <GrandTotal employees={employees} month={month} />
    </div>
  )
}

function GrandTotal({ employees, month }: { employees: Employee[]; month: { year: number; month: number } }) {
  const { t } = useTranslation()
  return (
    <div className="sticky bottom-2 z-10 bg-pink-600 dark:bg-pink-700 text-white rounded-2xl p-4 flex items-center justify-between shadow-xl pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
      <span className="font-bold text-base sm:text-lg truncate mr-2">{t('grandTotal')}</span>
      <GrandTotalValue employees={employees} month={month} />
    </div>
  )
}

function GrandTotalValue({ employees, month }: { employees: Employee[]; month: { year: number; month: number } }) {
  // Each EmployeeRow fetches its own income, we need a separate hook call per employee
  // Use a summary component that queries all
  const totals = employees.map((e) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { data: income = [] } = useDailyIncome(e.id)
    return income
      .filter((i) => {
        const d = new Date(i.date)
        return d.getFullYear() === month.year && d.getMonth() + 1 === month.month
      })
      .reduce((s, i) => s + i.amount, 0)
  })
  const total = totals.reduce((a, b) => a + b, 0)
  return <span className="font-black text-2xl">ETB {total.toLocaleString()}</span>
}
