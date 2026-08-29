import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts'
import { TrendingUp, TrendingDown, Minus, BookOpen, Banknote, Users, CalendarDays } from 'lucide-react'
import { useSchoolHistory } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg } from '../../components/shared/Feedback'

const COURSE_COLORS: Record<string, string> = {
  computer: '#3B82F6',
  keyboard: '#8B5CF6',
  guitar:   '#F59E0B',
  kirar:    '#10B981',
}

const COURSE_EMOJI: Record<string, string> = {
  computer: '🖥️', keyboard: '🎹', guitar: '🎸', kirar: '🪕',
}

const SHORT_MONTH = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function KpiCard({
  label, value, sub, icon: Icon, color, trend,
}: {
  label: string; value: string; sub?: string
  icon: React.ElementType; color: string; trend?: 'up' | 'down' | 'flat'
}) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
  const trendColor = trend === 'up' ? 'text-green-500' : trend === 'down' ? 'text-red-400' : 'text-gray-400'
  return (
    <div className={`card border-l-4 ${color} flex-1 min-w-0`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs text-gray-500 mb-0.5">{label}</p>
          <p className="text-lg font-black text-gray-800 truncate">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <Icon size={18} className="text-gray-400" />
          {trend && <TrendIcon size={13} className={trendColor} />}
        </div>
      </div>
    </div>
  )
}

export function SchoolHistoryPage() {
  const { t } = useTranslation()
  const { data: payments = [], isLoading, error, refetch } = useSchoolHistory()
  const [yearFilter, setYearFilter] = useState<string>('all')

  // ── Date helpers ──────────────────────────────────────────
  const now        = new Date()
  const thisYear   = now.getFullYear()
  const thisMonth  = `${thisYear}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const today      = now.toISOString().split('T')[0]
  const prevMonth  = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const prevMonthStr = `${prevMonth.getFullYear()}-${String(prevMonth.getMonth() + 1).padStart(2, '0')}`

  // ── KPI values ────────────────────────────────────────────
  const todayTotal    = payments.filter(p => p.payment_date === today).reduce((s,p) => s + p.amount, 0)
  const monthTotal    = payments.filter(p => p.payment_date.startsWith(thisMonth)).reduce((s,p) => s + p.amount, 0)
  const prevMonthTotal= payments.filter(p => p.payment_date.startsWith(prevMonthStr)).reduce((s,p) => s + p.amount, 0)
  const yearTotal     = payments.filter(p => p.payment_date.startsWith(String(thisYear))).reduce((s,p) => s + p.amount, 0)
  const totalStudents = new Set(payments.map(p => p.student_id)).size

  const monthTrend: 'up'|'down'|'flat' = monthTotal > prevMonthTotal ? 'up' : monthTotal < prevMonthTotal ? 'down' : 'flat'

  // ── Available years ───────────────────────────────────────
  const years = useMemo(() => {
    const s = new Set(payments.map(p => p.payment_date.slice(0, 4)))
    return Array.from(s).sort().reverse()
  }, [payments])

  const filtered = yearFilter === 'all'
    ? payments
    : payments.filter(p => p.payment_date.startsWith(yearFilter))

  // ── Monthly bar chart data (last 12 months or selected year) ──
  const monthlyData = useMemo(() => {
    const map = new Map<string, number>()
    filtered.forEach(p => {
      const m = p.payment_date.slice(0, 7)
      map.set(m, (map.get(m) ?? 0) + p.amount)
    })
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, total]) => ({
        month: SHORT_MONTH[parseInt(month.slice(5, 7)) - 1] + ' ' + month.slice(2, 4),
        total,
      }))
  }, [filtered])

  // ── Course breakdown pie ───────────────────────────────────
  const courseData = useMemo(() => {
    const map: Record<string, number> = {}
    filtered.forEach(p => {
      const c = p.students?.course ?? 'unknown'
      map[c] = (map[c] ?? 0) + p.amount
    })
    return Object.entries(map).map(([name, value]) => ({ name, value }))
  }, [filtered])

  // ── Daily trend line (last 30 days) ───────────────────────
  const dailyData = useMemo(() => {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - 29)
    const map = new Map<string, number>()
    payments.forEach(p => {
      if (new Date(p.payment_date) >= cutoff) {
        map.set(p.payment_date, (map.get(p.payment_date) ?? 0) + p.amount)
      }
    })
    return Array.from(map.entries())
      .sort(([a],[b]) => a.localeCompare(b))
      .map(([date, total]) => ({
        day: date.slice(8),   // DD
        total,
      }))
  }, [payments])

  // ── Top paying students ────────────────────────────────────
  const topStudents = useMemo(() => {
    const map = new Map<string, { name: string; total: number; count: number }>()
    filtered.forEach(p => {
      const id = p.student_id
      if (!map.has(id)) map.set(id, { name: p.students?.full_name ?? '—', total: 0, count: 0 })
      const s = map.get(id)!
      s.total += p.amount
      s.count += 1
    })
    return Array.from(map.values()).sort((a, b) => b.total - a.total).slice(0, 5)
  }, [filtered])

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorMsg message={error.message} onRetry={refetch} />

  const hasData = payments.length > 0

  return (
    <div className="max-w-lg mx-auto space-y-5 pb-8">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">📊 {t('schoolReport')}</h1>
          <p className="text-xs text-gray-400 mt-0.5">{t('schoolReportSub')}</p>
        </div>
        {years.length > 0 && (
          <select
            className="input text-xs py-1.5 px-2 w-24"
            value={yearFilter}
            onChange={e => setYearFilter(e.target.value)}
          >
            <option value="all">{t('allYears')}</option>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        )}
      </div>

      {/* ── KPI row ── */}
      <div className="flex gap-2">
        <KpiCard
          label={t('today')}
          value={`ETB ${todayTotal.toLocaleString()}`}
          icon={CalendarDays}
          color="border-teal-400"
        />
        <KpiCard
          label={t('thisMonth')}
          value={`ETB ${monthTotal.toLocaleString()}`}
          sub={prevMonthTotal > 0 ? `vs ETB ${prevMonthTotal.toLocaleString()} last mo` : undefined}
          icon={TrendingUp}
          color="border-blue-400"
          trend={monthTrend}
        />
      </div>
      <div className="flex gap-2">
        <KpiCard
          label={t('thisYear')}
          value={`ETB ${yearTotal.toLocaleString()}`}
          icon={Banknote}
          color="border-purple-400"
        />
        <KpiCard
          label={t('totalStudents')}
          value={String(totalStudents)}
          sub={`${filtered.length} ${t('payments')}`}
          icon={Users}
          color="border-orange-400"
        />
      </div>

      {!hasData ? (
        <div className="card text-center py-12 space-y-2">
          <p className="text-5xl">📋</p>
          <p className="font-semibold text-gray-600">{t('noPayments')}</p>
          <p className="text-sm text-gray-400">{t('paymentsWillAppear')}</p>
        </div>
      ) : (
        <>
          {/* ── Monthly Income Bar Chart ── */}
          <div className="card space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen size={16} className="text-blue-600" />
              <p className="font-bold text-gray-700">{t('monthlyIncome')}</p>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={monthlyData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false}
                  tickFormatter={v => v >= 1000 ? `${v/1000}k` : v} />
                <Tooltip
                  formatter={(v: number) => [`ETB ${v.toLocaleString()}`, t('income')]}
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                />
                <Bar dataKey="total" fill="#3B82F6" radius={[4,4,0,0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* ── Daily Trend Line (last 30 days) ── */}
          {dailyData.length > 1 && (
            <div className="card space-y-3">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-teal-600" />
                <p className="font-bold text-gray-700">{t('dailyTrend')} <span className="text-xs font-normal text-gray-400">({t('last30Days')})</span></p>
              </div>
              <ResponsiveContainer width="100%" height={140}>
                <LineChart data={dailyData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false}
                    tickFormatter={v => v >= 1000 ? `${v/1000}k` : v} />
                  <Tooltip
                    formatter={(v: number) => [`ETB ${v.toLocaleString()}`, t('income')]}
                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  />
                  <Line type="monotone" dataKey="total" stroke="#14B8A6" strokeWidth={2.5}
                    dot={{ r: 3, fill: '#14B8A6' }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* ── Course Breakdown Pie ── */}
          {courseData.length > 0 && (
            <div className="card space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-base">🎓</span>
                <p className="font-bold text-gray-700">{t('incomeByCourse')}</p>
              </div>
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="55%" height={150}>
                  <PieChart>
                    <Pie data={courseData} cx="50%" cy="50%" innerRadius={40} outerRadius={65}
                      paddingAngle={3} dataKey="value">
                      {courseData.map((entry) => (
                        <Cell key={entry.name} fill={COURSE_COLORS[entry.name] ?? '#CBD5E1'} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v: number) => [`ETB ${v.toLocaleString()}`, '']}
                      contentStyle={{ fontSize: 12, borderRadius: 8 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {courseData.map(c => {
                    const pct = Math.round((c.value / filtered.reduce((s,p)=>s+p.amount,0)) * 100)
                    return (
                      <div key={c.name}>
                        <div className="flex items-center justify-between text-xs mb-0.5">
                          <span>{COURSE_EMOJI[c.name] ?? '📚'} {c.name}</span>
                          <span className="font-semibold">{pct}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, background: COURSE_COLORS[c.name] ?? '#CBD5E1' }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── Top Students ── */}
          {topStudents.length > 0 && (
            <div className="card space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-base">🏆</span>
                <p className="font-bold text-gray-700">{t('topStudents')}</p>
              </div>
              <div className="space-y-2">
                {topStudents.map((s, i) => (
                  <div key={s.name} className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      i === 0 ? 'bg-yellow-100 text-yellow-700'
                      : i === 1 ? 'bg-gray-100 text-gray-500'
                      : i === 2 ? 'bg-orange-100 text-orange-600'
                      : 'bg-gray-50 text-gray-400'
                    }`}>
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm truncate">{s.name}</p>
                      <p className="text-xs text-gray-400">{s.count} {t('payments')}</p>
                    </div>
                    <p className="font-bold text-blue-700 text-sm shrink-0">
                      ETB {s.total.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Recent Payments ── */}
          <div className="card space-y-3">
            <p className="font-bold text-gray-700">🕐 {t('recentActivity')}</p>
            <div className="space-y-2">
              {payments.slice(0, 5).map(p => (
                <div key={p.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                    <Banknote size={14} className="text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">
                      {p.students?.full_name ?? '—'}
                    </p>
                    <p className="text-xs text-gray-400">{p.payment_date}</p>
                  </div>
                  <p className="font-bold text-green-700 text-sm shrink-0">
                    ETB {p.amount.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
