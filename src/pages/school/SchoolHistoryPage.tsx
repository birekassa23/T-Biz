import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  LabelList,
} from 'recharts'
import {
  TrendingUp,
  TrendingDown,
  Minus,
  BookOpen,
  Banknote,
  Award,
  Clock,
  Search,
  Filter,
  CheckCircle2,
  Package,
  Boxes,
  AlertTriangle,
  GraduationCap,
  Layers,
  BarChart2,
  User,
  Monitor,
  Piano,
  Guitar,
} from 'lucide-react'
import { KirarIcon } from '../../components/icons/CourseIcons'
import { useSchoolHistory, useStudents, useSchoolStock, getPaymentPerformer } from '../../hooks/useData'
import { useThemeStore } from '../../stores'
import { LoadingScreen, ErrorMsg } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'

const COURSE_COLORS: Record<string, string> = {
  computer: '#3B82F6',
  keyboard: '#8B5CF6',
  guitar: '#F59E0B',
  kirar: '#10B981',
}

function renderCourseIcon(course?: string) {
  if (course === 'computer') return <Monitor size={14} className="text-blue-500 shrink-0" />
  if (course === 'keyboard') return <Piano size={14} className="text-purple-500 shrink-0" />
  if (course === 'guitar') return <Guitar size={14} className="text-amber-500 shrink-0" />
  if (course === 'kirar') return <KirarIcon size={14} className="text-emerald-500 shrink-0" />
  return <GraduationCap size={14} className="text-blue-500 shrink-0" />
}

const SHORT_MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function SchoolHistoryPage() {
  const { t } = useTranslation()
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

  // ── Queries ───────────────────────────────────────────────
  const { data: payments = [], isLoading: pLoading, error: pError, refetch: pRefetch } = useSchoolHistory()
  const {
    data: allStudents = [],
    isLoading: sLoading,
    error: sError,
    refetch: sRefetch,
  } = useStudents(['computer', 'keyboard', 'guitar', 'kirar'])
  const { data: stockItems = [], isLoading: stLoading, error: stError, refetch: stRefetch } = useSchoolStock()

  // ── State ─────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<'all' | 'students' | 'stock' | 'financial'>('all')
  const yearFilter = 'all'
  const [courseFilter, setCourseFilter] = useState<string>('all')
  const [recentSearch, setRecentSearch] = useState<string>('')

  // ── Date calculations ─────────────────────────────────────
  const now = new Date()
  const thisYear = now.getFullYear()
  const thisMonth = `${thisYear}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const prevMonthStr = `${prevMonth.getFullYear()}-${String(prevMonth.getMonth() + 1).padStart(2, '0')}`

  // ── KPI values ────────────────────────────────────────────
  const monthTotal = payments.filter((p) => p.payment_date.startsWith(thisMonth)).reduce((s, p) => s + p.amount, 0)
  const prevMonthTotal = payments
    .filter((p) => p.payment_date.startsWith(prevMonthStr))
    .reduce((s, p) => s + p.amount, 0)
  const yearTotal = payments
    .filter((p) => p.payment_date.startsWith(String(thisYear)))
    .reduce((s, p) => s + p.amount, 0)
  const totalStudents = new Set(payments.map((p) => p.student_id)).size

  const monthTrend: 'up' | 'down' | 'flat' =
    monthTotal > prevMonthTotal ? 'up' : monthTotal < prevMonthTotal ? 'down' : 'flat'

  // ── Filtered payments by Year & Course ────────────────────
  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      if (yearFilter !== 'all' && !p.payment_date.startsWith(yearFilter)) return false
      if (courseFilter !== 'all' && p.students?.course !== courseFilter) return false
      return true
    })
  }, [payments, yearFilter, courseFilter])

  const filteredTotal = useMemo(() => {
    return filteredPayments.reduce((sum, p) => sum + p.amount, 0)
  }, [filteredPayments])

  // ── Monthly Revenue Data ──────────────────────────────────
  const monthlyRevenueData = useMemo(() => {
    const map = new Map<string, number>()
    filteredPayments.forEach((p) => {
      const m = p.payment_date.slice(0, 7)
      map.set(m, (map.get(m) ?? 0) + p.amount)
    })
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, total]) => ({
        month: SHORT_MONTH[parseInt(month.slice(5, 7)) - 1] + ' ' + month.slice(2, 4),
        total,
      }))
  }, [filteredPayments])

  // ── 1. Students in the Month & Indicator Graph Data ──────
  const monthlyStudentData = useMemo(() => {
    const targetYear = yearFilter === 'all' ? String(thisYear) : yearFilter
    const monthKeys: string[] = []

    for (let i = 1; i <= 12; i++) {
      const mStr = `${targetYear}-${String(i).padStart(2, '0')}`
      if (targetYear !== String(thisYear) || i <= now.getMonth() + 1) {
        monthKeys.push(mStr)
      }
    }

    return monthKeys.map((m) => {
      // Unique paying learners in this month
      const payingStudents = new Set(
        payments
          .filter(
            (p) =>
              p.payment_date.startsWith(m) &&
              (courseFilter === 'all' || p.students?.course === courseFilter)
          )
          .map((p) => p.student_id)
      ).size

      // New enrollments in this month
      const newEnrolled = allStudents.filter(
        (s) =>
          s.enrolled_date?.startsWith(m) &&
          (courseFilter === 'all' || s.course === courseFilter)
      ).length

      // Active enrolled learners enrolled up to this month
      const activeLearners = allStudents.filter(
        (s) =>
          s.is_active &&
          (!s.enrolled_date || s.enrolled_date <= `${m}-31`) &&
          (courseFilter === 'all' || s.course === courseFilter)
      ).length

      const monthNum = parseInt(m.slice(5, 7)) - 1
      const monthLabel = SHORT_MONTH[monthNum]

      // Primary indicator: active paying learners in that month (or active learners)
      const count = payingStudents > 0 ? payingStudents : newEnrolled

      return {
        monthKey: m,
        month: monthLabel,
        students: count,
        paying: payingStudents,
        enrolled: newEnrolled,
        activeTotal: activeLearners,
      }
    })
  }, [payments, allStudents, yearFilter, courseFilter, thisYear, now])

  // ── 2. Stock in Graph Data ────────────────────────────────
  const stockCategoryData = useMemo(() => {
    const cats = [
      { key: 'computer', label: 'Computer School', color: '#3B82F6' },
      { key: 'music', label: 'Music School', color: '#8B5CF6' },
      { key: 'general', label: 'General / Office', color: '#0D9488' },
    ]
    return cats.map((c) => {
      const items = stockItems.filter((i) => i.category === c.key)
      const totalUnits = items.reduce((s, i) => s + i.quantity, 0)
      const itemCount = items.length
      const lowStockCount = items.filter((i) => i.quantity <= i.low_stock_threshold).length
      return {
        category: c.label,
        shortLabel: c.label.split(' ')[0],
        units: totalUnits,
        items: itemCount,
        lowStock: lowStockCount,
        color: c.color,
      }
    })
  }, [stockItems])

  const stockTopItemsData = useMemo(() => {
    return [...stockItems]
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 7)
      .map((i) => ({
        name: i.displayName.length > 12 ? i.displayName.slice(0, 11) + '…' : i.displayName,
        fullName: i.displayName,
        quantity: i.quantity,
        threshold: i.low_stock_threshold,
        unit: i.unit,
        isLow: i.quantity <= i.low_stock_threshold,
      }))
  }, [stockItems])

  const totalStockUnits = stockItems.reduce((s, i) => s + i.quantity, 0)
  const lowStockCount = stockItems.filter((i) => i.quantity <= i.low_stock_threshold).length
  const outOfStockCount = stockItems.filter((i) => i.quantity === 0).length

  // ── Course breakdown ──────────────────────────────────────
  const courseData = useMemo(() => {
    const map: Record<string, number> = {}
    filteredPayments.forEach((p) => {
      const c = p.students?.course ?? 'other'
      map[c] = (map[c] ?? 0) + p.amount
    })
    return Object.entries(map).map(([name, value]) => ({ name, value }))
  }, [filteredPayments])

  // ── Daily trend line (last 30 days) ───────────────────────
  const dailyData = useMemo(() => {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - 29)
    const map = new Map<string, number>()
    payments.forEach((p) => {
      if (new Date(p.payment_date) >= cutoff) {
        map.set(p.payment_date, (map.get(p.payment_date) ?? 0) + p.amount)
      }
    })
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, total]) => ({
        day: date.slice(8), // DD
        total,
      }))
  }, [payments])

  // ── Top students leaderboard ──────────────────────────────
  const topStudents = useMemo(() => {
    const map = new Map<string, { id: string; name: string; course: string; total: number; count: number }>()
    filteredPayments.forEach((p) => {
      const id = p.student_id || p.id
      if (!map.has(id)) {
        map.set(id, {
          id,
          name: p.students?.full_name ?? '—',
          course: p.students?.course ?? 'general',
          total: 0,
          count: 0,
        })
      }
      const s = map.get(id)!
      s.total += p.amount
      s.count += 1
    })
    return Array.from(map.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 5)
  }, [filteredPayments])

  // ── Recent search ─────────────────────────────────────────
  const searchedPayments = useMemo(() => {
    if (!recentSearch.trim()) return filteredPayments.slice(0, 10)
    const q = recentSearch.toLowerCase()
    return filteredPayments
      .filter(
        (p) =>
          p.students?.full_name?.toLowerCase().includes(q) ||
          p.month_paid_for?.toLowerCase().includes(q)
      )
      .slice(0, 15)
  }, [filteredPayments, recentSearch])

  const isLoading = pLoading || sLoading || stLoading
  if (isLoading) return <LoadingScreen />
  if (pError || sError || stError) {
    const err = (pError || sError || stError) as Error
    return <ErrorMsg message={err.message} onRetry={() => { pRefetch(); sRefetch(); stRefetch() }} />
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-12">
      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <BackButton
            ownerTarget="/school"
            schoolEmployeeTarget="/employee-home"
            fallback="/school"
          />
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center border-2 border-blue-200 dark:border-blue-700 shrink-0">
              <BarChart2 size={22} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-950 dark:text-white tracking-tight">
              {t('schoolReport')}
            </h1>
          </div>
        </div>
      </div>

      {/* ── KPI Grid ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        {/* Total Students */}
        <div className="card p-3.5 sm:p-4 border-2 border-transparent hover:border-purple-400/50 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {t('totalStudents')}
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center">
              <GraduationCap size={16} />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-purple-700 dark:text-purple-400 mt-1">
            {allStudents.length}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
            {allStudents.filter((s) => s.is_active).length} active learners
          </p>
        </div>

        {/* Stock Inventory */}
        <div className="card p-3.5 sm:p-4 border-2 border-transparent hover:border-indigo-400/50 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {t('stock')}
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center">
              <Boxes size={16} />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-indigo-800 dark:text-indigo-300 mt-1">
            {totalStockUnits} <span className="text-xs font-bold">units</span>
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
            {stockItems.length} items · {lowStockCount} low stock
          </p>
        </div>

        {/* Revenue This Month */}
        <div className="card p-3.5 sm:p-4 border-2 border-transparent hover:border-blue-400/50 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {t('thisMonth')}
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center">
              <TrendingUp size={16} />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-blue-700 dark:text-blue-400 mt-1">
            ETB {monthTotal.toLocaleString()}
          </p>
          <div className="flex items-center gap-1 mt-0.5">
            {monthTrend === 'up' && <TrendingUp size={12} className="text-emerald-500" />}
            {monthTrend === 'down' && <TrendingDown size={12} className="text-rose-500" />}
            {monthTrend === 'flat' && <Minus size={12} className="text-gray-400" />}
            <span
              className={`text-[11px] font-bold ${
                monthTrend === 'up'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : monthTrend === 'down'
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {prevMonthTotal > 0 ? `vs ETB ${prevMonthTotal.toLocaleString()} last mo` : 'Current monthly'}
            </span>
          </div>
        </div>

        {/* Total Collections */}
        <div className="card p-3.5 sm:p-4 border-2 border-transparent hover:border-emerald-400/50 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 truncate">
              {yearFilter === 'all' ? t('thisYear') : `Year ${yearFilter}`}
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
              <Banknote size={16} />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
            ETB {(yearFilter === 'all' ? yearTotal : filteredTotal).toLocaleString()}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-semibold mt-0.5 truncate">
            {filteredPayments.length} total payments
          </p>
        </div>
      </div>

      {/* ── Report Section Navigation Tabs ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar border-b border-gray-100 dark:border-gray-800">
        {[
          { key: 'all', label: 'All Analytics', icon: BarChart2 },
          { key: 'students', label: 'Students per Month', icon: GraduationCap },
          { key: 'stock', label: 'School Stock Graph', icon: Package },
          { key: 'financial', label: 'Revenue & Finance', icon: Banknote },
        ].map((tab) => {
          const active = activeTab === tab.key
          const TabIcon = tab.icon
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border shrink-0 flex items-center gap-1.5 ${
                active
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border-gray-200 dark:border-gray-700'
              }`}
            >
              <TabIcon size={14} className="shrink-0" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* ── Course Filter Pills ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <span className="text-xs font-bold text-gray-400 shrink-0 flex items-center gap-1">
          <Filter size={13} />
          <span>Course:</span>
        </span>
        {(
          [
            { key: 'all', label: t('allCourses') },
            { key: 'computer', label: 'Computer', icon: Monitor },
            { key: 'keyboard', label: 'Keyboard', icon: Piano },
            { key: 'guitar', label: 'Guitar', icon: Guitar },
            { key: 'kirar', label: 'Kirar', icon: KirarIcon },
          ] as const
        ).map((c) => {
          const active = courseFilter === c.key
          const CourseIcon = 'icon' in c ? c.icon : null
          return (
            <button
              key={c.key}
              onClick={() => setCourseFilter(c.key)}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border shrink-0 flex items-center gap-1.5 ${
                active
                  ? 'bg-purple-700 text-white border-purple-700 shadow-xs'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border-gray-200 dark:border-gray-700'
              }`}
            >
              {CourseIcon && <CourseIcon size={13} className="shrink-0" />}
              <span>{c.label}</span>
            </button>
          )
        })}
      </div>

      {/* ══════════════════════════════════════════════════════════
          SECTION 1: STUDENT GRAPH WITH NUMBER INDICATOR IN MONTH
          ══════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'students') && (
        <div className="card space-y-4 p-4 sm:p-6 rounded-3xl border border-purple-100 dark:border-purple-900/40 bg-gradient-to-b from-purple-50/20 to-white dark:from-purple-950/10 dark:to-gray-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                  <GraduationCap size={18} />
                </div>
                <h3 className="font-black text-gray-900 dark:text-white text-base sm:text-lg">
                  Students in the Month
                </h3>
              </div>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                Total Enrolled: {allStudents.length} Students
              </span>
            </div>
          </div>

          {/* Students Per Month Bar Chart with Top Number Indicators */}
          <div className="w-full h-64 sm:h-72 pt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyStudentData}
                margin={{ top: 24, right: 10, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridStroke} />
                <XAxis dataKey="month" tick={chartAxisTick} axisLine={false} tickLine={false} />
                <YAxis
                  width={36}
                  tick={chartAxisTick}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  formatter={(v, name) => [
                    `${v} students`,
                    name === 'students' ? 'Students Count' : String(name),
                  ]}
                  labelFormatter={(l) => `Month: ${l}`}
                  contentStyle={chartTooltipStyle}
                  itemStyle={chartTooltipItemStyle}
                />
                <Bar
                  dataKey="students"
                  name="students"
                  fill="#8B5CF6"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={42}
                >
                  {/* Visual Number Indicator in Each Month directly on top of the bar */}
                  <LabelList
                    dataKey="students"
                    position="top"
                    fill={isDark ? '#C4B5FD' : '#6D28D9'}
                    fontSize={12}
                    fontWeight="900"
                    offset={6}
                    formatter={(val: any) => (val > 0 ? `${val}` : '0')}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Monthly Indicators Breakdown Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
            <div className="p-3 rounded-2xl bg-white dark:bg-gray-900 border border-purple-100 dark:border-purple-900/50">
              <p className="text-[11px] font-bold text-gray-500 uppercase">Current Month</p>
              <p className="text-xl font-black text-purple-700 dark:text-purple-400 mt-0.5">
                {monthlyStudentData.find((m) => m.monthKey === thisMonth)?.students || 0}{' '}
                <span className="text-xs font-semibold text-gray-400">students</span>
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-white dark:bg-gray-900 border border-purple-100 dark:border-purple-900/50">
              <p className="text-[11px] font-bold text-gray-500 uppercase">Active Learners</p>
              <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                {allStudents.filter((s) => s.is_active).length}{' '}
                <span className="text-xs font-semibold text-gray-400">active</span>
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-white dark:bg-gray-900 border border-purple-100 dark:border-purple-900/50">
              <p className="text-[11px] font-bold text-gray-500 uppercase">Paying Learners</p>
              <p className="text-xl font-black text-blue-600 dark:text-blue-400 mt-0.5">
                {totalStudents} <span className="text-xs font-semibold text-gray-400">in period</span>
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-white dark:bg-gray-900 border border-purple-100 dark:border-purple-900/50">
              <p className="text-[11px] font-bold text-gray-500 uppercase">Computer Course</p>
              <p className="text-xl font-black text-indigo-600 dark:text-indigo-400 mt-0.5">
                {allStudents.filter((s) => s.course === 'computer').length}{' '}
                <span className="text-xs font-semibold text-gray-400">students</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          SECTION 2: SCHOOL STOCK & SUPPLIES IN GRAPH
          ══════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'stock') && (
        <div className="card space-y-5 p-4 sm:p-6 rounded-3xl border border-blue-100 dark:border-blue-900/40 bg-gradient-to-b from-blue-50/20 to-white dark:from-blue-950/10 dark:to-gray-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center">
                  <Boxes size={18} />
                </div>
                <h3 className="font-black text-gray-900 dark:text-white text-base sm:text-lg">
                  Stock & Inventory in Graph
                </h3>
              </div>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                {totalStockUnits} Total Units Tracked
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
            {/* Stock by Category Bar Graph */}
            <div className="p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers size={16} className="text-blue-600 dark:text-blue-400" />
                  <p className="font-bold text-gray-900 dark:text-white text-sm">
                    Stock Units by Category
                  </p>
                </div>
                <span className="text-xs font-semibold text-gray-400">Total Units</span>
              </div>
              <div className="w-full h-52 pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stockCategoryData}
                    margin={{ top: 20, right: 10, left: -10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridStroke} />
                    <XAxis dataKey="shortLabel" tick={chartAxisTick} axisLine={false} tickLine={false} />
                    <YAxis width={36} tick={chartAxisTick} axisLine={false} tickLine={false} />
                    <Tooltip
                      formatter={(v) => [`${v} units`, 'Inventory Level']}
                      contentStyle={chartTooltipStyle}
                      itemStyle={chartTooltipItemStyle}
                    />
                    <Bar dataKey="units" fill="#0D9488" radius={[8, 8, 0, 0]} maxBarSize={48}>
                      <LabelList
                        dataKey="units"
                        position="top"
                        fill={isDark ? '#5EEAD4' : '#0F766E'}
                        fontSize={12}
                        fontWeight="900"
                        offset={6}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Items Current Stock vs Threshold Graph */}
            <div className="p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package size={16} className="text-blue-600 dark:text-blue-400" />
                  <p className="font-bold text-gray-900 dark:text-white text-sm">
                    Item Stock vs Min Threshold
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-bold">
                  <span className="flex items-center gap-1 text-blue-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" /> Stock
                  </span>
                  <span className="flex items-center gap-1 text-orange-500">
                    <span className="w-2.5 h-2.5 rounded-full bg-orange-400 inline-block" /> Min
                  </span>
                </div>
              </div>
              <div className="w-full h-52 pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stockTopItemsData}
                    margin={{ top: 20, right: 10, left: -10, bottom: 0 }}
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
                      fill="#3B82F6"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={22}
                    >
                      <LabelList
                        dataKey="quantity"
                        position="top"
                        fill={isDark ? '#93C5FD' : '#1D4ED8'}
                        fontSize={10}
                        fontWeight="800"
                        offset={4}
                      />
                    </Bar>
                    <Bar
                      dataKey="threshold"
                      name="threshold"
                      fill="#FB923C"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={22}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Stock Health Badges */}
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
          SECTION 3: FINANCIAL REVENUE & PERFORMANCE
          ══════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'financial') && (
        <div className="space-y-5">
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
            {/* Monthly Income Bar Chart */}
            <div className="card space-y-3 p-4 sm:p-5 rounded-3xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen size={18} className="text-blue-600 dark:text-blue-400" />
                  <p className="font-bold text-gray-900 dark:text-white text-base">
                    {t('monthlyIncome')}
                  </p>
                </div>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2.5 py-1 rounded-lg">
                  Total: ETB {filteredTotal.toLocaleString()}
                </span>
              </div>
              <div className="w-full h-52 sm:h-60 pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyRevenueData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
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
                      formatter={(v) => [`ETB ${Number(v).toLocaleString()}`, t('income')]}
                      contentStyle={chartTooltipStyle}
                      itemStyle={chartTooltipItemStyle}
                    />
                    <Bar dataKey="total" fill="#3B82F6" radius={[6, 6, 0, 0]} maxBarSize={38} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Daily Trend Line (last 30 days) */}
            <div className="card space-y-3 p-4 sm:p-5 rounded-3xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp size={18} className="text-blue-600 dark:text-blue-400" />
                  <p className="font-bold text-gray-900 dark:text-white text-base">
                    {t('dailyTrend')}{' '}
                    <span className="text-xs font-normal text-gray-400">({t('last30Days')})</span>
                  </p>
                </div>
              </div>
              <div className="w-full h-52 sm:h-60 pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridStroke} />
                    <XAxis dataKey="day" tick={chartAxisTick} axisLine={false} tickLine={false} />
                    <YAxis
                      width={42}
                      tick={chartAxisTick}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
                    />
                    <Tooltip
                      formatter={(v) => [`ETB ${Number(v).toLocaleString()}`, t('income')]}
                      contentStyle={chartTooltipStyle}
                      itemStyle={chartTooltipItemStyle}
                    />
                    <Line
                      type="monotone"
                      dataKey="total"
                      stroke="#0D9488"
                      strokeWidth={3}
                      dot={{ r: 3, fill: '#0D9488' }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* ── Course Breakdown Donut & Cards ── */}
          {courseData.length > 0 && (
            <div className="card space-y-4 p-4 sm:p-6 rounded-3xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <GraduationCap size={18} />
                  </div>
                  <p className="font-bold text-gray-900 dark:text-white text-base sm:text-lg">
                    {t('incomeByCourse')}
                  </p>
                </div>
                <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                  Across Selected Period
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="w-full sm:w-5/12 h-48 sm:h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={courseData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={78}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {courseData.map((entry) => (
                          <Cell key={entry.name} fill={COURSE_COLORS[entry.name] ?? '#CBD5E1'} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(v) => [`ETB ${Number(v).toLocaleString()}`, 'Total Revenue']}
                        contentStyle={chartTooltipStyle}
                        itemStyle={chartTooltipItemStyle}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="w-full sm:w-7/12 space-y-3">
                  {courseData.map((c) => {
                    const totalIncome = filteredPayments.reduce((s, p) => s + p.amount, 0)
                    const pct = totalIncome > 0 ? Math.round((c.value / totalIncome) * 100) : 0
                    return (
                      <div
                        key={c.name}
                        className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800 transition-colors"
                      >
                        <div className="flex items-center justify-between text-xs sm:text-sm font-bold mb-1.5">
                          <span className="flex items-center gap-1.5 text-gray-800 dark:text-gray-200">
                            {renderCourseIcon(c.name)}
                            <span className="capitalize">{c.name}</span>
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-900 dark:text-white font-black">
                              ETB {c.value.toLocaleString()}
                            </span>
                            <span
                              className="text-[11px] font-black px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: `${COURSE_COLORS[c.name] ?? '#CBD5E1'}20`,
                                color: COURSE_COLORS[c.name] ?? '#64748B',
                              }}
                            >
                              {pct}%
                            </span>
                          </div>
                        </div>
                        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: COURSE_COLORS[c.name] ?? '#CBD5E1',
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── Bottom Section: Top Students Leaderboard + Recent Activity ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
            {/* Top Students Leaderboard */}
            {topStudents.length > 0 && (
              <div className="card space-y-3.5 p-4 sm:p-5 rounded-3xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award size={18} className="text-amber-500" />
                    <p className="font-bold text-gray-900 dark:text-white text-base">
                      {t('topStudents')}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-gray-400">By Total Paid</span>
                </div>

                <div className="space-y-2">
                  {topStudents.map((s, i) => (
                    <div
                      key={`${s.id}-${s.name}-${i}`}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800 hover:shadow-xs transition-all"
                    >
                      <span
                        className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${
                          i === 0
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                            : i === 1
                            ? 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
                            : i === 2
                            ? 'bg-orange-100 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300 border border-orange-300 dark:border-orange-700'
                            : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}
                      >
                        #{i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900 dark:text-white text-sm truncate">
                          {s.name}
                        </p>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 font-medium">
                          <span className="flex items-center gap-1">
                            {renderCourseIcon(s.course)}
                            <span className="capitalize">{s.course}</span>
                          </span>
                          <span>·</span>
                          <span>{s.count} {t('payments')}</span>
                        </div>
                      </div>
                      <span className="font-black text-blue-700 dark:text-blue-400 text-sm shrink-0">
                        ETB {s.total.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Payments Feed */}
            <div className="card space-y-3.5 p-4 sm:p-5 rounded-3xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock size={18} className="text-blue-600 dark:text-blue-400" />
                  <p className="font-bold text-gray-900 dark:text-white text-base">
                    {t('recentActivity')}
                  </p>
                </div>
                <span className="text-xs font-semibold text-gray-400">
                  {filteredPayments.length} entries
                </span>
              </div>

              {/* Quick Search */}
              <div className="relative">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                />
                <input
                  type="text"
                  aria-label="Filter by student name"
                  placeholder="Filter by student name..."
                  value={recentSearch}
                  onChange={(e) => setRecentSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/60 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-2 max-h-[320px] overflow-y-auto no-scrollbar pr-0.5">
                {searchedPayments.length === 0 ? (
                  <p className="text-center py-6 text-gray-400 text-xs font-semibold">
                    No matching payment records found.
                  </p>
                ) : (
                  searchedPayments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800 hover:shadow-xs transition-all"
                    >
                      <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
                        <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                            <User size={11} className="shrink-0" />
                            <span className="text-gray-500 dark:text-gray-400 font-semibold">Recorded by:</span>
                            <span className="font-black text-emerald-950 dark:text-emerald-200">{getPaymentPerformer(p.id) || t('staff', 'Staff')}</span>
                          </span>
                        </div>
                        <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                          {p.students?.full_name ?? '—'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                          {p.payment_date} · For {p.month_paid_for}
                        </p>
                      </div>
                      <span className="font-black text-emerald-700 dark:text-emerald-400 text-sm shrink-0">
                        ETB {p.amount.toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
