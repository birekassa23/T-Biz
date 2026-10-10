import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from 'recharts'
import {
  Scissors,
  Package,
  CalendarDays,
  FileSpreadsheet,
  Coins,
  Boxes,
  AlertTriangle,
  CheckCircle2,
  Minus,
  TrendingUp,
  X,
  User,
  ChevronRight,
  BarChart2,
} from 'lucide-react'
import { useSalonHistory, useStock, useStockUsageByIncome, useStockTransactions, parseStockActionInfo, type IncomeWithEmployee } from '../../hooks/useData'
import { useAuthStore, useThemeStore } from '../../stores'
import { LoadingScreen, ErrorMsg, EmptyState, Spinner } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'

const SHORT_MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function IncomeDetailModal({
  entry,
  onClose,
}: {
  entry: IncomeWithEmployee
  onClose: () => void
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { profile } = useAuthStore()
  const { data: usage = [], isLoading: usageLoading } = useStockUsageByIncome(entry.id)

  const createdDate = entry.created_at
    ? new Date(entry.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 z-10">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-gray-100 dark:border-gray-700 bg-gradient-to-r from-pink-50/60 to-purple-50/40 dark:from-pink-950/30 dark:to-purple-950/20">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-pink-500 text-white flex items-center justify-center shadow-xs">
              <Scissors size={20} />
            </div>
            <div>
              <h3 className="font-black text-gray-950 dark:text-white text-base sm:text-lg">
                Daily Income Detail
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold">
                Recorded Collection & Materials
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label={t('close') ?? 'Close'}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-white dark:hover:bg-gray-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
          {/* Amount Hero Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 text-white shadow-md space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-pink-100">
              <span className="uppercase tracking-wider">Collected Amount</span>
              <span className="bg-white/20 px-2.5 py-0.5 rounded-full backdrop-blur-xs font-mono">
                {entry.date}
              </span>
            </div>
            <p className="text-3xl sm:text-4xl font-black tracking-tight">
              ETB {entry.amount.toLocaleString()}
            </p>
          </div>

          {/* Employee & Date Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Employee Card */}
            <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 flex items-center gap-1">
                <User size={12} />
                <span>Stylist / Staff</span>
              </span>
              <p className="font-black text-gray-900 dark:text-white text-base truncate">
                {entry.employees?.full_name ?? 'Salon Specialist'}
              </p>
              <span className="inline-block text-[11px] font-semibold text-pink-600 dark:text-pink-400">
                Salon Employee
              </span>
            </div>

            {/* Service Date Card */}
            <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 flex items-center gap-1">
                <CalendarDays size={12} />
                <span>Service Date</span>
              </span>
              <p className="font-black text-gray-900 dark:text-white text-base">
                {entry.date}
              </p>
              {createdDate && (
                <span className="inline-block text-[11px] font-medium text-gray-400 truncate">
                  Logged {createdDate}
                </span>
              )}
            </div>
          </div>

          {/* Service Notes / Details */}
          <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800 space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 flex items-center gap-1">
              <FileSpreadsheet size={12} />
              <span>Service Details / Notes</span>
            </span>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
              {entry.notes || 'No specific notes recorded for this collection.'}
            </p>
          </div>

          {/* Materials / Supplies Used */}
          <div className="p-4 rounded-2xl border-2 border-purple-100 dark:border-purple-900/40 bg-purple-50/30 dark:bg-purple-950/20 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package size={17} className="text-purple-600 dark:text-purple-400" />
                <h4 className="font-bold text-gray-900 dark:text-white text-sm">
                  Used Materials & Supplies
                </h4>
              </div>
              <span className="text-xs font-bold text-purple-700 dark:text-purple-300">
                {usage.length} {usage.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            {usageLoading ? (
              <div className="py-4 text-center">
                <Spinner className="w-5 h-5 mx-auto text-purple-600" />
              </div>
            ) : usage.length === 0 ? (
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium py-1">
                No materials/supplies were deducted from stock for this entry.
              </p>
            ) : (
              <div className="space-y-2">
                {usage.map((mat) => (
                  <div
                    key={mat.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-purple-100 dark:border-purple-900/50 shadow-2xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 flex items-center justify-center shrink-0">
                        <Package size={14} />
                      </div>
                      <span className="font-bold text-gray-900 dark:text-white text-xs sm:text-sm truncate">
                        {mat.stock_items?.name ?? 'Stock item'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-black text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800">
                        {mat.quantity_used} {mat.stock_items?.unit ?? 'units'}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hidden sm:inline">
                        Deducted ✓
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 sm:p-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/80 flex items-center justify-between gap-2">
          {profile?.role === 'owner' && entry.employee_id && (
            <button
              onClick={() => {
                onClose()
                navigate(`/salon/employees/${entry.employee_id}`)
              }}
              title={entry.employees?.full_name ? `Profile: ${entry.employees.full_name}` : 'Employee Profile'}
              aria-label="Employee Profile"
              className="w-10 h-10 rounded-xl bg-pink-100 hover:bg-pink-200 active:bg-pink-300 dark:bg-pink-950/60 dark:hover:bg-pink-900/60 text-pink-700 dark:text-pink-300 border border-pink-200 dark:border-pink-800 flex items-center justify-center transition-colors shrink-0 shadow-xs"
            >
              <User size={20} />
            </button>
          )}
          <button
            onClick={onClose}
            className="bg-red-600 hover:bg-red-700 active:bg-red-800 text-white min-h-[42px] py-2 px-6 text-sm font-bold ml-auto rounded-xl shadow-xs transition-colors flex items-center justify-center"
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  )
}

export function SalonHistoryPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { profile } = useAuthStore()
  const { theme } = useThemeStore()
  const isDark = theme === 'dark'

  const chartGridStroke = isDark ? '#374151' : '#E2E8F0'
  const chartAxisTick = { fontSize: 11, fill: isDark ? '#9CA3AF' : '#64748B' }
  const chartTooltipStyle = {
    fontSize: 12,
    borderRadius: 12,
    backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
    borderColor: isDark ? '#374151' : '#E5E7EB',
    color: isDark ? '#F9FAFB' : '#111827',
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
  }
  const chartTooltipItemStyle = { color: isDark ? '#F3F4F6' : '#111827' }

  // Salon employee sees their own; owner sees all
  const employeeId =
    profile?.role === 'salon_employee' ? (profile.employee_id ?? undefined) : undefined

  // ── Queries ───────────────────────────────────────────────
  const { data: entries = [], isLoading: hLoading, error: hError, refetch: hRefetch } = useSalonHistory(employeeId)
  const { data: stockItems = [], isLoading: sLoading, error: sError, refetch: sRefetch } = useStock()
  const { data: allStockTransactions = [] } = useStockTransactions()

  const salonStockTransactions = useMemo(() => {
    return allStockTransactions.filter((st) => {
      const rawItem = Array.isArray(st.stock_items) ? st.stock_items[0] : st.stock_items
      const name = rawItem?.name || st.itemName || ''
      return !name.toLowerCase().includes('[school')
    })
  }, [allStockTransactions])

  // ── State ─────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<'all' | 'income' | 'stock'>('all')
  const [selectedEntry, setSelectedEntry] = useState<IncomeWithEmployee | null>(null)

  const filtered = entries
  const totalAmount = useMemo(() => entries.reduce((s, e) => s + e.amount, 0), [entries])
  const entryCount = entries.length
  const avgAmount = entryCount > 0 ? Math.round(totalAmount / entryCount) : 0

  // Today calculation
  const todayStr = new Date().toISOString().split('T')[0]
  const todayTotal = useMemo(
    () => entries.filter((e) => e.date === todayStr).reduce((s, e) => s + e.amount, 0),
    [entries, todayStr]
  )

  // ── Monthly Revenue Chart Data ────────────────────────────
  const monthlyIncomeData = useMemo(() => {
    const map = new Map<string, number>()
    entries.forEach((e) => {
      const m = e.date.slice(0, 7)
      map.set(m, (map.get(m) ?? 0) + e.amount)
    })
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, total]) => {
        const monthNum = parseInt(month.slice(5, 7)) - 1
        return {
          monthKey: month,
          month: SHORT_MONTH[monthNum] + ' ' + month.slice(2, 4),
          total,
        }
      })
  }, [entries])

  // ── Salon Stock in Graph Data ─────────────────────────────
  const stockGraphData = useMemo(() => {
    return [...stockItems]
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 8)
      .map((item) => ({
        name: item.name.length > 12 ? item.name.slice(0, 11) + '…' : item.name,
        fullName: item.name,
        quantity: item.quantity,
        threshold: item.low_stock_threshold,
        unit: item.unit,
        isLow: item.quantity <= item.low_stock_threshold,
      }))
  }, [stockItems])

  const totalStockUnits = useMemo(() => stockItems.reduce((s, i) => s + i.quantity, 0), [stockItems])
  const lowStockCount = useMemo(
    () => stockItems.filter((i) => i.quantity <= i.low_stock_threshold).length,
    [stockItems]
  )
  const outOfStockCount = useMemo(() => stockItems.filter((i) => i.quantity === 0).length, [stockItems])

  // Group by month for detailed activity
  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>()
    filtered.forEach((e) => {
      const m = e.date.slice(0, 7)
      if (!map.has(m)) map.set(m, [])
      map.get(m)!.push(e)
    })
    return map
  }, [filtered])

  const isLoading = hLoading || sLoading
  if (isLoading) return <LoadingScreen />
  if (hError || sError) {
    const err = (hError || sError) as Error
    return <ErrorMsg message={err.message} onRetry={() => { hRefetch(); sRefetch() }} />
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-12">
      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <BackButton
            ownerTarget="/salon"
            salonEmployeeTarget="/employee-home"
            fallback="/salon"
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-colors shrink-0"
          />
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-pink-100 dark:bg-pink-900/60 text-pink-700 dark:text-pink-300 flex items-center justify-center border-2 border-pink-200 dark:border-pink-700 shrink-0">
              <BarChart2 size={22} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-950 dark:text-white tracking-tight">
              {t('salonHistory')}
            </h1>
          </div>
        </div>
      </div>

      {/* ── Summary Stat Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        {/* Total Income */}
        <div className="card p-3.5 sm:p-4 border-2 border-transparent hover:border-pink-400/50 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {t('totalIncome')}
            </span>
            <div className="w-8 h-8 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 flex items-center justify-center">
              <Coins size={16} />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-pink-700 dark:text-pink-400 mt-1">
            ETB {totalAmount.toLocaleString()}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
            All time recorded
          </p>
        </div>

        {/* Today's Income */}
        <div className="card p-3.5 sm:p-4 border-2 border-transparent hover:border-pink-400/50 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {t('today')}
            </span>
            <div className="w-8 h-8 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 flex items-center justify-center">
              <CalendarDays size={16} />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-pink-800 dark:text-pink-300 mt-1">
            ETB {todayTotal.toLocaleString()}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
            Today's service earnings
          </p>
        </div>

        {/* Entries Count */}
        <div className="card p-3.5 sm:p-4 border-2 border-transparent hover:border-blue-400/50 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {t('entries')}
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center">
              <FileSpreadsheet size={16} />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-blue-700 dark:text-blue-400 mt-1">
            {entryCount}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
            {entryCount > 0 ? `Avg ETB ${avgAmount.toLocaleString()} / session` : 'logged records'}
          </p>
        </div>

        {/* Stock Inventory */}
        <div className="card p-3.5 sm:p-4 border-2 border-transparent hover:border-purple-400/50 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Salon Stock
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center">
              <Boxes size={16} />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-purple-700 dark:text-purple-400 mt-1">
            {totalStockUnits} <span className="text-xs font-bold">units</span>
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
            {stockItems.length} products · {lowStockCount} low stock
          </p>
        </div>
      </div>

      {/* ── Report Section Filter Tabs ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar border-b border-gray-100 dark:border-gray-800">
        {[
          { key: 'all', label: '📊 All Analytics' },
          { key: 'income', label: '💰 Income Graph & History' },
          { key: 'stock', label: '📦 Salon Stock Graph' },
        ].map((tab) => {
          const active = activeTab === tab.key
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border shrink-0 ${
                active
                  ? 'bg-pink-600 text-white border-pink-600 shadow-xs'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border-gray-200 dark:border-gray-700'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* ══════════════════════════════════════════════════════════
          SECTION 1: INCOME REVENUE GRAPH
          ══════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'income') && monthlyIncomeData.length > 0 && (
        <div className="card space-y-4 p-4 sm:p-6 rounded-3xl border border-pink-100 dark:border-pink-900/40 bg-gradient-to-b from-pink-50/20 to-white dark:from-pink-950/10 dark:to-gray-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 flex items-center justify-center">
                  <TrendingUp size={18} />
                </div>
                <h3 className="font-black text-gray-900 dark:text-white text-base sm:text-lg">
                  Monthly Service Income Graph
                </h3>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 border border-pink-200 dark:border-pink-800 self-start sm:self-auto">
              Total Recorded: ETB {totalAmount.toLocaleString()}
            </span>
          </div>

          <div className="w-full h-64 sm:h-72 pt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyIncomeData}
                margin={{ top: 24, right: 10, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridStroke} />
                <XAxis dataKey="month" tick={chartAxisTick} axisLine={false} tickLine={false} />
                <YAxis
                  width={42}
                  tick={chartAxisTick}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
                />
                <Tooltip
                  formatter={(v) => [`ETB ${Number(v).toLocaleString()}`, 'Monthly Income']}
                  contentStyle={chartTooltipStyle}
                  itemStyle={chartTooltipItemStyle}
                />
                <Bar
                  dataKey="total"
                  name="total"
                  fill="#DB2777"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={44}
                >
                  <LabelList
                    dataKey="total"
                    position="top"
                    fill={isDark ? '#F472B6' : '#BE185D'}
                    fontSize={11}
                    fontWeight="900"
                    offset={6}
                    formatter={(val: any) => `ETB ${val}`}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          SECTION 2: SALON STOCK IN GRAPH & INFORMATION
          ══════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'stock') && (
        <div className="card space-y-5 p-4 sm:p-6 rounded-3xl border border-purple-100 dark:border-purple-900/40 bg-gradient-to-b from-purple-50/20 to-white dark:from-purple-950/10 dark:to-gray-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                  <Boxes size={18} />
                </div>
                <h3 className="font-black text-gray-900 dark:text-white text-base sm:text-lg">
                  Salon Stock & Products in Graph
                </h3>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 self-start sm:self-auto">
              {totalStockUnits} Total Inventory Units
            </span>
          </div>

          {/* Stock Levels Bar Graph: Current Quantity vs Threshold */}
          <div className="p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package size={16} className="text-purple-600 dark:text-purple-400" />
                <p className="font-bold text-gray-900 dark:text-white text-sm">
                  Product Quantities vs Min Threshold
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold">
                <span className="flex items-center gap-1.5 text-pink-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-pink-500 inline-block" /> Current Stock
                </span>
                <span className="flex items-center gap-1.5 text-orange-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-400 inline-block" /> Min Required
                </span>
              </div>
            </div>

            <div className="w-full h-60 pt-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stockGraphData}
                  margin={{ top: 22, right: 10, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridStroke} />
                  <XAxis dataKey="name" tick={chartAxisTick} axisLine={false} tickLine={false} />
                  <YAxis width={36} tick={chartAxisTick} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(v, name) => [
                      `${v} units`,
                      name === 'quantity' ? 'Current Stock' : 'Min Required',
                    ]}
                    labelFormatter={(idx, payload) => payload?.[0]?.payload?.fullName || idx}
                    contentStyle={chartTooltipStyle}
                    itemStyle={chartTooltipItemStyle}
                  />
                  <Bar
                    dataKey="quantity"
                    name="quantity"
                    fill="#EC4899"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  >
                    <LabelList
                      dataKey="quantity"
                      position="top"
                      fill={isDark ? '#F472B6' : '#DB2777'}
                      fontSize={11}
                      fontWeight="900"
                      offset={4}
                    />
                  </Bar>
                  <Bar
                    dataKey="threshold"
                    name="threshold"
                    fill="#FB923C"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Stock Status Badges */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="p-3 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-gray-500 uppercase">In Stock</p>
                <p className="text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-400">
                  {stockItems.length - lowStockCount} items
                </p>
              </div>
              <CheckCircle2 size={20} className="text-emerald-500" />
            </div>

            <div className="p-3 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-gray-500 uppercase">Low Stock</p>
                <p className="text-lg sm:text-xl font-black text-orange-600 dark:text-orange-400">
                  {lowStockCount} items
                </p>
              </div>
              <AlertTriangle size={20} className="text-orange-500" />
            </div>

            <div className="p-3 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-gray-500 uppercase">Out of Stock</p>
                <p className="text-lg sm:text-xl font-black text-red-600 dark:text-red-400">
                  {outOfStockCount} items
                </p>
              </div>
              <Minus size={20} className="text-red-500" />
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          SECTION 2b: STOCK MANAGEMENT ACTIVITY LOGS
          ══════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'stock') && (
        <div className="card space-y-4 p-4 sm:p-6 rounded-3xl border border-purple-100 dark:border-purple-900/40 bg-white dark:bg-gray-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                <Package size={18} />
              </div>
              <div>
                <h3 className="font-black text-gray-900 dark:text-white text-base sm:text-lg">
                  Stock Management Activity Logs
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold">
                  Employee restocks, adjustments, and supply additions
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/salon/stock')}
              className="text-xs font-bold text-purple-700 dark:text-purple-300 hover:text-purple-900 dark:hover:text-purple-100 flex items-center gap-1 self-start sm:self-auto cursor-pointer"
            >
              <span>{t('manageStock', 'Manage Stock')}</span>
              <ChevronRight size={14} />
            </button>
          </div>

          {salonStockTransactions.length === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-gray-50 dark:bg-gray-900/40 border border-gray-100 dark:border-gray-800">
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-bold">
                📋 No stock management activities recorded yet
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {salonStockTransactions.slice(0, 30).map((st) => {
                const rawItem = Array.isArray(st.stock_items) ? st.stock_items[0] : st.stock_items
                const itemName = rawItem?.name || st.itemName || 'Stock Item'
                const itemUnit = rawItem?.unit || st.itemUnit || 'pcs'
                const performer = st.performerName || t('staff', 'Staff')
                const actionInfo = parseStockActionInfo(st.notes, st.quantity_added, performer)
                const dateStr = st.created_at ? st.created_at.split('T')[0] : ''
                const timeStr = st.created_at ? new Date(st.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''

                return (
                  <div
                    key={st.id}
                    className="p-3.5 rounded-2xl bg-purple-50/40 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 flex items-start justify-between gap-3 hover:border-purple-300 dark:hover:border-purple-700 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0 mt-0.5">
                        <Package size={17} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-purple-700 dark:text-purple-400 flex items-center gap-1 truncate mb-0.5">
                          <User size={12} />
                          <span className="font-semibold text-gray-500 dark:text-gray-400">{actionInfo.verb}:</span>
                          <span className="font-black text-purple-900 dark:text-purple-200">{actionInfo.performer}</span>
                        </p>
                        <p className="font-black text-gray-900 dark:text-white text-sm sm:text-base truncate">
                          {itemName}
                        </p>
                        {st.notes && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5 font-medium">
                            {st.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex flex-col items-end gap-1">
                      <span
                        className={`text-xs font-black px-2 py-0.5 rounded-lg border whitespace-nowrap ${
                          st.quantity_added >= 0
                            ? 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-700'
                            : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                        }`}
                      >
                        {st.quantity_added >= 0 ? `+${st.quantity_added}` : st.quantity_added} {itemUnit}
                      </span>
                      <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                        {dateStr} {timeStr ? `· ${timeStr}` : ''}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          SECTION 3: DAILY INCOME COLLECTION LOGS BY MONTH
          ══════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'income') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-black text-gray-900 dark:text-white text-base sm:text-lg flex items-center gap-2">
              <CalendarDays size={18} className="text-pink-600 dark:text-pink-400" />
              <span>Daily Income Collection Logs</span>
            </h3>
            <span className="text-xs font-semibold text-gray-400">
              {filtered.length} entries
            </span>
          </div>

          {filtered.length === 0 ? (
            <EmptyState title={t('noIncomeYet')} icon="📋" />
          ) : (
            <div className="space-y-6">
              {Array.from(grouped.entries()).map(([month, rows]) => {
                const monthTotal = rows.reduce((s, e) => s + e.amount, 0)
                const isCurrentMonth = month === new Date().toISOString().slice(0, 7)
                return (
                  <div key={month} className="space-y-3">
                    {/* Month header banner */}
                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-gray-900 dark:text-white text-base sm:text-lg">
                          {month}
                        </span>
                        {isCurrentMonth && (
                          <span className="text-[11px] bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 px-2.5 py-0.5 rounded-full font-bold border border-pink-200 dark:border-pink-800">
                            {t('current')}
                          </span>
                        )}
                      </div>
                      <span className="text-sm sm:text-base font-black text-pink-700 dark:text-pink-400">
                        ETB {monthTotal.toLocaleString()}
                      </span>
                    </div>

                    {/* Entry cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {rows.map((entry) => (
                        <button
                          type="button"
                          key={entry.id}
                          onClick={() => setSelectedEntry(entry)}
                          className="card w-full text-left flex items-start sm:items-center gap-3.5 p-4 rounded-2xl hover:border-pink-500 hover:shadow-md transition-all cursor-pointer group active:scale-[0.99] border-2 border-transparent"
                        >
                          <div className="w-10 h-10 rounded-xl bg-pink-100 dark:bg-pink-950/60 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 text-pink-600 dark:text-pink-400 group-hover:scale-105 transition-transform">
                            <Scissors size={18} />
                          </div>
                          <div className="flex-1 min-w-0">
                            {/* Show Collected by */}
                            {entry.employees && (
                              <p className="text-xs font-bold text-pink-700 dark:text-pink-400 truncate mb-0.5 flex items-center gap-1">
                                <User size={12} className="shrink-0" />
                                <span className="font-semibold text-gray-500 dark:text-gray-400">Collected by:</span>
                                <span className="font-black text-pink-900 dark:text-pink-200">{entry.employees.full_name}</span>
                              </p>
                            )}
                            <p className="font-black text-gray-900 dark:text-white text-base">
                              ETB {entry.amount.toLocaleString()}
                            </p>
                            {entry.notes && (
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5 font-medium">
                                {entry.notes}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-1 text-right shrink-0">
                            <span className="text-xs font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700/60 px-2.5 py-1 rounded-lg">
                              {entry.date}
                            </span>
                            <div className="flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500 font-medium">
                              <Package size={11} />
                              <span className="max-w-[110px] sm:max-w-none truncate">
                                {t('materialsUsed')}
                              </span>
                            </div>
                          </div>
                          <ChevronRight
                            size={18}
                            className="text-gray-300 dark:text-gray-600 group-hover:text-pink-500 group-hover:translate-x-0.5 transition-all shrink-0 self-center hidden sm:block"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Income Entry Detail Modal ── */}
      {selectedEntry && (
        <IncomeDetailModal
          entry={selectedEntry}
          onClose={() => setSelectedEntry(null)}
        />
      )}
    </div>
  )
}
