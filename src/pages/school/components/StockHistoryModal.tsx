import { History, X, TrendingUp, TrendingDown, User } from 'lucide-react'
import { Spinner } from '../../../components/shared/Feedback'
import { useStockTransactions, parseStockActionInfo } from '../../../hooks/useData'
import type { SchoolStockItem } from '../../../types'

export interface StockHistoryModalProps {
  item: SchoolStockItem | null
  onClose: () => void
}

export function StockHistoryModal({ item, onClose }: StockHistoryModalProps) {
  const { data: transactions = [], isLoading: txLoading } = useStockTransactions(item?.id)

  if (!item) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-lg p-5 sm:p-6 space-y-4 max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-150 border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3 shrink-0">
          <div>
            <h3 className="font-black text-gray-900 dark:text-white text-lg flex items-center gap-2">
              <History size={20} className="text-blue-600 dark:text-blue-400" />
              <span>Activity History</span>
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

        <div className="flex-1 overflow-y-auto space-y-2 py-1">
          {txLoading ? (
            <div className="py-8 text-center">
              <Spinner className="w-6 h-6 mx-auto text-blue-600 dark:text-blue-400" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-10 space-y-2">
              <History size={32} className="mx-auto text-gray-300 dark:text-gray-600" />
              <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold">
                No activity recorded for this item yet.
              </p>
            </div>
          ) : (
            transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800 text-sm"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      tx.quantity_added > 0
                        ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                        : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {tx.quantity_added > 0 ? (
                      <TrendingUp size={18} />
                    ) : (
                      <TrendingDown size={18} />
                    )}
                  </div>
                  <div>
                    {(() => {
                      const actionInfo = parseStockActionInfo(
                        tx.notes,
                        tx.quantity_added,
                        tx.performerName || 'Staff'
                      )
                      return (
                        <p className="text-xs font-bold text-blue-700 dark:text-blue-400 flex items-center gap-1 mb-0.5">
                          <User size={11} className="shrink-0" />
                          <span className="font-semibold text-gray-500 dark:text-gray-400">{actionInfo.verb}:</span>
                          <span className="font-black text-gray-900 dark:text-white">{actionInfo.performer}</span>
                        </p>
                      )
                    })()}
                    <p className="font-bold text-gray-900 dark:text-white">
                      {tx.notes || (tx.quantity_added > 0 ? 'Restocked' : 'Used')}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                      {new Date(tx.created_at).toLocaleDateString()} ·{' '}
                      {new Date(tx.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
                <span
                  className={`font-black text-sm px-2.5 py-1 rounded-lg font-mono tabular-nums ${
                    tx.quantity_added > 0
                      ? 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300'
                      : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {tx.quantity_added > 0 ? `+${tx.quantity_added}` : tx.quantity_added}{' '}
                  {item.unit}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="pt-2 border-t border-gray-100 dark:border-gray-700 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary w-full min-h-[44px] rounded-xl font-bold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
