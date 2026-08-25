import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react'
import { useEmployees, useDailyIncome } from '../../hooks/useData'
import { LoadingScreen } from '../../components/shared/Feedback'
import type { Employee, DailyIncome } from '../../types'

function EmployeeRow({ employee, month }: { employee: Employee; month: { year: number; month: number } }) {
  const { data: income = [] } = useDailyIncome(employee.id)
  const [expanded, setExpanded] = useState(false)

  const filtered = income.filter((i) => {
    const d = new Date(i.date)
    return d.getFullYear() === month.year && d.getMonth() + 1 === month.month
  })
  const total = filtered.reduce((s, i) => s + i.amount, 0)

  return (
    <div className="card">
      <button
        className="w-full flex items-center gap-3"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center shrink-0">
          <span className="text-pink-600 font-bold">{employee.full_name.charAt(0)}</span>
        </div>
        <div className="flex-1 text-left">
          <p className="font-semibold text-gray-800">{employee.full_name}</p>
          <p className="text-xs text-gray-400">{filtered.length} entries</p>
        </div>
        <p className="font-bold text-teal-700 text-lg">ETB {total.toLocaleString()}</p>
        {expanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
      </button>

      {expanded && filtered.length > 0 && (
        <div className="mt-3 space-y-1.5 border-t pt-3">
          {filtered.map((i: DailyIncome) => (
            <div key={i.id} className="flex items-center justify-between text-sm px-2">
              <span className="text-gray-500">{i.date}</span>
              <span className="font-semibold">ETB {i.amount.toLocaleString()}</span>
              {i.notes && <span className="text-gray-400 text-xs truncate max-w-[100px]">{i.notes}</span>}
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
    <div className="space-y-4">
      <h1 className="page-title">{t('incomeReport')}</h1>

      {/* Month navigator */}
      <div className="card flex items-center justify-center gap-4">
        <button onClick={prevMonth} className="p-1.5 hover:bg-gray-100 rounded-lg">
          <ChevronLeft size={20} />
        </button>
        <span className="text-lg font-bold text-gray-800 w-28 text-center">{monthLabel}</span>
        <button onClick={nextMonth} className="p-1.5 hover:bg-gray-100 rounded-lg">
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Employee rows */}
      <div className="space-y-3">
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
  // We'll compute this at the row level — approximate here with a static display
  return (
    <div className="sticky bottom-0 bg-teal-700 text-white rounded-xl p-4 flex items-center justify-between shadow-lg">
      <span className="font-bold text-lg">{t('grandTotal')}</span>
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
