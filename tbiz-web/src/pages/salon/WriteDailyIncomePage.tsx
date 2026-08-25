import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../stores'
import { useDailyIncome, useAddIncome } from '../../hooks/useData'
import { Spinner, LoadingScreen, EmptyState } from '../../components/shared/Feedback'
import { PenLine } from 'lucide-react'

export function WriteDailyIncomePage() {
  const { t } = useTranslation()
  const { profile } = useAuthStore()
  const employeeId = profile?.employee_id ?? ''

  const { data: income = [], isLoading } = useDailyIncome(employeeId)
  const addIncome = useAddIncome()

  const now = new Date()
  const [date, setDate] = useState(now.toISOString().split('T')[0])
  const [amount, setAmount] = useState('')
  const [notes, setNotes] = useState('')
  const [success, setSuccess] = useState(false)

  const monthIncome = income.filter((i) => {
    const d = new Date(i.date)
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  })
  const monthTotal = monthIncome.reduce((s, i) => s + i.amount, 0)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!employeeId) return alert('No employee linked to this account')
    await addIncome.mutateAsync({
      employee_id: employeeId,
      date,
      amount: Number(amount),
      notes: notes || null,
    })
    setAmount('')
    setNotes('')
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  if (isLoading) return <LoadingScreen />

  if (!employeeId) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">No employee account linked. Contact your manager.</p>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <h1 className="page-title">{t('writeDailyIncome')}</h1>

      {/* Month total */}
      <div className="card border-l-4 border-pink-500 flex items-center gap-3">
        <div className="bg-pink-100 p-2.5 rounded-xl">
          <PenLine className="text-pink-600" size={20} />
        </div>
        <div>
          <p className="text-xl font-black text-pink-700">ETB {monthTotal.toLocaleString()}</p>
          <p className="text-sm text-gray-500">{t('thisMonth')} {t('total')}</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="card space-y-4">
        <div>
          <label className="label">{t('today')}</label>
          <input
            type="date"
            className="input"
            value={date}
            max={now.toISOString().split('T')[0]}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div>
          <label className="label">{t('amount')} (ETB) *</label>
          <input
            type="number"
            className="input"
            min={0}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            placeholder="e.g. 250"
          />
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

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg px-3 py-2 text-sm">
            ✅ {t('savedSuccess')}
          </div>
        )}
        {addIncome.error && (
          <p className="text-red-600 text-sm">{(addIncome.error as Error).message}</p>
        )}

        <button type="submit" disabled={addIncome.isPending}
          className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {addIncome.isPending ? <Spinner className="w-4 h-4" /> : t('save')}
        </button>
      </form>

      {/* This month's entries */}
      <div>
        <h2 className="font-semibold text-gray-700 mb-2">{t('thisMonth')} {t('dailyIncome')}</h2>
        {monthIncome.length === 0
          ? <EmptyState title="No income this month yet" icon="📝" />
          : (
            <div className="space-y-2">
              {monthIncome.map((i) => (
                <div key={i.id} className="card flex items-center justify-between">
                  <div>
                    <p className="font-semibold">ETB {i.amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-400">{i.date}{i.notes ? ` · ${i.notes}` : ''}</p>
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  )
}
