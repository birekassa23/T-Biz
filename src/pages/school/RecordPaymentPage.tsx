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
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-1 hover:bg-gray-100 rounded-lg">
          <ArrowLeft size={20} />
        </button>
        <h1 className="page-title">{t('recordPayment')}</h1>
      </div>

      {student && (
        <div className="card flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center">
            <span className="text-teal-700 font-bold">{student.full_name.charAt(0)}</span>
          </div>
          <div>
            <p className="font-bold">{student.full_name}</p>
            <p className="text-sm text-gray-500 capitalize">{student.course} · ETB {student.monthly_fee}/mo</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div>
          <label className="label">{t('amount')} (ETB) *</label>
          <input
            className="input"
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
            className="input"
            type="date"
            value={paymentDate}
            onChange={(e) => setPaymentDate(e.target.value)}
          />
        </div>

        {/* Month paid for with prev/next */}
        <div>
          <label className="label">{t('monthPaidFor')}</label>
          <div className="flex items-center gap-2">
            <button type="button" onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-lg">
              <ChevronLeft size={18} />
            </button>
            <div className="flex-1 input text-center font-semibold">{monthPaidFor}</div>
            <button type="button" onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-lg">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div>
          <label className="label">{t('notes')}</label>
          <textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        {addPayment.error && (
          <p className="text-red-600 text-sm">{(addPayment.error as Error).message}</p>
        )}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">
            {t('cancel')}
          </button>
          <button type="submit" disabled={addPayment.isPending} className="btn-primary flex-1">
            {addPayment.isPending ? <Spinner className="w-4 h-4" /> : t('save')}
          </button>
        </div>
      </form>
    </div>
  )
}
