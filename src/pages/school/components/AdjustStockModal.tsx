import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { X, MinusCircle, PlusCircle, ArrowRight } from 'lucide-react'
import { Spinner } from '../../../components/shared/Feedback'
import type { SchoolStockItem } from '../../../types'

export interface AdjustStockModalProps {
  item: SchoolStockItem | null
  initialType?: 'use' | 'restock'
  isPending: boolean
  onClose: () => void
  onSave: (changeAmount: number, reason: string) => Promise<void>
}

export function AdjustStockModal({
  item,
  initialType = 'use',
  isPending,
  onClose,
  onSave,
}: AdjustStockModalProps) {
  const { t } = useTranslation()
  const [adjustType, setAdjustType] = useState<'use' | 'restock'>(initialType)
  const [adjustAmount, setAdjustAmount] = useState<number>(1)
  const [adjustReason, setAdjustReason] = useState('')

  useEffect(() => {
    if (item) {
      setAdjustType(initialType)
      setAdjustAmount(1)
      setAdjustReason('')
    }
  }, [item, initialType])

  if (!item) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (adjustAmount <= 0) return
    const changeAmount = adjustType === 'restock' ? adjustAmount : -adjustAmount
    await onSave(changeAmount, adjustReason.trim())
  }

  const projectedBalance =
    adjustType === 'restock'
      ? item.quantity + adjustAmount
      : Math.max(0, item.quantity - adjustAmount)

  const isLowProjected =
    adjustType === 'use' && projectedBalance < item.low_stock_threshold

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md p-5 sm:p-6 space-y-4 animate-in zoom-in-95 duration-150 border border-gray-100 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3">
          <div>
            <h3 className="font-black text-gray-900 dark:text-white text-lg">
              {adjustType === 'restock' ? t('restockItem') : t('useItem')}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
              {item.displayName}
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

        {/* Type Switcher Tabs (Restock vs Use) */}
        <div className="grid grid-cols-2 gap-2 bg-gray-100 dark:bg-gray-900/60 p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              setAdjustType('use')
              setAdjustAmount(1)
            }}
            className={`py-2 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all ${
              adjustType === 'use'
                ? 'bg-white dark:bg-gray-800 text-rose-600 dark:text-rose-400 shadow-xs'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
            }`}
          >
            <MinusCircle size={15} />
            <span>{t('useItem')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAdjustType('restock')
              setAdjustAmount(1)
            }}
            className={`py-2 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all ${
              adjustType === 'restock'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
            }`}
          >
            <PlusCircle size={15} />
            <span>{t('restockItem')}</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Current -> Projected Balance Preview */}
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
              <span
                className={`font-black text-base font-mono tabular-nums ${
                  adjustType === 'restock'
                    ? 'text-blue-600 dark:text-blue-400'
                    : isLowProjected
                    ? 'text-orange-600 dark:text-orange-400'
                    : 'text-gray-900 dark:text-white'
                }`}
              >
                {projectedBalance} {item.unit}
              </span>
            </div>
          </div>

          {/* Amount input & Quick Stepper Pills */}
          <div>
            <label className="label">
              {adjustType === 'restock' ? 'Quantity to Add' : 'Quantity Used'} ({item.unit}) *
            </label>
            <div className="flex gap-2 items-center">
              <input
                type="number"
                min={0.1}
                step={0.1}
                max={adjustType === 'use' ? item.quantity : undefined}
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(parseFloat(e.target.value) || 0)}
                className="input min-h-[46px] text-lg font-black font-mono tabular-nums"
                required
                autoFocus
              />
            </div>

            {/* Quick Add Presets */}
            <div className="flex items-center gap-1.5 mt-2">
              <span className="text-xs text-gray-400 font-medium mr-1">Quick:</span>
              {[1, 5, 10, 20].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAdjustAmount(val)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                    adjustAmount === val
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-200'
                  }`}
                >
                  +{val}
                </button>
              ))}
            </div>
          </div>

          {/* Reason / Notes */}
          <div>
            <label className="label">
              {t('notes')} / Reason{' '}
              <span className="text-xs text-gray-500 dark:text-gray-400 font-normal">
                ({t('optional')})
              </span>
            </label>
            <input
              type="text"
              placeholder={t('reasonPlaceholder')}
              value={adjustReason}
              onChange={(e) => setAdjustReason(e.target.value)}
              className="input min-h-[44px]"
            />
          </div>

          {/* Action Buttons */}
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
              disabled={isPending || adjustAmount <= 0}
              className={`flex-1 min-h-[46px] text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs ${
                adjustType === 'restock'
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {isPending ? <Spinner className="w-5 h-5" /> : t('save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
