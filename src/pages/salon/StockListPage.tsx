import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Plus, Trash2, AlertTriangle, Pencil } from 'lucide-react'
import { useStock, useDeleteStock } from '../../hooks/useData'
import { useAuthStore } from '../../stores'
import { LoadingScreen, ErrorMsg, EmptyState } from '../../components/shared/Feedback'

export function StockListPage() {
  const { t } = useTranslation()
  const { profile } = useAuthStore()
  // Stock add / edit / delete: owner only
  const canManage = profile?.role === 'owner'
  const { data: items = [], isLoading, error, refetch } = useStock()
  const deleteStock = useDeleteStock()

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`${t('confirmDelete')} "${name}"?`)) return
    await deleteStock.mutateAsync(id)
  }

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={error.message} onRetry={refetch} />

  return (
    <div className="max-w-5xl mx-auto space-y-4 pb-8">
      <div className="flex items-center justify-between gap-2">
        <h1 className="page-title truncate">{t('stock')}</h1>
        {canManage && (
          <Link
            to="/salon/stock/add"
            className="flex items-center gap-1.5 bg-purple-600 text-white hover:bg-purple-700 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors min-h-[44px] shrink-0"
          >
            <Plus size={16} />
            <span>{t('addStock')}</span>
          </Link>
        )}
      </div>

      {items.length === 0
        ? <EmptyState title={t('noData')} icon="📦" />
        : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {items.map((item) => {
              const isLow = item.quantity <= item.low_stock_threshold
              return (
                <div
                  key={item.id}
                  className={`card flex items-center gap-3 p-3 sm:p-4 ${isLow ? 'border-l-4 border-orange-400' : ''}`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    isLow ? 'bg-orange-100 dark:bg-orange-950/40' : 'bg-purple-100 dark:bg-purple-950/40'
                  }`}>
                    {isLow
                      ? <AlertTriangle size={18} className="text-orange-500" />
                      : <span className="text-purple-600 dark:text-purple-400 font-bold text-base">
                          {item.name.charAt(0).toUpperCase()}
                        </span>
                    }
                  </div>
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <p className="font-bold text-gray-800 dark:text-gray-100 truncate text-base sm:text-lg">{item.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 truncate font-medium">
                      {item.quantity} {item.unit}
                      <span className="text-gray-400 dark:text-gray-600"> · </span>
                      Min: {item.low_stock_threshold} {item.unit}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {isLow && <span className="badge-low-stock shrink-0 text-xs sm:text-sm">{t('lowStock')}</span>}
                    {canManage && (
                      <>
                        <Link
                          to={`/salon/stock/${item.id}/edit`}
                          className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                          aria-label="Edit stock item"
                        >
                          <Pencil size={16} />
                        </Link>
                        <button
                          onClick={() => handleDelete(item.id, item.name)}
                          className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                          aria-label="Delete stock item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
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
