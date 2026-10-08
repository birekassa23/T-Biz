import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Plus,
  Trash2,
  AlertTriangle,
  Pencil,
  Search,
  Monitor,
  Music,
  School,
  Package,
  MinusCircle,
  PlusCircle,
  X,
  History,
} from 'lucide-react'
import {
  useSchoolStock,
  useDeleteSchoolStock,
  useAdjustSchoolStock,
  useStockTransactions,
} from '../../hooks/useData'
import { useAuthStore } from '../../stores'
import { LoadingScreen, ErrorMsg, EmptyState, Spinner } from '../../components/shared/Feedback'
import type { SchoolStockCategory, SchoolStockItem } from '../../types'

export function SchoolStockListPage() {
  const { t } = useTranslation()
  const { profile } = useAuthStore()
  const canManage = profile?.role === 'owner'

  const [categoryFilter, setCategoryFilter] = useState<SchoolStockCategory | 'all'>('all')
  const [onlyLowStock, setOnlyLowStock] = useState(false)
  const [search, setSearch] = useState('')

  // Quick Adjustment Modal State
  const [adjustModalItem, setAdjustModalItem] = useState<SchoolStockItem | null>(null)
  const [adjustType, setAdjustType] = useState<'use' | 'restock'>('use')
  const [adjustAmount, setAdjustAmount] = useState<number>(1)
  const [adjustReason, setAdjustReason] = useState('')

  // History Log Modal State
  const [historyModalItem, setHistoryModalItem] = useState<SchoolStockItem | null>(null)

  const { data: items = [], isLoading, error, refetch } = useSchoolStock()
  const deleteStock = useDeleteSchoolStock()
  const adjustStock = useAdjustSchoolStock()
  const { data: transactions = [], isLoading: txLoading } = useStockTransactions(
    historyModalItem?.id
  )

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`${t('confirmDelete')} "${name}"?`)) return
    await deleteStock.mutateAsync(id)
  }

  const handleOpenAdjust = (item: SchoolStockItem, type: 'use' | 'restock') => {
    setAdjustModalItem(item)
    setAdjustType(type)
    setAdjustAmount(1)
    setAdjustReason('')
  }

  const handleSaveAdjust = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!adjustModalItem || adjustAmount <= 0) return

    const changeAmount = adjustType === 'restock' ? adjustAmount : -adjustAmount
    await adjustStock.mutateAsync({
      itemId: adjustModalItem.id,
      changeAmount,
      reason: adjustReason.trim(),
    })
    setAdjustModalItem(null)
  }

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={(error as Error).message} onRetry={refetch} />

  // Filter items
  const filtered = items.filter((item) => {
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false
    if (onlyLowStock && item.quantity > item.low_stock_threshold) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      return item.displayName.toLowerCase().includes(q)
    }
    return true
  })

  // Metrics
  const totalItemsCount = items.length
  const totalUnitsSum = items.reduce((sum, i) => sum + i.quantity, 0)
  const lowStockCount = items.filter((i) => i.quantity <= i.low_stock_threshold).length
  const computerCount = items.filter((i) => i.category === 'computer').length
  const musicCount = items.filter((i) => i.category === 'music').length
  const generalCount = items.filter((i) => i.category === 'general').length

  const getCategoryBadge = (cat: SchoolStockCategory) => {
    switch (cat) {
      case 'computer':
        return {
          label: t('computerSchoolStock'),
          icon: Monitor,
          bg: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800',
        }
      case 'music':
        return {
          label: t('musicSchoolStock'),
          icon: Music,
          bg: 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800',
        }
      default:
        return {
          label: t('generalSchoolStock'),
          icon: School,
          bg: 'bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200 dark:border-teal-800',
        }
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-12">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎒</span>
            <h1 className="page-title truncate">{t('schoolStock')}</h1>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
            {t('schoolStockSubtitle')}
          </p>
        </div>

        {canManage && (
          <Link
            to="/school/stock/add"
            className="flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors min-h-[44px] shadow-sm shrink-0"
          >
            <Plus size={18} />
            <span>{t('addSchoolStock')}</span>
          </Link>
        )}
      </div>

      {/* ── KPI Overview Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
        <div className="card p-3 sm:p-4 border-l-4 border-teal-500">
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate mb-1">{t('total')}</p>
          <p className="text-xl sm:text-2xl font-black text-teal-700 dark:text-teal-400">{totalItemsCount}</p>
          <p className="text-[11px] text-gray-400 mt-0.5">items tracked</p>
        </div>

        <div className="card p-3 sm:p-4 border-l-4 border-blue-500">
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate mb-1">In Stock</p>
          <p className="text-xl sm:text-2xl font-black text-blue-600 dark:text-blue-400">{totalUnitsSum}</p>
          <p className="text-[11px] text-gray-400 mt-0.5">total units</p>
        </div>

        <div
          onClick={() => setOnlyLowStock(!onlyLowStock)}
          className={`card p-3 sm:p-4 border-l-4 cursor-pointer transition-all ${
            lowStockCount > 0
              ? 'border-orange-500 bg-orange-50/50 dark:bg-orange-950/20'
              : 'border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate mb-1">{t('lowStock')}</p>
            {lowStockCount > 0 && <AlertTriangle size={14} className="text-orange-500 shrink-0" />}
          </div>
          <p
            className={`text-xl sm:text-2xl font-black ${
              lowStockCount > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-gray-700'
            }`}
          >
            {lowStockCount}
          </p>
          <p className="text-[11px] text-orange-600/80 dark:text-orange-400 font-medium mt-0.5">
            {onlyLowStock ? 'Showing low only' : 'Tap to filter'}
          </p>
        </div>

        <div className="card p-3 sm:p-4 border-l-4 border-purple-500">
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate mb-1">Categories</p>
          <p className="text-xl sm:text-2xl font-black text-purple-600 dark:text-purple-400">3</p>
          <p className="text-[11px] text-gray-400 mt-0.5 truncate">
            💻 {computerCount} · 🎵 {musicCount} · 🏫 {generalCount}
          </p>
        </div>
      </div>

      {/* ── Filters & Search ── */}
      <div className="space-y-3">
        {/* Category Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {(
            [
              { key: 'all', label: t('allCategories'), icon: Package },
              { key: 'computer', label: t('computerSchoolStock'), icon: Monitor },
              { key: 'music', label: t('musicSchoolStock'), icon: Music },
              { key: 'general', label: t('generalSchoolStock'), icon: School },
            ] as const
          ).map((cat) => {
            const Icon = cat.icon
            const active = categoryFilter === cat.key
            return (
              <button
                key={cat.key}
                onClick={() => setCategoryFilter(cat.key)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors min-h-[40px] shrink-0 ${
                  active
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
                }`}
              >
                <Icon size={15} />
                <span>{cat.label}</span>
              </button>
            )
          })}
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder={t('search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white dark:bg-gray-900 min-h-[44px]"
          />
        </div>
      </div>

      {/* ── Items Grid ── */}
      {filtered.length === 0 ? (
        <EmptyState
          title={search ? `No items found matching "${search}"` : t('noData')}
          icon="📦"
          subtitle={canManage ? 'Tap "+ Add School Item" to register classroom supplies.' : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filtered.map((item) => {
            const isLow = item.quantity <= item.low_stock_threshold
            const badge = getCategoryBadge(item.category)
            const BadgeIcon = badge.icon

            return (
              <div
                key={item.id}
                className={`card flex flex-col justify-between p-4 transition-shadow hover:shadow-md ${
                  isLow ? 'border-l-4 border-orange-400 dark:border-orange-500' : ''
                }`}
              >
                <div>
                  {/* Top category & status tags */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.bg}`}
                    >
                      <BadgeIcon size={12} />
                      <span className="truncate">{badge.label}</span>
                    </span>

                    {isLow && (
                      <span className="badge-low-stock inline-flex items-center gap-1 text-[11px]">
                        <AlertTriangle size={11} />
                        <span>{t('lowStock')}</span>
                      </span>
                    )}
                  </div>

                  {/* Name */}
                  <h3 className="font-bold text-gray-800 dark:text-gray-100 text-base leading-snug">
                    {item.displayName}
                  </h3>

                  {/* Quantity & Threshold */}
                  <div className="mt-2.5 flex items-baseline gap-2">
                    <span
                      className={`text-2xl font-black ${
                        isLow ? 'text-orange-600 dark:text-orange-400' : 'text-gray-900 dark:text-gray-100'
                      }`}
                    >
                      {item.quantity}
                    </span>
                    <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                      {item.unit}
                    </span>
                    <span className="text-xs text-gray-400 ml-auto">
                      Min: {item.low_stock_threshold} {item.unit}
                    </span>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="border-t border-gray-100 dark:border-gray-850 pt-3 mt-4 flex items-center justify-between gap-2">
                  {/* Quick Usage / Restock buttons */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenAdjust(item, 'use')}
                      disabled={item.quantity <= 0}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-750 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs font-semibold transition-colors min-h-[38px] disabled:opacity-40"
                      title="Record item usage"
                    >
                      <MinusCircle size={14} className="text-red-500" />
                      <span>{t('useItem')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenAdjust(item, 'restock')}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/40 dark:hover:bg-teal-900/40 text-teal-700 dark:text-teal-300 text-xs font-semibold transition-colors min-h-[38px]"
                      title="Restock or add quantity"
                    >
                      <PlusCircle size={14} className="text-teal-600 dark:text-teal-400" />
                      <span>{t('restockItem')}</span>
                    </button>
                  </div>

                  {/* Actions & History */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setHistoryModalItem(item)}
                      className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors"
                      title="View log history"
                      aria-label="View history"
                    >
                      <History size={16} />
                    </button>

                    {canManage && (
                      <>
                        <Link
                          to={`/school/stock/${item.id}/edit`}
                          className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors"
                          title={t('edit')}
                          aria-label="Edit item"
                        >
                          <Pencil size={16} />
                        </Link>

                        <button
                          onClick={() => handleDelete(item.id, item.displayName)}
                          className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                          title={t('delete')}
                          aria-label="Delete item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Modal: Stock Adjustment (Use or Restock) ── */}
      {adjustModalItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3">
              <div>
                <h3 className="font-bold text-gray-800 dark:text-gray-100 text-lg">
                  {adjustType === 'restock' ? t('restockItem') : t('useItem')}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {adjustModalItem.displayName}
                </p>
              </div>
              <button
                onClick={() => setAdjustModalItem(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 min-w-[36px] min-h-[36px] flex items-center justify-center"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveAdjust} className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-900/60 rounded-xl p-3 flex items-center justify-between">
                <span className="text-xs text-gray-500 dark:text-gray-400">{t('currentStock')}</span>
                <span className="font-bold text-gray-800 dark:text-gray-200 text-sm">
                  {adjustModalItem.quantity} {adjustModalItem.unit}
                </span>
              </div>

              <div>
                <label className="label">
                  {adjustType === 'restock' ? 'Quantity to Add' : 'Quantity Used'} ({adjustModalItem.unit}) *
                </label>
                <input
                  type="number"
                  min={0.1}
                  step={0.1}
                  max={adjustType === 'use' ? adjustModalItem.quantity : undefined}
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(parseFloat(e.target.value) || 0)}
                  className="input min-h-[44px] text-base font-semibold"
                  required
                  autoFocus
                />
              </div>

              <div>
                <label className="label">
                  {t('notes')} / Reason <span className="text-xs text-gray-400">({t('optional')})</span>
                </label>
                <input
                  type="text"
                  placeholder={t('reasonPlaceholder')}
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="input min-h-[44px]"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustModalItem(null)}
                  className="btn-secondary flex-1 min-h-[44px]"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={adjustStock.isPending || adjustAmount <= 0}
                  className={`flex-1 min-h-[44px] text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors ${
                    adjustType === 'restock'
                      ? 'bg-teal-700 hover:bg-teal-800'
                      : 'bg-orange-600 hover:bg-orange-700'
                  }`}
                >
                  {adjustStock.isPending ? <Spinner className="w-4 h-4" /> : t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal: Stock Log History ── */}
      {historyModalItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg p-5 sm:p-6 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3 shrink-0">
              <div>
                <h3 className="font-bold text-gray-800 dark:text-gray-100 text-lg flex items-center gap-2">
                  <History size={18} className="text-teal-600" />
                  <span>Activity History</span>
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {historyModalItem.displayName}
                </p>
              </div>
              <button
                onClick={() => setHistoryModalItem(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 min-w-[36px] min-h-[36px] flex items-center justify-center"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 py-1">
              {txLoading ? (
                <div className="py-8 text-center"><Spinner className="w-6 h-6 mx-auto text-teal-600" /></div>
              ) : transactions.length === 0 ? (
                <p className="text-center text-gray-400 py-8 text-sm">No activity recorded for this item yet.</p>
              ) : (
                transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-gray-800 dark:text-gray-200">
                        {tx.notes || (tx.quantity_added > 0 ? 'Restocked' : 'Used')}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(tx.created_at).toLocaleDateString()} {new Date(tx.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <span
                      className={`font-black text-sm ${
                        tx.quantity_added > 0
                          ? 'text-teal-600 dark:text-teal-400'
                          : 'text-orange-600 dark:text-orange-400'
                      }`}
                    >
                      {tx.quantity_added > 0 ? `+${tx.quantity_added}` : tx.quantity_added} {historyModalItem.unit}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t border-gray-100 dark:border-gray-700 shrink-0">
              <button
                type="button"
                onClick={() => setHistoryModalItem(null)}
                className="btn-secondary w-full min-h-[44px]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
