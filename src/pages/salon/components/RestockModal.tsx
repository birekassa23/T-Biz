import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { X, ArrowRight } from 'lucide-react'
import { Spinner } from '../../../components/shared/Feedback'
import type { StockItem } from '../../../types'

export interface RestockModalProps {
  item: StockItem | null
  isPending: boolean
  onClose: () => void
  onSave: (quantityToAdd: number, notes?: string) => Promise<void>
}

export function RestockModal({ item, isPending, onClose, onSave }: RestockModalProps) {
  const { t } = useTranslation()
  const [amount, setAmount] = useState<number>(1)
  const [notes, setNotes] = useState('')

  if (!item) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (amount <= 0) return
    await onSave(amount, notes.trim() || undefined)
  }

  const projectedBalance = item.quantity + amount

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md p-5 sm:p-6 space-y-4 animate-in zoom-in-95 duration-150 border border-gray-100 dark:border-gray-700">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3">
          <div>
            <h3 className="font-black text-gray-900 dark:text-white text-lg">
              {t('restockItem')}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
              {item.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 min-w-[36px] min-h-[36px] flex items-center justify-center transition-colors"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Projected Balance Preview */}
          <div className="bg-gray-50 dark:bg-gray-900/60 rounded-2xl p-3.5 border border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium block">
                {t('currentStock')}
              </span>
              <span className="font-bold text-gray-900 dark:text-white text-base">
                {item.quantity} {item.unit}
              </span>
            </div>

            <ArrowRight size={18} className="text-gray-400" />

            <div className="text-right">
              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium block">
                Projected
              </span>
              <span className="font-black text-base text-pink-600 dark:text-pink-400 font-mono tabular-nums">
                {projectedBalance} {item.unit}
              </span>
            </div>
          </div>

          {/* Quantity to Add & Presets */}
          <div>
            <label className="label">
              Quantity to Add ({item.unit}) *
            </label>
            <input
              type="number"
              min={0.1}
              step={0.1}
              value={amount}
              onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
              className="input min-h-[46px] text-lg font-black font-mono tabular-nums"
              required
              autoFocus
            />

            {/* Quick Add Presets */}
            <div className="flex items-center gap-1.5 mt-2">
              <span className="text-xs text-gray-400 font-medium mr-1">Quick:</span>
              {[1, 5, 10, 20].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(val)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                    amount === val
                      ? 'bg-pink-600 text-white border-pink-600'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-200'
                  }`}
                >
                  +{val}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="label">
              {t('notes')}{' '}
              <span className="text-xs text-gray-500 dark:text-gray-400 font-normal">
                ({t('optional')})
              </span>
            </label>
            <input
              type="text"
              placeholder="e.g. Purchased new batch from supplier"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="input min-h-[44px]"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="btn-secondary flex-1 min-h-[46px] rounded-xl font-bold"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={isPending || amount <= 0}
              className="btn-primary flex-1 min-h-[46px] rounded-xl font-bold bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white"
            >
              {isPending ? <Spinner className="w-5 h-5" /> : t('save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
