import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Plus, Trash2, AlertTriangle, Pencil } from 'lucide-react'
import { useStock, useDeleteStock } from '../../hooks/useData'
import { useAuthStore } from '../../stores'
import { LoadingScreen, ErrorMsg, EmptyState } from '../../components/shared/Feedback'

export function StockListPage() {
  const { t } = useTranslation()
  const { profile } = useAuthStore()
  // Owner OR salon_employee with can_manage_stock can edit/add/delete
  const canManage = profile?.role === 'owner' || (profile?.role === 'salon_employee' && profile?.can_manage_stock)
  const { data: items = [], isLoading, error, refetch } = useStock()
  const deleteStock = useDeleteStock()

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`${t('confirmDelete')} "${name}"?`)) return
    await deleteStock.mutateAsync(id)
  }

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={error.message} onRetry={refetch} />

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="page-title">{t('stock')}</h1>
        {canManage && (
          <Link
            to="/salon/stock/add"
            className="flex items-center gap-1.5 bg-purple-600 text-white hover:bg-purple-700 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={15} />
            {t('addStock')}
          </Link>
        )}
      </div>

      {items.length === 0
        ? <EmptyState title={t('noData')} icon="📦" />
        : (
          <div className="space-y-2">
            {items.map((item) => {
              const isLow = item.quantity <= item.low_stock_threshold
              return (
                <div
                  key={item.id}
                  className={`card flex items-center gap-3 ${isLow ? 'border-l-4 border-orange-400' : ''}`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    isLow ? 'bg-orange-100' : 'bg-purple-100'
                  }`}>
                    {isLow
                      ? <AlertTriangle size={18} className="text-orange-500" />
                      : <span className="text-purple-600 font-bold text-sm">
                          {item.name.charAt(0).toUpperCase()}
                        </span>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800">{item.name}</p>
                    <p className="text-sm text-gray-500">
                      {item.quantity} {item.unit}
                      <span className="text-gray-300"> · </span>
                      Min: {item.low_stock_threshold} {item.unit}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {isLow && <span className="badge-low-stock">{t('lowStock')}</span>}
                    {canManage && (
                      <>
                        <Link
                          to={`/salon/stock/${item.id}/edit`}
                          className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600"
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          onClick={() => handleDelete(item.id, item.name)}
                          className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500"
                        >
                          <Trash2 size={15} />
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
