import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Plus,
  Trash2,
  AlertTriangle,
  Pencil,
  Search,
  Monitor,
  Piano,
  Guitar,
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
  Sparkles,
  Mouse,
  Cable,
  FileText,
  PenLine,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import {
  useSchoolStock,
  useDeleteSchoolStock,
  useAdjustSchoolStock,
} from '../../hooks/useData'
import { useAuthStore } from '../../stores'
import { LoadingScreen, ErrorMsg } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'
import { ConfirmDialog } from '../../components/shared/ConfirmDialog'
import { AdjustStockModal } from './components/AdjustStockModal'
import { StockHistoryModal } from './components/StockHistoryModal'
import type { SchoolStockCategory, SchoolStockItem } from '../../types'

export function SchoolStockListPage() {
  const { t } = useTranslation()
  const { profile, setProfile } = useAuthStore()

  // Re-sync latest permissions from DB on mount
  useEffect(() => {
    if (profile?.id && profile.role === 'salon_employee') {
      supabase
        .from('profiles')
        .select('can_manage_stock, can_manage_school')
        .eq('id', profile.id)
        .maybeSingle()
        .then(
          ({ data }) => {
            if (data) {
              setProfile({
                ...profile,
                can_manage_stock: data.can_manage_stock,
                can_manage_school: data.can_manage_school,
              })
            }
          },
          () => {}
        )
    }
  }, [profile?.id])

  const canManage =
    profile?.role === 'owner' ||
    profile?.role === 'school_employee' ||
    !!profile?.can_manage_stock ||
    !!profile?.can_manage_school

  const [categoryFilter, setCategoryFilter] = useState<SchoolStockCategory | 'all'>('all')
  const [onlyLowStock, setOnlyLowStock] = useState(false)
  const [search, setSearch] = useState('')

  // Quick Adjustment Modal State
  const [adjustModalItem, setAdjustModalItem] = useState<SchoolStockItem | null>(null)
  const [adjustType, setAdjustType] = useState<'use' | 'restock'>('use')

  // History Log Modal State
  const [historyModalItem, setHistoryModalItem] = useState<SchoolStockItem | null>(null)

  const { data: items = [], isLoading, error, refetch } = useSchoolStock()
  const deleteStock = useDeleteSchoolStock()
  const adjustStock = useAdjustSchoolStock()

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)
  const [actionError, setActionError] = useState('')

  const handleDelete = async (id: string, name: string) => {
    setDeleteTarget({ id, name })
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setActionError('')
    try {
      await deleteStock.mutateAsync(deleteTarget.id)
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : t('errorOccurred'))
    } finally {
      setDeleteTarget(null)
    }
  }

  const handleOpenAdjust = (item: SchoolStockItem, type: 'use' | 'restock') => {
    setAdjustModalItem(item)
    setAdjustType(type)
  }

  const handleSaveAdjust = async (changeAmount: number, reason: string) => {
    if (!adjustModalItem) return
    setActionError('')
    try {
      await adjustStock.mutateAsync({
        itemId: adjustModalItem.id,
        changeAmount,
        reason,
      })
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : t('errorOccurred'))
    } finally {
      setAdjustModalItem(null)
    }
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
  const activeCategoriesCount = [computerCount, musicCount, generalCount].filter((c) => c > 0).length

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
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-5 pb-12">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3 min-w-0">
          <BackButton
            ownerTarget="/school"
            schoolEmployeeTarget="/employee-home"
            fallback="/school"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center border-2 border-blue-200 dark:border-blue-700 shrink-0 shadow-2xs">
                <Package size={22} />
              </div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-gray-950 dark:text-white tracking-tight truncate">
                {t('schoolStock')}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-semibold mt-0.5 truncate">
              {t('schoolStockSubtitle')}
            </p>
          </div>
        </div>

        {canManage && (
          <Link
            to="/school/stock/add"
            className="btn-action bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold py-2.5 px-4 rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all self-stretch sm:self-auto shrink-0 min-h-[44px]"
          >
            <Plus size={18} />
            <span>{t('addSchoolStock')}</span>
          </Link>
        )}
      </div>

      {/* ── Action Error Banner ── */}
      {actionError && (
        <div role="alert" aria-live="assertive" className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl px-4 py-3 flex items-center justify-between gap-2 text-xs sm:text-sm text-red-700 dark:text-red-300 font-semibold">
          <span>{actionError}</span>
          <button type="button" onClick={() => setActionError('')} aria-label="Dismiss error" className="p-1 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40">
            <X size={16} />
          </button>
        </div>
      )}

      {/* ── KPI Overview Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
        {/* Total Items */}
        <button
          onClick={() => {
            setCategoryFilter('all')
            setOnlyLowStock(false)
          }}
          className={`card p-3 sm:p-4 text-left transition-all hover:shadow-md border-2 ${
            categoryFilter === 'all' && !onlyLowStock && totalItemsCount > 0
              ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/20'
              : 'border-transparent hover:border-gray-200 dark:hover:border-gray-700'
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
            <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
              <CheckCircle2 size={15} />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {totalUnitsSum}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium mt-0.5">
            total units
          </p>
        </div>

        {/* Low Stock Alert (Interactive Filter) */}
        <button
          onClick={() => totalItemsCount > 0 && setOnlyLowStock(!onlyLowStock)}
          disabled={totalItemsCount === 0}
          className={`card p-3 sm:p-4 text-left transition-all border-2 disabled:opacity-80 ${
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
          <p className="text-[11px] font-semibold mt-0.5 text-orange-700 dark:text-orange-400 flex items-center gap-1 truncate">
            {onlyLowStock ? (
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 size={12} className="stroke-[2.5]" />
                Showing low only
              </span>
            ) : outOfStockCount > 0 ? (
              `${outOfStockCount} out of stock`
            ) : lowStockCount > 0 ? (
              'Tap to filter'
            ) : (
              'All sufficient'
            )}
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
            {totalItemsCount === 0 ? 0 : activeCategoriesCount}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium mt-0.5 truncate">
            {totalItemsCount === 0 ? (
              'Computer · Music · General'
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <Monitor size={11} className="text-blue-500 inline" /> {computerCount}
                <span>·</span>
                <Piano size={11} className="text-purple-500 inline" /> {musicCount}
                <span>·</span>
                <School size={11} className="text-teal-500 inline" /> {generalCount}
              </span>
            )}
          </p>
        </div>
      </div>

      {/* ── Filters & Search ── */}
      <div className="space-y-3">
        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5 px-0.5 no-scrollbar scroll-smooth">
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
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all min-h-[42px] shrink-0 border shadow-2xs active:scale-[0.98] ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/70 border-gray-200 dark:border-gray-700'
                }`}
              >
                <Icon size={16} />
                <span>{cat.label}</span>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-black ${
                    active
                      ? 'bg-blue-700/80 text-white'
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
            aria-label={t('search')}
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

      {/* ── Items Grid or Refined Empty State ── */}
      {filtered.length === 0 ? (
        <div className="card p-6 sm:p-10 text-center border border-gray-200/90 dark:border-gray-800 bg-gradient-to-b from-white via-white to-gray-50/50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-950/40 rounded-3xl shadow-xs">
          {search ? (
            <div className="max-w-md mx-auto space-y-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 flex items-center justify-center mx-auto shadow-inner">
                <Search size={28} />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100">
                  No supplies matching &ldquo;{search}&rdquo;
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Check your spelling or reset filters to see all supplies.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSearch('')}
                className="btn-secondary px-5 py-2 text-xs sm:text-sm font-semibold rounded-xl inline-flex items-center gap-1.5"
              >
                <X size={15} /> Clear Search
              </button>
            </div>
          ) : categoryFilter !== 'all' && totalItemsCount > 0 ? (
            <div className="max-w-md mx-auto space-y-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto border border-blue-200 dark:border-blue-800">
                {categoryFilter === 'computer' ? (
                  <Monitor size={28} />
                ) : categoryFilter === 'music' ? (
                  <Music size={28} />
                ) : (
                  <School size={28} />
                )}
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100">
                  No {categoryFilter === 'computer' ? 'Computer Lab' : categoryFilter === 'music' ? 'Music School' : 'General'} supplies yet
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                  There are no tracked supplies in this category right now.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {canManage && (
                  <Link
                    to={`/school/stock/add?category=${categoryFilter}`}
                    className="btn-primary bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 text-xs sm:text-sm rounded-xl inline-flex items-center gap-1.5 shadow-sm"
                  >
                    <Plus size={16} /> Add to this category
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className="btn-secondary px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl"
                >
                  View All Categories
                </button>
              </div>
            </div>
          ) : (
            /* Main 0 items inventory empty state */
            <div className="max-w-xl mx-auto space-y-4 sm:space-y-5">
              <div className="relative inline-block">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-blue-100/90 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 flex items-center justify-center mx-auto border-2 border-blue-200/90 dark:border-blue-800 shadow-sm">
                  <Boxes size={34} />
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-xl bg-amber-400 text-amber-950 flex items-center justify-center shadow-xs border-2 border-white dark:border-gray-900 font-black text-xs">
                  0
                </div>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                  No School Supplies Tracked Yet
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto leading-relaxed">
                  Keep classroom materials organized. Track computer lab cables, instruments, adapters, certificates, printing paper, and stationery in one place.
                </p>
              </div>

              {canManage && (
                <div className="pt-1">
                  <Link
                    to="/school/stock/add"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-extrabold text-sm sm:text-base shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
                  >
                    <Plus size={19} />
                    <span>Add First School Item</span>
                  </Link>
                </div>
              )}

              {/* Starter Quick Suggestions */}
              {canManage && (
                <div className="mt-5 pt-5 border-t border-gray-100 dark:border-gray-800 text-left">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3 text-center flex items-center justify-center gap-1.5">
                    <Sparkles size={14} className="text-amber-500 shrink-0" />
                    <span>Popular School Supplies to Quick-Add</span>
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                    {[
                      { name: 'USB Optical Mouse', cat: 'computer' as const, icon: Mouse, desc: 'Computer Lab' },
                      { name: 'HDMI Display Cable', cat: 'computer' as const, icon: Cable, desc: 'PC / Monitor' },
                      { name: 'Guitar Strings (Set)', cat: 'music' as const, icon: Guitar, desc: 'Music School' },
                      { name: 'Keyboard 12V Adapter', cat: 'music' as const, icon: Piano, desc: 'Music School' },
                      { name: 'A4 Printing Paper', cat: 'general' as const, icon: FileText, desc: 'Office & Exams' },
                      { name: 'Whiteboard Markers', cat: 'general' as const, icon: PenLine, desc: 'Classroom' },
                    ].map((item) => {
                      const ItemIcon = item.icon
                      return (
                        <Link
                          key={item.name}
                          to={`/school/stock/add?name=${encodeURIComponent(item.name)}&category=${item.cat}`}
                          className="group flex items-center justify-between p-2.5 rounded-xl bg-gray-50/80 hover:bg-blue-50/90 dark:bg-gray-800/80 dark:hover:bg-blue-950/40 border border-gray-200/80 dark:border-gray-700/80 hover:border-blue-300 dark:hover:border-blue-700 transition-all text-left"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                              <ItemIcon size={14} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-gray-800 dark:text-gray-200 group-hover:text-blue-700 dark:group-hover:text-blue-300 truncate">
                                {item.name}
                              </p>
                              <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium truncate">
                                {item.desc}
                              </p>
                            </div>
                          </div>
                          <Plus size={14} className="text-gray-400 group-hover:text-blue-600 shrink-0 ml-1.5 transition-transform group-hover:scale-125" />
                        </Link>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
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
      <AdjustStockModal
        item={adjustModalItem}
        initialType={adjustType}
        isPending={adjustStock.isPending}
        onClose={() => setAdjustModalItem(null)}
        onSave={handleSaveAdjust}
      />

      {/* ── Modal: Stock Log History ── */}
      <StockHistoryModal
        item={historyModalItem}
        onClose={() => setHistoryModalItem(null)}
      />


      {/* ── Confirm Delete Dialog ── */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title={t('confirmDelete', 'Delete Stock Item')}
        message={`${t('confirmDelete', 'Are you sure you want to delete')} "${deleteTarget?.name}"?`}
        confirmLabel={t('delete', 'Delete')}
        cancelLabel={t('cancel', 'Cancel')}
        isLoading={deleteStock.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
