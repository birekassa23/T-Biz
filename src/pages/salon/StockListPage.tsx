import { useState, useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowLeft,
  Plus,
  Trash2,
  AlertTriangle,
  Pencil,
  Search,
  PlusCircle,
  X,
  ShieldCheck,
  CheckCircle2,
  Boxes,
  ArrowRight,
  Package,
} from 'lucide-react'
import { useStock, useDeleteStock, useRestockItem } from '../../hooks/useData'
import { useAuthStore } from '../../stores'
import { supabase } from '../../lib/supabase'
import { LoadingScreen, ErrorMsg, EmptyState, Spinner } from '../../components/shared/Feedback'
import type { StockItem } from '../../types'

export function StockListPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { profile, setProfile } = useAuthStore()

  // Re-sync latest permission from DB on mount
  useEffect(() => {
    if (profile?.id && profile.role === 'salon_employee') {
      supabase
        .from('profiles')
        .select('can_manage_stock, can_manage_school')
        .eq('id', profile.id)
        .maybeSingle()
        .then(({ data }) => {
          if (
            data &&
            (data.can_manage_stock !== profile.can_manage_stock ||
              data.can_manage_school !== profile.can_manage_school)
          ) {
            setProfile({
              ...profile,
              can_manage_stock: data.can_manage_stock,
              can_manage_school: data.can_manage_school,
            })
          }
        })
    }
  }, [profile?.id])

  const isOwner = profile?.role === 'owner'
  const isPermittedEmployee = profile?.role === 'salon_employee' && !!profile?.can_manage_stock
  const canManage = isOwner || isPermittedEmployee

  const [search, setSearch] = useState('')
  const [onlyLowStock, setOnlyLowStock] = useState(false)

  // Restock modal
  const [restockItem, setRestockItem] = useState<StockItem | null>(null)
  const [restockAmount, setRestockAmount] = useState<number>(1)
  const [restockNotes, setRestockNotes] = useState('')

  const { data: items = [], isLoading, error, refetch } = useStock()
  const deleteStock = useDeleteStock()
  const restockMutation = useRestockItem()

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`${t('confirmDelete')} "${name}"?`)) return
    await deleteStock.mutateAsync(id)
  }

  const handleOpenRestock = (item: StockItem) => {
    setRestockItem(item)
    setRestockAmount(1)
    setRestockNotes('')
  }

  const handleSaveRestock = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!restockItem || restockAmount <= 0) return
    await restockMutation.mutateAsync({
      itemId: restockItem.id,
      quantityToAdd: restockAmount,
      notes: restockNotes.trim() || undefined,
    })
    setRestockItem(null)
  }

  const totalUnits = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items])
  const lowStockCount = useMemo(
    () => items.filter((i) => i.quantity <= i.low_stock_threshold).length,
    [items]
  )
  const outOfStockCount = useMemo(() => items.filter((i) => i.quantity === 0).length, [items])

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={error.message} onRetry={refetch} />

  const filtered = items.filter((item) => {
    if (onlyLowStock && item.quantity > item.low_stock_threshold) return false
    if (search.trim()) {
      return item.name.toLowerCase().includes(search.toLowerCase())
    }
    return true
  })

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-12">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/salon')}
            aria-label={t('back')}
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-colors shrink-0"
          >
            <ArrowLeft size={22} />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-pink-100 dark:bg-pink-900/60 text-pink-700 dark:text-pink-300 flex items-center justify-center border-2 border-pink-200 dark:border-pink-700 shrink-0">
                <Package size={22} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-gray-950 dark:text-white tracking-tight">
                {t('stock')}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
              Beauty Salon · {items.length} items tracked · {totalUnits} total units
              {lowStockCount > 0 ? ` · ${lowStockCount} need restock` : ''}
            </p>
          </div>
        </div>

        {canManage && (
          <Link
            to="/salon/stock/add"
            className="btn-action bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white font-bold py-2.5 px-4 rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all self-stretch sm:self-auto shrink-0"
          >
            <Plus size={18} />
            <span>{t('addStock')}</span>
          </Link>
        )}
      </div>

      {/* ── Employee Access Banner ── */}
      {isPermittedEmployee && (
        <div className="bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-2xl px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm text-purple-700 dark:text-purple-300 font-semibold shadow-xs">
          <ShieldCheck size={20} className="text-purple-600 dark:text-purple-400 shrink-0" />
          <span>You have stock management access granted by the salon owner.</span>
        </div>
      )}

      {/* ── KPI Overview Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
        {/* Total Items */}
        <button
          onClick={() => {
            setOnlyLowStock(false)
            setSearch('')
          }}
          className={`card p-3 sm:p-4 text-left transition-all hover:shadow-md border-2 ${
            !onlyLowStock ? 'border-pink-500 bg-pink-50/40 dark:bg-pink-950/20' : 'border-transparent'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {t('total')}
            </span>
            <div className="w-8 h-8 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 flex items-center justify-center">
              <Boxes size={16} />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-pink-800 dark:text-pink-300 mt-1">
            {items.length}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium mt-0.5">
            items tracked
          </p>
        </button>

        {/* In Stock Total Units */}
        <div className="card p-3 sm:p-4 text-left border-2 border-transparent">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              In Stock
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400 mt-1">
            {totalUnits}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium mt-0.5">
            total inventory units
          </p>
        </div>

        {/* Low Stock Filter Button */}
        <button
          onClick={() => setOnlyLowStock(!onlyLowStock)}
          className={`card p-3 sm:p-4 text-left transition-all border-2 col-span-2 sm:col-span-1 ${
            onlyLowStock
              ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/40 shadow-xs'
              : lowStockCount > 0
              ? 'border-orange-300/80 dark:border-orange-700/60 bg-orange-50/30 dark:bg-orange-950/20 hover:border-orange-400'
              : 'border-transparent'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {t('lowStock')}
            </span>
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                lowStockCount > 0
                  ? 'bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
              }`}
            >
              <AlertTriangle size={16} />
            </div>
          </div>
          <p
            className={`text-2xl sm:text-3xl font-black mt-1 ${
              lowStockCount > 0
                ? 'text-orange-600 dark:text-orange-400'
                : 'text-gray-700 dark:text-gray-300'
            }`}
          >
            {lowStockCount}
          </p>
          <p className="text-[11px] font-semibold mt-0.5 text-orange-700 dark:text-orange-400 flex items-center gap-1">
            {onlyLowStock
              ? 'Showing low only ✓'
              : outOfStockCount > 0
              ? `${outOfStockCount} out of stock · Tap to filter`
              : lowStockCount > 0
              ? 'Tap to filter'
              : 'All sufficient'}
          </p>
        </button>
      </div>

      {/* ── Search Bar ── */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />
        <input
          type="text"
          placeholder={t('search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-11 pr-10 py-2.5 border-2 border-gray-200 dark:border-gray-700 rounded-2xl text-sm sm:text-base font-semibold focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500 bg-white dark:bg-gray-800 min-h-[46px] text-gray-900 dark:text-gray-100 shadow-xs"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* ── Stock List Grid ── */}
      {filtered.length === 0 ? (
        <EmptyState
          title={search ? `No items matching "${search}"` : t('noData')}
          icon="📦"
          subtitle={canManage ? 'Tap "+ Add Stock Item" to register products.' : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4.5">
          {filtered.map((item) => {
            const isLow = item.quantity <= item.low_stock_threshold
            const isOut = item.quantity === 0

            // Visual Health bar percentage
            const maxRef = Math.max(item.low_stock_threshold * 2, 1)
            const healthPct = Math.min(100, Math.max(5, Math.round((item.quantity / maxRef) * 100)))

            return (
              <div
                key={item.id}
                className={`bg-white dark:bg-gray-800 rounded-2xl border transition-all duration-200 hover:shadow-md flex flex-col justify-between p-4 sm:p-5 relative ${
                  isOut
                    ? 'border-red-300 dark:border-red-700/70 bg-gradient-to-b from-red-50/20 to-white dark:from-red-950/20 dark:to-gray-800'
                    : isLow
                    ? 'border-orange-300 dark:border-orange-700/70 bg-gradient-to-b from-orange-50/20 to-white dark:from-orange-950/20 dark:to-gray-800'
                    : 'border-gray-200/90 dark:border-gray-700/80 hover:border-pink-400 dark:hover:border-pink-600'
                }`}
              >
                <div>
                  {/* Top status & avatar */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                          isLow
                            ? 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400'
                            : 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-400'
                        }`}
                      >
                        {item.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                        Product
                      </span>
                    </div>

                    {isOut ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-700 dark:bg-red-950/70 dark:text-red-300 border border-red-200 dark:border-red-800">
                        <AlertTriangle size={11} />
                        <span>Out of Stock</span>
                      </span>
                    ) : isLow ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-700 dark:bg-orange-950/70 dark:text-orange-300 border border-orange-200 dark:border-orange-800">
                        <AlertTriangle size={11} />
                        <span>{t('lowStock')}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        <CheckCircle2 size={11} />
                        <span>In Stock</span>
                      </span>
                    )}
                  </div>

                  {/* Item Name */}
                  <h3 className="font-bold text-gray-900 dark:text-white text-base sm:text-lg leading-snug mt-3 line-clamp-2">
                    {item.name}
                  </h3>

                  {/* Quantity & Threshold */}
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={`text-2xl sm:text-3xl font-black tracking-tight ${
                          isOut
                            ? 'text-red-600 dark:text-red-400'
                            : isLow
                            ? 'text-orange-600 dark:text-orange-400'
                            : 'text-gray-900 dark:text-white'
                        }`}
                      >
                        {item.quantity}
                      </span>
                      <span className="text-sm font-bold text-gray-500 dark:text-gray-400">
                        {item.unit}
                      </span>
                    </div>

                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700/60 px-2.5 py-1 rounded-lg">
                      Min: {item.low_stock_threshold} {item.unit}
                    </span>
                  </div>

                  {/* Visual Stock Level Health Bar */}
                  <div className="mt-2.5 w-full bg-gray-100 dark:bg-gray-700/70 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isOut
                          ? 'bg-red-500'
                          : isLow
                          ? 'bg-orange-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${healthPct}%` }}
                    />
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="border-t border-gray-100 dark:border-gray-700/70 pt-3.5 mt-4 flex items-center justify-between gap-2">
                  {canManage ? (
                    <>
                      {/* Restock Button */}
                      <button
                        type="button"
                        onClick={() => handleOpenRestock(item)}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-pink-50 hover:bg-pink-100 dark:bg-pink-950/50 dark:hover:bg-pink-900/60 text-pink-800 dark:text-pink-200 text-xs font-bold transition-all min-h-[40px] border border-pink-200 dark:border-pink-800/80 active:scale-[0.98]"
                        title={t('restockItem')}
                      >
                        <PlusCircle size={15} className="text-pink-600 dark:text-pink-400 shrink-0" />
                        <span>{t('restockItem')}</span>
                      </button>

                      {/* Edit & Delete Action Group */}
                      <div className="flex items-center gap-1 shrink-0">
                        <Link
                          to={`/salon/stock/${item.id}/edit`}
                          className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
                          title={t('edit')}
                          aria-label="Edit stock item"
                        >
                          <Pencil size={15} />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDelete(item.id, item.name)}
                          className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                          title={t('delete')}
                          aria-label="Delete stock item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-gray-400 font-medium py-1">
                      Read-only inventory view
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Restock Modal ── */}
      {restockItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md p-5 sm:p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3">
              <div>
                <h3 className="font-black text-gray-900 dark:text-white text-lg">
                  {t('restockItem')}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                  {restockItem.name}
                </p>
              </div>
              <button
                onClick={() => setRestockItem(null)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 min-w-[36px] min-h-[36px] flex items-center justify-center transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveRestock} className="space-y-4">
              {/* Projected Balance Preview */}
              <div className="bg-gray-50 dark:bg-gray-900/60 rounded-2xl p-3.5 border border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium block">
                    {t('currentStock')}
                  </span>
                  <span className="font-bold text-gray-900 dark:text-white text-base">
                    {restockItem.quantity} {restockItem.unit}
                  </span>
                </div>

                <ArrowRight size={18} className="text-gray-400" />

                <div className="text-right">
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium block">
                    Projected
                  </span>
                  <span className="font-black text-base text-pink-600 dark:text-pink-400">
                    {restockItem.quantity + restockAmount} {restockItem.unit}
                  </span>
                </div>
              </div>

              {/* Quantity to Add & Presets */}
              <div>
                <label className="label">
                  Quantity to Add ({restockItem.unit}) *
                </label>
                <input
                  type="number"
                  min={0.1}
                  step={0.1}
                  value={restockAmount}
                  onChange={(e) => setRestockAmount(parseFloat(e.target.value) || 0)}
                  className="input min-h-[46px] text-lg font-black"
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
                      onClick={() => setRestockAmount(val)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                        restockAmount === val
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
                  value={restockNotes}
                  onChange={(e) => setRestockNotes(e.target.value)}
                  className="input min-h-[44px]"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setRestockItem(null)}
                  className="btn-secondary flex-1 min-h-[46px] rounded-xl font-bold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={restockMutation.isPending || restockAmount <= 0}
                  className="btn-primary flex-1 min-h-[46px] rounded-xl font-bold bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white"
                >
                  {restockMutation.isPending ? <Spinner className="w-5 h-5" /> : t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
