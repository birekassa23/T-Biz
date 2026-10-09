import { useState, useEffect, useMemo } from 'react'
import { useSearchParams, useNavigate, Link, Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowLeft,
  Plus,
  Trash2,
  PenLine,
  Package,
  Calendar,
  TrendingUp,
  User,
  Sparkles,
  ChevronDown,
  Clock,
  Scissors,
} from 'lucide-react'
import { useAuthStore } from '../../stores'
import {
  useDailyIncome,
  useStock,
  useRecordIncomeWithMaterials,
  useEmployees,
} from '../../hooks/useData'
import type { UsedMaterialInput } from '../../hooks/useData'
import { Spinner, LoadingScreen, EmptyState } from '../../components/shared/Feedback'

const AMOUNT_PRESETS = [50, 100, 200, 300, 500, 1000]

export function WriteDailyIncomePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { profile } = useAuthStore()

  // Owner does not write daily income - this is strictly for employees
  if (profile?.role === 'owner') {
    return <Navigate to="/salon/history" replace />
  }

  const { data: employees = [], isLoading: employeesLoading } = useEmployees()
  const { data: stockItems = [] } = useStock()
  const recordIncome = useRecordIncomeWithMaterials()

  const paramEmployeeId = searchParams.get('employeeId')

  // Selected employee state - locked to own employee ID for salon employees
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(() => {
    if (profile?.role === 'salon_employee' && profile?.employee_id) {
      return profile.employee_id
    }
    return paramEmployeeId || profile?.employee_id || ''
  })

  // Synchronize selection
  useEffect(() => {
    if (profile?.role === 'salon_employee' && profile?.employee_id) {
      setSelectedEmployeeId(profile.employee_id)
      return
    }
    if (paramEmployeeId && employees.some((e) => e.id === paramEmployeeId)) {
      setSelectedEmployeeId(paramEmployeeId)
    } else if (!selectedEmployeeId) {
      if (profile?.employee_id && employees.some((e) => e.id === profile.employee_id)) {
        setSelectedEmployeeId(profile.employee_id)
      } else if (employees.length > 0) {
        const firstActive = employees.find((e) => e.is_active) ?? employees[0]
        setSelectedEmployeeId(firstActive.id)
      }
    }
  }, [paramEmployeeId, profile?.role, profile?.employee_id, employees, selectedEmployeeId])

  // Fetch daily income for the selected employee
  const { data: income = [], isLoading: incomeLoading } = useDailyIncome(selectedEmployeeId)

  const selectedEmployee = useMemo(() => {
    return employees.find((e) => e.id === selectedEmployeeId)
  }, [employees, selectedEmployeeId])

  const now = new Date()
  const todayStr = now.toISOString().split('T')[0]
  const yesterdayDate = new Date(Date.now() - 86400000)
  const yesterdayStr = yesterdayDate.toISOString().split('T')[0]

  const [date, setDate] = useState(todayStr)
  const [amount, setAmount] = useState('')
  const [notes, setNotes] = useState('')
  const [materials, setMaterials] = useState<UsedMaterialInput[]>([])
  const [success, setSuccess] = useState(false)

  // Calculations for selected employee
  const monthIncome = useMemo(() => {
    return income.filter((i) => {
      const d = new Date(i.date)
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    })
  }, [income, now])

  const monthTotal = useMemo(() => {
    return monthIncome.reduce((s, i) => s + i.amount, 0)
  }, [monthIncome])

  const todayTotal = useMemo(() => {
    return income
      .filter((i) => i.date === todayStr)
      .reduce((s, i) => s + i.amount, 0)
  }, [income, todayStr])

  // Quick preset handlers
  const handleAddPreset = (val: number) => {
    setAmount((prev) => {
      const cur = parseFloat(prev) || 0
      return String(cur + val)
    })
  }

  const SERVICE_PRESETS = [
    { label: t('haircut'), icon: '✂️' },
    { label: t('hairStyle'), icon: '💇' },
    { label: t('braids'), icon: '✨' },
    { label: t('hairColor'), icon: '🎨' },
    { label: t('nails'), icon: '💅' },
    { label: t('makeupFacial'), icon: '💄' },
  ]

  const handleServiceTagClick = (tag: string) => {
    setNotes((prev) => {
      if (!prev.trim()) return tag
      if (prev.includes(tag)) return prev
      return `${prev}, ${tag}`
    })
  }

  // Material rows management
  const addMaterialRow = () => {
    setMaterials((prev) => [...prev, { stock_item_id: '', quantity_used: 1 }])
  }

  const updateMaterial = (idx: number, field: keyof UsedMaterialInput, value: string | number) => {
    setMaterials((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m))
    )
  }

  const removeMaterial = (idx: number) => {
    setMaterials((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate(profile?.role === 'owner' ? '/salon' : '/employee-home')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedEmployeeId) {
      alert('Please select an employee')
      return
    }

    const numAmount = parseFloat(amount)
    if (!numAmount || numAmount <= 0) {
      alert('Please enter a valid amount')
      return
    }

    // Validate materials — must all have a stock item selected
    const validMaterials = materials.filter(
      (m) => m.stock_item_id && m.quantity_used > 0
    )

    await recordIncome.mutateAsync({
      income: {
        employee_id: selectedEmployeeId,
        date,
        amount: numAmount,
        notes: notes.trim() || null,
      },
      materials: validMaterials,
    })

    setAmount('')
    setNotes('')
    setMaterials([])
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3500)
  }

  if (employeesLoading) return <LoadingScreen />

  if (employees.length === 0) {
    return (
      <div className="max-w-xl mx-auto space-y-5 py-8">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBack}
            aria-label={t('back')}
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-colors shrink-0"
          >
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-2xl font-black text-gray-950 dark:text-white">
            {t('writeDailyIncome')}
          </h1>
        </div>
        <div className="card text-center py-12 p-6 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl">
          <Scissors size={36} className="text-pink-600 dark:text-pink-400 mx-auto mb-3" />
          <p className="text-gray-900 dark:text-gray-100 font-bold text-lg">No Salon Employees Registered</p>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 max-w-sm mx-auto">
            Please add at least one salon employee to start recording daily income and services.
          </p>
          <Link
            to="/salon/employees/add"
            className="mt-4 inline-flex items-center gap-2 btn-action bg-pink-600 hover:bg-pink-700 text-white font-bold py-2.5 px-5 rounded-xl shadow-xs"
          >
            <Plus size={18} />
            <span>{t('addEmployee')}</span>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-12">
      {/* ── Header with Back Button ── */}
      <div className="flex items-center gap-3 pt-1">
        <button
          onClick={handleBack}
          aria-label={t('back')}
          className="w-11 h-11 rounded-2xl flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-colors shrink-0"
        >
          <ArrowLeft size={22} />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-pink-100 dark:bg-pink-900/60 text-pink-700 dark:text-pink-300 flex items-center justify-center border-2 border-pink-200 dark:border-pink-700 shrink-0">
              <PenLine size={22} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-950 dark:text-white tracking-tight truncate">
              {t('writeDailyIncome')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium truncate mt-0.5">
            Beauty Salon · Record service earnings & supplies
          </p>
        </div>
      </div>

      {/* ── Employee Card / Selector ── */}
      {profile?.role === 'salon_employee' && profile?.employee_id ? (
        <div className="card p-4 sm:p-5 border-2 border-pink-200/90 dark:border-pink-900/60 bg-gradient-to-br from-pink-50/40 via-white to-purple-50/30 dark:from-gray-800 dark:via-gray-800 dark:to-pink-950/20 rounded-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-pink-100 dark:bg-pink-900/60 text-pink-700 dark:text-pink-300 font-black text-lg flex items-center justify-center shrink-0 border border-pink-200 dark:border-pink-700">
              {(selectedEmployee?.full_name || profile.full_name || 'E').charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-pink-700 dark:text-pink-300">
                {t('employee')}
              </p>
              <p className="text-base sm:text-lg font-black text-gray-900 dark:text-white truncate">
                {selectedEmployee?.full_name || profile.full_name}
              </p>
            </div>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 inline-flex items-center gap-1.5 shrink-0 border border-emerald-200 dark:border-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{t('active')}</span>
          </span>
        </div>
      ) : (
        <div className="card p-4 sm:p-5 border-2 border-pink-200/90 dark:border-pink-900/60 bg-gradient-to-br from-pink-50/40 via-white to-purple-50/30 dark:from-gray-800 dark:via-gray-800 dark:to-pink-950/20 rounded-2xl space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs sm:text-sm font-bold uppercase tracking-wider text-pink-700 dark:text-pink-300 flex items-center gap-1.5">
              <User size={15} />
              <span>{t('selectSalonEmployee')}</span>
            </label>
            {selectedEmployee && (
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1 ${
                  selectedEmployee.is_active
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${selectedEmployee.is_active ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                <span>{selectedEmployee.is_active ? t('active') : t('inactive')}</span>
              </span>
            )}
          </div>

          <div className="relative">
            <select
              value={selectedEmployeeId}
              onChange={(e) => {
                setSelectedEmployeeId(e.target.value)
                setSearchParams({ employeeId: e.target.value })
              }}
              className="w-full pl-4 pr-10 py-3 rounded-xl border-2 border-pink-300/80 dark:border-pink-800/80 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-bold text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-pink-500/40 focus:border-pink-500 min-h-[50px] shadow-xs appearance-none cursor-pointer"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.full_name} {emp.is_active ? '' : `(${t('inactive')})`}
                </option>
              ))}
            </select>
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-pink-600 dark:text-pink-400">
              <ChevronDown size={20} />
            </div>
          </div>

          {selectedEmployee && (
            <div className="flex items-center gap-3 pt-1 text-xs text-gray-600 dark:text-gray-300">
              <div className="w-8 h-8 rounded-full bg-pink-500 text-white font-black text-xs flex items-center justify-center shrink-0">
                {selectedEmployee.full_name.charAt(0)}
              </div>
              <p className="truncate font-medium">
                Logging daily income for <span className="font-bold text-gray-900 dark:text-white">{selectedEmployee.full_name}</span>
              </p>
            </div>
          )}
        </div>
      )}

      {/* ── KPI Stats for Selected Employee ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
        {/* Today's Total */}
        <div className="card p-3.5 sm:p-4 border-l-4 border-pink-500 bg-white dark:bg-gray-800 rounded-2xl shadow-xs">
          <div className="flex items-center gap-2 text-pink-600 dark:text-pink-400 mb-1">
            <TrendingUp size={16} />
            <span className="text-xs font-bold uppercase tracking-wider">{t('todayIncome')}</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-gray-950 dark:text-white truncate">
            ETB {todayTotal.toLocaleString()}
          </p>
        </div>

        {/* This Month's Total */}
        <div className="card p-3.5 sm:p-4 border-l-4 border-purple-500 bg-white dark:bg-gray-800 rounded-2xl shadow-xs">
          <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 mb-1">
            <Calendar size={16} />
            <span className="text-xs font-bold uppercase tracking-wider">{t('thisMonth')}</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-purple-700 dark:text-purple-300 truncate">
            ETB {monthTotal.toLocaleString()}
          </p>
        </div>

        {/* Month entries count */}
        <div className="card p-3.5 sm:p-4 border-l-4 border-pink-500 bg-white dark:bg-gray-800 rounded-2xl shadow-xs col-span-2 sm:col-span-1">
          <div className="flex items-center gap-2 text-pink-600 dark:text-pink-400 mb-1">
            <PenLine size={16} />
            <span className="text-xs font-bold uppercase tracking-wider">{t('entries')}</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-pink-700 dark:text-pink-300 truncate">
            {monthIncome.length} <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{t('thisMonth')}</span>
          </p>
        </div>
      </div>

      {/* ── Income Entry Form ── */}
      <form onSubmit={handleSubmit} className="card space-y-4 p-4 sm:p-6 border-2 border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        {/* Date Row with Quick Picks */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="label mb-0">{t('paymentDate')}</label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDate(todayStr)}
                className={`text-xs px-2.5 py-1 rounded-lg font-bold transition-colors ${
                  date === todayStr
                    ? 'bg-pink-600 text-white'
                    : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                }`}
              >
                {t('today')}
              </button>
              <button
                type="button"
                onClick={() => setDate(yesterdayStr)}
                className={`text-xs px-2.5 py-1 rounded-lg font-bold transition-colors ${
                  date === yesterdayStr
                    ? 'bg-pink-600 text-white'
                    : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                }`}
              >
                {t('yesterday')}
              </button>
            </div>
          </div>
          <input
            type="date"
            className="input min-h-[46px] font-semibold text-base"
            value={date}
            max={todayStr}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        {/* Amount Input */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="label mb-0 font-bold">
              {t('amount')} (ETB) <span className="text-red-500">*</span>
            </label>
            {amount && (
              <button
                type="button"
                onClick={() => setAmount('')}
                className="text-xs text-gray-500 hover:text-red-600 dark:hover:text-red-400 font-semibold"
              >
                Clear
              </button>
            )}
          </div>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-gray-400 dark:text-gray-500 text-base pointer-events-none select-none">
              ETB
            </span>
            <input
              type="number"
              className="w-full pl-16 pr-4 py-3 rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-black text-2xl focus:outline-none focus:ring-2 focus:ring-pink-500/40 focus:border-pink-500 min-h-[52px] shadow-xs"
              min={1}
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              placeholder="0.00"
            />
          </div>

          {/* Quick preset amount chips */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-500 mr-1 flex items-center gap-1">
              <Sparkles size={12} className="text-pink-500" />
              {t('quickAdd')}:
            </span>
            {AMOUNT_PRESETS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleAddPreset(val)}
                className="text-xs font-bold px-2.5 py-1 rounded-lg bg-pink-50 hover:bg-pink-100 active:bg-pink-200 dark:bg-pink-950/50 dark:hover:bg-pink-900/60 text-pink-700 dark:text-pink-300 border border-pink-200 dark:border-pink-800 transition-colors"
              >
                +{val.toLocaleString()}
              </button>
            ))}
          </div>
        </div>

        {/* Service Type / Notes */}
        <div className="space-y-2">
          <label className="label mb-0">
            {t('notes')} <span className="text-gray-400 text-xs font-normal">({t('optional')})</span>
          </label>

          {/* Service quick chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {SERVICE_PRESETS.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleServiceTagClick(s.label)}
                className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700/80 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 transition-colors flex items-center gap-1 border border-gray-200/60 dark:border-gray-600"
              >
                <span>{s.icon}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>

          <textarea
            className="input min-h-[46px] rounded-xl text-sm"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Haircut, Braids, Hair Wash, Customer tips..."
          />
        </div>

        {/* ── Used Materials Section ── */}
        <div className="border-t border-gray-100 dark:border-gray-800 pt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Package size={18} className="text-purple-600 dark:text-purple-400 shrink-0" />
              <span className="font-bold text-gray-800 dark:text-gray-100 text-base truncate">
                {t('usedMaterials')}
              </span>
            </div>
            <button
              type="button"
              onClick={addMaterialRow}
              className="flex items-center gap-1.5 bg-purple-100 hover:bg-purple-200 dark:bg-purple-900/40 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300 text-sm font-bold px-3.5 py-2 rounded-lg transition-colors min-h-[40px] shrink-0"
            >
              <Plus size={16} />
              <span>{t('addMaterial')}</span>
            </button>
          </div>

          {materials.length === 0 && (
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 text-center py-2 font-medium">
              {t('noMaterialsAdded')}
            </p>
          )}

          {materials.map((mat, idx) => (
            <div
              key={idx}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-purple-50 dark:bg-purple-950/30 rounded-xl p-3 border border-purple-100 dark:border-purple-900/40"
            >
              {/* Stock item selector */}
              <select
                className="input flex-1 text-base py-2.5 min-h-[44px]"
                value={mat.stock_item_id}
                onChange={(e) => updateMaterial(idx, 'stock_item_id', e.target.value)}
                required={true}
              >
                <option value="">{t('selectItem')}</option>
                {stockItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.quantity} {item.unit} left)
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                {/* Quantity */}
                <input
                  type="number"
                  min={0.1}
                  step={0.1}
                  className="input flex-1 sm:w-24 text-base py-2.5 text-center min-h-[44px]"
                  value={mat.quantity_used}
                  onChange={(e) =>
                    updateMaterial(idx, 'quantity_used', parseFloat(e.target.value) || 0)
                  }
                  placeholder="Qty"
                />

                {/* Unit label */}
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 w-14 sm:w-12 shrink-0 truncate text-center">
                  {stockItems.find((s) => s.id === mat.stock_item_id)?.unit ?? 'unit'}
                </span>

                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => removeMaterial(idx)}
                  className="p-2 sm:p-1.5 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors shrink-0"
                  aria-label="Remove material"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}

          {materials.length > 0 && (
            <p className="text-xs text-purple-700 dark:text-purple-300 font-medium">
              💡 Stock quantities will be automatically deducted upon saving.
            </p>
          )}
        </div>

        {/* Feedback Messages */}
        {success && (
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-xl px-4 py-3 text-sm font-bold flex items-center gap-2 animate-in fade-in">
            <span>✅</span>
            <span>{t('savedSuccess')}</span>
          </div>
        )}

        {recordIncome.error && (
          <p className="text-red-600 dark:text-red-400 text-sm font-semibold">
            {(recordIncome.error as Error).message}
          </p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={recordIncome.isPending || !amount || parseFloat(amount) <= 0}
          className="btn-primary min-h-[50px] text-base font-black w-full flex items-center justify-center gap-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 shadow-md transition-all disabled:opacity-50"
        >
          {recordIncome.isPending ? (
            <Spinner className="w-5 h-5 text-white" />
          ) : (
            <>
              <PenLine size={18} />
              <span>
                {t('save')} {amount && parseFloat(amount) > 0 ? `(ETB ${parseFloat(amount).toLocaleString()})` : ''}
              </span>
            </>
          )}
        </button>
      </form>

      {/* ── Recent Income Entries for Selected Employee ── */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-pink-600 dark:text-pink-400" />
            <h2 className="font-bold text-gray-800 dark:text-gray-100 text-base sm:text-lg">
              {t('recentIncome')} {selectedEmployee ? `· ${selectedEmployee.full_name}` : ''}
            </h2>
          </div>
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
            {income.length} total entries
          </span>
        </div>

        {incomeLoading ? (
          <div className="py-8 text-center"><Spinner className="w-6 h-6 mx-auto text-pink-500" /></div>
        ) : income.length === 0 ? (
          <EmptyState
            title={t('noIncomeYet')}
            icon="📝"
            subtitle="Recorded entries for this employee will appear here immediately."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {income.slice(0, 8).map((item) => (
              <div
                key={item.id}
                className="card flex items-center justify-between gap-3 p-3.5 border-l-4 border-pink-400 hover:shadow-md transition-all"
              >
                <div className="min-w-0">
                  <p className="font-black text-gray-900 dark:text-white text-base truncate">
                    ETB {item.amount.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium truncate mt-0.5">
                    {item.date} {item.notes ? `· ${item.notes}` : ''}
                  </p>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-pink-50 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300 shrink-0 border border-pink-200 dark:border-pink-800">
                  {item.date === todayStr ? t('today') : item.date}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
