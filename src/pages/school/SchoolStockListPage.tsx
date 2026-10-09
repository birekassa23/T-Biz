import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowLeft,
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
  CheckCircle2,
  Boxes,
  Layers,
  ArrowRight,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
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
  const navigate = useNavigate()
  const { profile, setProfile } = useAuthStore()

  // Re-sync latest permissions from DB on mount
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

  const canManage = profile?.role === 'owner' || !!profile?.can_manage_stock || !!profile?.can_manage_school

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
  const outOfStockCount = items.filter((i) => i.quantity === 0).length
  const computerCount = items.filter((i) => i.category === 'computer').length
  const musicCount = items.filter((i) => i.category === 'music').length
  const generalCount = items.filter((i) => i.category === 'general').length

  const getCategoryBadge = (cat: SchoolStockCategory) => {
    switch (cat) {
      case 'computer':
        return {
          label: t('computerSchoolStock'),
          icon: Monitor,
          bg: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border-blue-200 dark:border-blue-800',
        }
      case 'music':
        return {
          label: t('musicSchoolStock'),
          icon: Music,
          bg: 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300 border-purple-200 dark:border-purple-800',
        }
      default:
        return {
          label: t('generalSchoolStock'),
          icon: School,
          bg: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
        }
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-12">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/school')}
            aria-label={t('back')}
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-colors shrink-0"
          >
            <ArrowLeft size={22} />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center border-2 border-blue-200 dark:border-blue-700 shrink-0">
                <Package size={22} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-gray-950 dark:text-white tracking-tight">
                {t('schoolStock')}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
              {t('schoolStockSubtitle')}
            </p>
          </div>
        </div>

        {canManage && (
          <Link
            to="/school/stock/add"
            className="btn-action bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold py-2.5 px-4 rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all self-stretch sm:self-auto shrink-0"
          >
            <Plus size={18} />
            <span>{t('addSchoolStock')}</span>
          </Link>
        )}
      </div>

      {/* ── KPI Overview Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
        {/* Total Items */}
        <button
          onClick={() => {
            setCategoryFilter('all')
            setOnlyLowStock(false)
          }}
          className={`card p-3 sm:p-4 text-left transition-all hover:shadow-md border-2 ${
            categoryFilter === 'all' && !onlyLowStock
              ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/20'
              : 'border-transparent'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {t('total')}
            </span>
            <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center">
              <Boxes size={15} />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-blue-800 dark:text-blue-300 mt-1">
            {totalItemsCount}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium mt-0.5">
            items tracked
          </p>
        </button>

        {/* In Stock Units */}
        <div className="card p-3 sm:p-4 text-left border-2 border-transparent">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              In Stock
            </span>
            <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center">
              <CheckCircle2 size={15} />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400 mt-1">
            {totalUnitsSum}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium mt-0.5">
            total units
          </p>
        </div>

        {/* Low Stock Alert (Interactive Filter) */}
        <button
          onClick={() => setOnlyLowStock(!onlyLowStock)}
          className={`card p-3 sm:p-4 text-left transition-all border-2 ${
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
              className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                lowStockCount > 0
                  ? 'bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
              }`}
            >
              <AlertTriangle size={15} />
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

        {/* Categories Breakdown */}
        <div className="card p-3 sm:p-4 text-left border-2 border-transparent">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Categories
            </span>
            <div className="w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center">
              <Layers size={15} />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-purple-600 dark:text-purple-400 mt-1">
            3
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium mt-0.5 truncate">
            💻 {computerCount} · 🎵 {musicCount} · 🏫 {generalCount}
          </p>
        </div>
      </div>

      {/* ── Filters & Search ── */}
      <div className="space-y-3">
        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {(
            [
              { key: 'all', label: t('allCategories'), icon: Package, count: totalItemsCount },
              { key: 'computer', label: t('computerSchoolStock'), icon: Monitor, count: computerCount },
              { key: 'music', label: t('musicSchoolStock'), icon: Music, count: musicCount },
              { key: 'general', label: t('generalSchoolStock'), icon: School, count: generalCount },
            ] as const
          ).map((cat) => {
            const Icon = cat.icon
            const active = categoryFilter === cat.key
            return (
              <button
                key={cat.key}
                onClick={() => setCategoryFilter(cat.key)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all min-h-[42px] shrink-0 border ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/70 border-gray-200 dark:border-gray-700'
                }`}
              >
                <Icon size={16} />
                <span>{cat.label}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full font-black ${
                    active
                      ? 'bg-blue-700 text-blue-100'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Search Input with Clear Button */}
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
            className="w-full pl-11 pr-10 py-2.5 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-900 min-h-[44px] text-gray-900 dark:text-gray-100 shadow-xs"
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
      </div>

      {/* ── Items Grid ── */}
      {filtered.length === 0 ? (
        <EmptyState
          title={search ? `No items found matching "${search}"` : t('noData')}
          icon="📦"
          subtitle={canManage ? 'Tap "+ Add School Item" to register classroom supplies.' : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4.5">
          {filtered.map((item) => {
            const isLow = item.quantity <= item.low_stock_threshold
            const isOut = item.quantity === 0
            const badge = getCategoryBadge(item.category)
            const BadgeIcon = badge.icon

            // Stock Health Percentage (relative to 2x threshold for a visual scale)
            const maxRef = Math.max(item.low_stock_threshold * 2, 1)
            const healthPct = Math.min(100, Math.max(4, Math.round((item.quantity / maxRef) * 100)))

            return (
              <div
                key={item.id}
                className={`bg-white dark:bg-gray-800 rounded-2xl border transition-all duration-200 hover:shadow-md flex flex-col justify-between p-4 sm:p-5 relative ${
                  isOut
                    ? 'border-red-300 dark:border-red-700/70 bg-gradient-to-b from-red-50/20 to-white dark:from-red-950/20 dark:to-gray-800'
                    : isLow
                    ? 'border-orange-300 dark:border-orange-700/70 bg-gradient-to-b from-orange-50/20 to-white dark:from-orange-950/20 dark:to-gray-800'
                    : 'border-gray-200/90 dark:border-gray-700/80 hover:border-blue-400 dark:hover:border-blue-600'
                }`}
              >
                <div>
                  {/* Top category & status tags */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${badge.bg}`}
                    >
                      <BadgeIcon size={13} />
                      <span className="truncate">{badge.label}</span>
                    </span>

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

                  {/* Name */}
                  <h3 className="font-bold text-gray-900 dark:text-white text-base sm:text-lg leading-snug mt-3 line-clamp-2">
                    {item.displayName}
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

                {/* ── Action Buttons ── */}
                <div className="mt-4 pt-3.5 border-t border-gray-100 dark:border-gray-700/70 space-y-2.5">
                  {/* Primary Operations: Use Supplies & Restock / Add */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenAdjust(item, 'use')}
                      disabled={item.quantity <= 0}
                      className="w-full flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-700/80 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 text-xs font-bold transition-all min-h-[40px] disabled:opacity-40 active:scale-[0.98]"
                      title={t('useItem')}
                    >
                      <MinusCircle size={15} className="text-rose-500 shrink-0" />
                      <span className="truncate">{t('useItem')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenAdjust(item, 'restock')}
                      className="w-full flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/60 text-blue-800 dark:text-blue-200 text-xs font-bold transition-all min-h-[40px] border border-blue-200 dark:border-blue-800/80 active:scale-[0.98]"
                      title={t('restockItem')}
                    >
                      <PlusCircle size={15} className="text-blue-600 dark:text-blue-400 shrink-0" />
                      <span className="truncate">{t('restockItem')}</span>
                    </button>
                  </div>

                  {/* Utilities Row: Activity History & Admin (Edit, Delete) */}
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setHistoryModalItem(item)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700/60 font-semibold transition-colors"
                      title="View Activity History"
                    >
                      <History size={14} className="text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>History</span>
                    </button>

                    {canManage && (
                      <div className="flex items-center gap-1">
                        <Link
                          to={`/school/stock/${item.id}/edit`}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors min-w-[34px] min-h-[34px] flex items-center justify-center"
                          title={t('edit')}
                          aria-label="Edit item"
                        >
                          <Pencil size={15} />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDelete(item.id, item.displayName)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors min-w-[34px] min-h-[34px] flex items-center justify-center"
                          title={t('delete')}
                          aria-label="Delete item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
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
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md p-5 sm:p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3">
              <div>
                <h3 className="font-black text-gray-900 dark:text-white text-lg">
                  {adjustType === 'restock' ? t('restockItem') : t('useItem')}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                  {adjustModalItem.displayName}
                </p>
              </div>
              <button
                onClick={() => setAdjustModalItem(null)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 min-w-[36px] min-h-[36px] flex items-center justify-center transition-colors"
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

            <form onSubmit={handleSaveAdjust} className="space-y-4">
              {/* Current -> Projected Balance Preview */}
              <div className="bg-gray-50 dark:bg-gray-900/60 rounded-2xl p-3.5 border border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium block">
                    {t('currentStock')}
                  </span>
                  <span className="font-bold text-gray-900 dark:text-white text-base">
                    {adjustModalItem.quantity} {adjustModalItem.unit}
                  </span>
                </div>

                <ArrowRight size={18} className="text-gray-400" />

                <div className="text-right">
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium block">
                    Projected
                  </span>
                  <span
                    className={`font-black text-base ${
                      adjustType === 'restock'
                        ? 'text-blue-600 dark:text-blue-400'
                        : adjustModalItem.quantity - adjustAmount < adjustModalItem.low_stock_threshold
                        ? 'text-orange-600 dark:text-orange-400'
                        : 'text-gray-900 dark:text-white'
                    }`}
                  >
                    {adjustType === 'restock'
                      ? adjustModalItem.quantity + adjustAmount
                      : Math.max(0, adjustModalItem.quantity - adjustAmount)}{' '}
                    {adjustModalItem.unit}
                  </span>
                </div>
              </div>

              {/* Amount input & Quick Stepper Pills */}
              <div>
                <label className="label">
                  {adjustType === 'restock' ? 'Quantity to Add' : 'Quantity Used'} ({adjustModalItem.unit}) *
                </label>
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    min={0.1}
                    step={0.1}
                    max={adjustType === 'use' ? adjustModalItem.quantity : undefined}
                    value={adjustAmount}
                    onChange={(e) => setAdjustAmount(parseFloat(e.target.value) || 0)}
                    className="input min-h-[46px] text-lg font-black"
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
                  onClick={() => setAdjustModalItem(null)}
                  className="btn-secondary flex-1 min-h-[46px] rounded-xl font-bold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={adjustStock.isPending || adjustAmount <= 0}
                  className={`flex-1 min-h-[46px] text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs ${
                    adjustType === 'restock'
                      ? 'bg-blue-600 hover:bg-blue-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {adjustStock.isPending ? <Spinner className="w-5 h-5" /> : t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal: Stock Log History ── */}
      {historyModalItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-lg p-5 sm:p-6 space-y-4 max-h-[85vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3 shrink-0">
              <div>
                <h3 className="font-black text-gray-900 dark:text-white text-lg flex items-center gap-2">
                  <History size={20} className="text-blue-600 dark:text-blue-400" />
                  <span>Activity History</span>
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                  {historyModalItem.displayName}
                </p>
              </div>
              <button
                onClick={() => setHistoryModalItem(null)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 min-w-[36px] min-h-[36px] flex items-center justify-center transition-colors"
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
                      className={`font-black text-sm px-2.5 py-1 rounded-lg ${
                        tx.quantity_added > 0
                          ? 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300'
                          : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {tx.quantity_added > 0 ? `+${tx.quantity_added}` : tx.quantity_added}{' '}
                      {historyModalItem.unit}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t border-gray-100 dark:border-gray-700 shrink-0">
              <button
                type="button"
                onClick={() => setHistoryModalItem(null)}
                className="btn-secondary w-full min-h-[44px] rounded-xl font-bold"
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
