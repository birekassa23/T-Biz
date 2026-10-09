import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { useStudent, useAddPayment } from '../../hooks/useData'
import { Spinner, LoadingScreen } from '../../components/shared/Feedback'

export function RecordPaymentPage() {
  const { t } = useTranslation()
  const { type: _type, id } = useParams<{ type: string; id: string }>()
  const navigate = useNavigate()
  const { data: student, isLoading } = useStudent(id!)
  const addPayment = useAddPayment()

  const now = new Date()
  const [amount, setAmount] = useState('')
  const [paymentDate, setPaymentDate] = useState(now.toISOString().split('T')[0])
  const [monthYear, setMonthYear] = useState({ year: now.getFullYear(), month: now.getMonth() + 1 })
  const [notes, setNotes] = useState('')

  const monthPaidFor = `${monthYear.year}-${String(monthYear.month).padStart(2, '0')}`

  const prevMonth = () => setMonthYear((m) => {
    if (m.month === 1) return { year: m.year - 1, month: 12 }
    return { ...m, month: m.month - 1 }
  })
  const nextMonth = () => setMonthYear((m) => {
    if (m.month === 12) return { year: m.year + 1, month: 1 }
    return { ...m, month: m.month + 1 }
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await addPayment.mutateAsync({
      student_id: id!,
      amount: Number(amount),
      payment_date: paymentDate,
      month_paid_for: monthPaidFor,
      notes: notes || null,
    })
    navigate(-1)
  }

  if (isLoading) return <LoadingScreen />

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Back"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg -ml-1 text-gray-700 dark:text-gray-200"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="page-title text-lg sm:text-xl">{t('recordPayment')}</h1>
      </div>

      {student && (
        <div className="card flex items-center gap-3.5 p-4 sm:p-5">
          <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center shrink-0">
            <span className="text-blue-700 dark:text-blue-400 font-bold text-lg">{student.full_name.charAt(0)}</span>
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="font-bold text-gray-800 dark:text-gray-100 text-base sm:text-lg truncate">{student.full_name}</p>
            <p className="text-sm text-gray-600 dark:text-gray-300 capitalize truncate font-medium">
              {student.course} · ETB {student.monthly_fee.toLocaleString()}/mo
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-4 p-4 sm:p-6">
        <div>
          <label className="label">{t('amount')} (ETB) *</label>
          <input
            className="input min-h-[44px]"
            type="number"
            min={0}
            placeholder={student?.monthly_fee?.toString()}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="label">{t('paymentDate')}</label>
          <input
            className="input min-h-[44px]"
            type="date"
            value={paymentDate}
            onChange={(e) => setPaymentDate(e.target.value)}
          />
        </div>

        {/* Month paid for with prev/next */}
        <div>
          <label className="label">{t('monthPaidFor')}</label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-600 dark:text-gray-300 transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="flex-1 input min-h-[44px] flex items-center justify-center text-center font-semibold">
              {monthPaidFor}
            </div>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-600 dark:text-gray-300 transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div>
          <label className="label">{t('notes')}</label>
          <textarea
            className="input"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes..."
          />
        </div>

        {addPayment.error && (
          <p className="text-red-600 dark:text-red-400 text-sm font-medium">{(addPayment.error as Error).message}</p>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary flex-1 min-h-[44px]"
          >
            {t('cancel')}
          </button>
          <button
            type="submit"
            disabled={addPayment.isPending}
            className="btn-primary bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white flex-1 min-h-[44px]"
          >
            {addPayment.isPending ? <Spinner className="w-4 h-4" /> : t('save')}
          </button>
        </div>
      </form>
    </div>
  )
}
