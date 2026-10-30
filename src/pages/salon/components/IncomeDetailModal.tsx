import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Scissors,
  Package,
  CalendarDays,
  FileSpreadsheet,
  X,
  User,
  Check,
} from 'lucide-react'
import { useStockUsageByIncome, type IncomeWithEmployee } from '../../../hooks/useData'
import { useAuthStore } from '../../../stores'
import { Spinner } from '../../../components/shared/Feedback'

export interface IncomeDetailModalProps {
  entry: IncomeWithEmployee
  onClose: () => void
}

export function IncomeDetailModal({ entry, onClose }: IncomeDetailModalProps) {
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
            <p className="text-3xl sm:text-4xl font-black tracking-tight font-mono tabular-nums">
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
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hidden sm:inline-flex items-center gap-1">
                        <Check size={12} className="stroke-[2.5]" />
                        Deducted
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
