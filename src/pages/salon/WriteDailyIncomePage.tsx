import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, Trash2, PenLine, Package } from 'lucide-react'
import { useAuthStore } from '../../stores'
import { useDailyIncome, useStock, useRecordIncomeWithMaterials } from '../../hooks/useData'
import type { UsedMaterialInput } from '../../hooks/useData'
import { Spinner, LoadingScreen, EmptyState } from '../../components/shared/Feedback'

export function WriteDailyIncomePage() {
  const { t } = useTranslation()
  const { profile } = useAuthStore()
  const employeeId = profile?.employee_id ?? ''

  const { data: income = [], isLoading } = useDailyIncome(employeeId)
  const { data: stockItems = [] } = useStock()
  const recordIncome = useRecordIncomeWithMaterials()

  const now = new Date()
  const [date, setDate] = useState(now.toISOString().split('T')[0])
  const [amount, setAmount] = useState('')
  const [notes, setNotes] = useState('')
  const [materials, setMaterials] = useState<UsedMaterialInput[]>([])
  const [success, setSuccess] = useState(false)

  const monthIncome = income.filter((i) => {
    const d = new Date(i.date)
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  })
  const monthTotal = monthIncome.reduce((s, i) => s + i.amount, 0)

  // Add a blank material row
  const addMaterialRow = () => {
    setMaterials((prev) => [...prev, { stock_item_id: '', quantity_used: 1 }])
  }

  // Update a specific material row
  const updateMaterial = (idx: number, field: keyof UsedMaterialInput, value: string | number) => {
    setMaterials((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m))
    )
  }

  // Remove a material row
  const removeMaterial = (idx: number) => {
    setMaterials((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!employeeId) return alert('No employee linked to this account')

    // Validate materials — must all have a stock item selected
    const validMaterials = materials.filter((m) => m.stock_item_id && m.quantity_used > 0)

    await recordIncome.mutateAsync({
      income: {
        employee_id: employeeId,
        date,
        amount: Number(amount),
        notes: notes || null,
      },
      materials: validMaterials,
    })

    setAmount('')
    setNotes('')
    setMaterials([])
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  if (isLoading) return <LoadingScreen />

  if (!employeeId) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">{t('noEmployeeLinked')}</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-8">
      <h1 className="page-title truncate">{t('writeDailyIncome')}</h1>

      {/* Month total */}
      <div className="card border-l-4 border-pink-500 flex items-center gap-3 p-4">
        <div className="bg-pink-100 dark:bg-pink-900/40 p-2.5 rounded-xl shrink-0">
          <PenLine className="text-pink-600 dark:text-pink-400" size={20} />
        </div>
        <div className="min-w-0">
          <p className="text-xl sm:text-2xl font-black text-pink-700 dark:text-pink-400 truncate">ETB {monthTotal.toLocaleString()}</p>
          <p className="text-xs sm:text-sm text-gray-500 truncate">{t('thisMonth')} {t('total')}</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="card space-y-4 p-4 sm:p-6">

        {/* Date */}
        <div>
          <label className="label">{t('today')}</label>
          <input
            type="date"
            className="input min-h-[44px]"
            value={date}
            max={now.toISOString().split('T')[0]}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        {/* Amount */}
        <div>
          <label className="label">{t('amount')} (ETB) *</label>
          <input
            type="number"
            className="input min-h-[44px]"
            min={0}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            placeholder="e.g. 250"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="label">{t('notes')} <span className="text-gray-500 text-sm font-normal">({t('optional')})</span></label>
          <textarea
            className="input min-h-[44px]"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes..."
          />
        </div>

        {/* ── Used Materials Section ── */}
        <div className="border-t border-gray-100 dark:border-gray-800 pt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Package size={18} className="text-purple-600 dark:text-purple-400 shrink-0" />
              <span className="font-bold text-gray-800 dark:text-gray-100 text-base truncate">{t('usedMaterials')}</span>
            </div>
            <button
              type="button"
              onClick={addMaterialRow}
              className="flex items-center gap-1.5 bg-purple-100 hover:bg-purple-200 dark:bg-purple-900/40 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300 text-sm font-bold px-3.5 py-2 rounded-lg transition-colors min-h-[40px] shrink-0"
            >
              <Plus size={16} />
              <span>{t('addMaterial')}</span>
            </button>
          </div>

          {materials.length === 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-2 font-medium">{t('noMaterialsAdded')}</p>
          )}

          {materials.map((mat, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-purple-50 dark:bg-purple-950/30 rounded-xl p-3 border border-purple-100 dark:border-purple-900/40">
              {/* Stock item selector */}
              <select
                className="input flex-1 text-base py-2.5 min-h-[44px]"
                value={mat.stock_item_id}
                onChange={(e) => updateMaterial(idx, 'stock_item_id', e.target.value)}
                required={true}
              >
                <option value="">{t('selectItem')}</option>
                {stockItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.quantity} {item.unit} left)
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                {/* Quantity */}
                <input
                  type="number"
                  min={0.1}
                  step={0.1}
                  className="input flex-1 sm:w-24 text-base py-2.5 text-center min-h-[44px]"
                  value={mat.quantity_used}
                  onChange={(e) => updateMaterial(idx, 'quantity_used', parseFloat(e.target.value) || 0)}
                  placeholder="Qty"
                />

                {/* Unit label */}
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 w-14 sm:w-12 shrink-0 truncate text-center">
                  {stockItems.find((s) => s.id === mat.stock_item_id)?.unit ?? 'unit'}
                </span>

                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => removeMaterial(idx)}
                  className="p-2 sm:p-1.5 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors shrink-0"
                  aria-label="Remove material"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}

          {materials.length > 0 && (
            <p className="text-xs text-gray-400">
              💡 Stock quantities will be automatically reduced when you save.
            </p>
          )}
        </div>

        {/* Feedback */}
        {success && (
          <div className="bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 rounded-lg px-3 py-2 text-sm">
            ✅ {t('savedSuccess')}
          </div>
        )}
        {recordIncome.error && (
          <p className="text-red-600 text-sm">{(recordIncome.error as Error).message}</p>
        )}

        <button
          type="submit"
          disabled={recordIncome.isPending}
          className="w-full min-h-[48px] bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 transition-colors shadow-sm text-base"
        >
          {recordIncome.isPending ? <Spinner className="w-5 h-5" /> : t('save')}
        </button>
      </form>

      {/* This month's history */}
      <div>
        <h2 className="font-semibold text-gray-700 dark:text-gray-200 mb-2">{t('thisMonth')} {t('dailyIncome')}</h2>
        {monthIncome.length === 0
          ? <EmptyState title={t('noIncomeYet')} icon="📝" />
          : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {monthIncome.map((i) => (
                <div key={i.id} className="card flex items-center justify-between p-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-800 dark:text-gray-100 text-sm truncate">ETB {i.amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-400 truncate">{i.date}{i.notes ? ` · ${i.notes}` : ''}</p>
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
