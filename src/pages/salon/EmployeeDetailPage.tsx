import { useState, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Pencil,
  TrendingUp,
  Package,
  GraduationCap,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  Link as LinkIcon,
  Copy,
  Check,
  PenLine,
  User,
  AlertTriangle,
} from 'lucide-react'
import {
  useEmployee,
  useDailyIncome,
  useEmployeeProfile,
  useAllSalonProfiles,
  useToggleStockAccess,
  useToggleSchoolAccess,
  useLinkEmployeeProfile,
  useStockTransactions,
  parseStockActionInfo,
} from '../../hooks/useData'
import { LoadingScreen, ErrorMsg, Spinner } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'
import { getLocalYearMonth } from '../../lib/date'

export function EmployeeDetailPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const { data: employee, isLoading: eLoading, error } = useEmployee(id!)
  const { data: income = [], isLoading: iLoading } = useDailyIncome(id!)
  const { data: linkedProfile, isLoading: pLoading } = useEmployeeProfile(id)
  const { data: allSalonProfiles = [] } = useAllSalonProfiles()
  const { data: allStockTransactions = [] } = useStockTransactions()

  const toggleStockAccess = useToggleStockAccess()
  const toggleSchoolAccess = useToggleSchoolAccess()
  const linkProfile = useLinkEmployeeProfile()

  const [selectedProfileId, setSelectedProfileId] = useState('')
  const [copied, setCopied] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [statusError, setStatusError] = useState('')

  const employeeStockTransactions = useMemo(() => {
    return allStockTransactions.filter((tx) => {
      if (linkedProfile?.id && tx.created_by === linkedProfile.id) return true
      if (employee?.full_name && tx.performerName) {
        return tx.performerName.trim().toLowerCase() === employee.full_name.trim().toLowerCase()
      }
      return false
    })
  }, [allStockTransactions, linkedProfile, employee])

  if (eLoading || iLoading || pLoading) return <LoadingScreen />
  if (error || !employee) return <ErrorMsg message="Employee not found" />

  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1
  const monthTotal = income
    .filter((i) => {
      const ym = getLocalYearMonth(i.date)
      return ym !== null && ym.year === currentYear && ym.month === currentMonth
    })
    .reduce((s, i) => s + i.amount, 0)

  const hasStockAccess = !!linkedProfile?.can_manage_stock
  const hasSchoolAccess = !!linkedProfile?.can_manage_school
  const unlinkedProfiles = allSalonProfiles.filter((p) => !p.employee_id)

  const handleToggleStock = async () => {
    if (!linkedProfile) return
    const nextState = !hasStockAccess
    setStatusError('')
    setStatusMsg('')
    try {
      await toggleStockAccess.mutateAsync({
        profileId: linkedProfile.id,
        canManageStock: nextState,
      })
      setStatusMsg(nextState ? t('stockAccessGranted') : t('stockAccessRevoked'))
      setTimeout(() => setStatusMsg(''), 3500)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('errorOccurred')
      setStatusError(msg)
      setTimeout(() => setStatusError(''), 5000)
    }
  }

  const handleToggleSchool = async () => {
    if (!linkedProfile) return
    const nextState = !hasSchoolAccess
    setStatusError('')
    setStatusMsg('')
    try {
      await toggleSchoolAccess.mutateAsync({
        profileId: linkedProfile.id,
        canManageSchool: nextState,
      })
      setStatusMsg(nextState ? t('schoolAccessGranted') : t('schoolAccessRevoked'))
      setTimeout(() => setStatusMsg(''), 3500)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('errorOccurred')
      setStatusError(msg)
      setTimeout(() => setStatusError(''), 5000)
    }
  }

  const handleLinkProfile = async () => {
    if (!selectedProfileId) return
    setStatusError('')
    setStatusMsg('')
    try {
      await linkProfile.mutateAsync({
        profileId: selectedProfileId,
        employeeId: id!,
        canManageStock: false,
      })
      setSelectedProfileId('')
      setStatusMsg(t('savedSuccess'))
      setTimeout(() => setStatusMsg(''), 3500)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('errorOccurred')
      setStatusError(msg)
      setTimeout(() => setStatusError(''), 5000)
    }
  }

  const handleCopyId = () => {
    navigator.clipboard.writeText(employee.id)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-8">
      <div className="flex items-center gap-2">
        <BackButton
          ownerTarget="/salon/employees"
          salonEmployeeTarget="/salon/employees"
          fallback="/salon/employees"
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
        />
        <h1 className="page-title truncate flex-1 min-w-0">{employee.full_name}</h1>
        <Link
          to={`/salon/income/write?employeeId=${id}`}
          className="btn-action bg-pink-600 hover:bg-pink-700 text-white font-bold py-2 px-3 rounded-xl flex items-center gap-1.5 text-xs sm:text-sm shrink-0"
        >
          <PenLine size={16} />
          <span className="hidden sm:inline">{t('writeDailyIncome')}</span>
        </Link>
        <Link
          to={`/salon/employees/${id}/edit`}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors shrink-0"
          aria-label="Edit employee"
        >
          <Pencil size={18} className="text-gray-500 dark:text-gray-400" />
        </Link>
      </div>

      {/* Info card */}
      <div className="card p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3.5">
            <div className="w-13 h-13 rounded-full bg-pink-100 dark:bg-pink-950/40 flex items-center justify-center shrink-0">
              <span className="text-2xl font-black text-pink-600 dark:text-pink-400">
                {employee.full_name.charAt(0)}
              </span>
            </div>
            <div className="min-w-0">
              <p className="font-bold text-base sm:text-lg text-gray-800 dark:text-gray-100 truncate">{employee.full_name}</p>
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm truncate">{employee.phone ?? '-'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {hasStockAccess && (
              <span className="text-xs bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 font-bold px-2.5 py-1 rounded-full border border-purple-200 dark:border-purple-800 flex items-center gap-1">
                <Package size={13} />
                <span>{t('hasStockAccess')}</span>
              </span>
            )}
            {hasSchoolAccess && (
              <span className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 font-bold px-2.5 py-1 rounded-full border border-blue-200 dark:border-blue-800 flex items-center gap-1">
                <GraduationCap size={13} />
                <span>{t('hasSchoolAccess')}</span>
              </span>
            )}
            <span className={`shrink-0 text-xs ${employee.is_active ? 'badge-active' : 'badge-inactive'}`}>
              {employee.is_active ? t('active') : t('inactive')}
            </span>
          </div>
        </div>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 pt-2.5 mt-2">
          {t('hireDate')}: {employee.hire_date}
        </p>
      </div>

      {/* ── ACCESS & PERMISSIONS SECTION ── */}
      <div className="space-y-3.5">
        {/* Status notification toast */}
        {statusMsg && (
          <div role="status" aria-live="polite" className="bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 animate-in fade-in">
            <Check size={16} className="text-green-600 dark:text-green-400 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}
        {statusError && (
          <div role="alert" aria-live="assertive" className="bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 animate-in fade-in">
            <AlertTriangle size={16} className="text-red-600 dark:text-red-400 shrink-0" />
            <span>{statusError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Stock Management Access Card */}
          <div className="card p-4 sm:p-5 flex flex-col justify-between gap-4 border-l-4 border-purple-500 bg-gradient-to-br from-white via-purple-50/20 to-white dark:from-gray-800 dark:via-purple-950/10 dark:to-gray-800">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
                  <Package size={20} />
                </div>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1 ${
                    hasStockAccess
                      ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                      : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
                  }`}
                >
                  {hasStockAccess ? (
                    <>
                      <ShieldCheck size={12} className="text-purple-600 dark:text-purple-400" />
                      <span>{t('stockAccessGranted')}</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert size={12} className="text-gray-400" />
                      <span>{t('noStockAccess')}</span>
                    </>
                  )}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-gray-100 text-base">
                  {t('stockManagementAccess')}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {t('stockAccessDesc')}
                </p>
              </div>
            </div>

            {/* Action Button: Grant or Revoke */}
            {linkedProfile && (
              <button
                onClick={handleToggleStock}
                disabled={toggleStockAccess.isPending}
                className={`min-h-[42px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all w-full ${
                  hasStockAccess
                    ? 'bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/40 dark:hover:bg-red-900/40 dark:text-red-300 border border-red-200 dark:border-red-800'
                    : 'bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white shadow-md shadow-purple-600/20'
                }`}
              >
                {toggleStockAccess.isPending ? (
                  <Spinner className="w-4 h-4" />
                ) : hasStockAccess ? (
                  <>
                    <ShieldAlert size={15} />
                    <span>{t('revokeStockAccess')}</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={15} />
                    <span>{t('grantStockAccess')}</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* School Management Access Card */}
          <div className="card p-4 sm:p-5 flex flex-col justify-between gap-4 border-l-4 border-blue-500 bg-gradient-to-br from-white via-blue-50/20 to-white dark:from-gray-800 dark:via-blue-950/10 dark:to-gray-800">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                  <GraduationCap size={20} />
                </div>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1 ${
                    hasSchoolAccess
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                      : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
                  }`}
                >
                  {hasSchoolAccess ? (
                    <>
                      <ShieldCheck size={12} className="text-blue-600 dark:text-blue-400" />
                      <span>{t('schoolAccessGranted')}</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert size={12} className="text-gray-400" />
                      <span>{t('noSchoolAccess')}</span>
                    </>
                  )}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-gray-100 text-base">
                  {t('schoolManagementAccess')}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {t('schoolAccessDesc')}
                </p>
              </div>
            </div>

            {/* Action Button: Grant or Revoke */}
            {linkedProfile && (
              <button
                onClick={handleToggleSchool}
                disabled={toggleSchoolAccess.isPending}
                className={`min-h-[42px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all w-full ${
                  hasSchoolAccess
                    ? 'bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/40 dark:hover:bg-red-900/40 dark:text-red-300 border border-red-200 dark:border-red-800'
                    : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-md shadow-blue-600/20'
                }`}
              >
                {toggleSchoolAccess.isPending ? (
                  <Spinner className="w-4 h-4" />
                ) : hasSchoolAccess ? (
                  <>
                    <ShieldAlert size={15} />
                    <span>{t('revokeSchoolAccess')}</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={15} />
                    <span>{t('grantSchoolAccess')}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Linked account info */}
        {linkedProfile ? (
          <div className="bg-white/70 dark:bg-gray-900/40 rounded-xl p-3 border border-purple-100 dark:border-purple-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
              <UserCheck size={16} className="text-pink-600 dark:text-pink-400 shrink-0" />
              <span>
                <span className="font-semibold text-gray-800 dark:text-gray-200">{t('linkedAccount')}:</span>{' '}
                {linkedProfile.full_name} ({linkedProfile.role})
              </span>
            </div>
            <span className="text-gray-400 dark:text-gray-500 font-mono text-[11px] truncate">
              ID: {linkedProfile.id}
            </span>
          </div>
        ) : (
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl p-3.5 space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle size={18} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs sm:text-sm">
                <p className="font-semibold text-amber-800 dark:text-amber-300">
                  {t('noLinkedAccount')}
                </p>
                <p className="text-amber-700/80 dark:text-amber-400 text-xs">
                  To allow this employee to log in and manage stock or school, link their login account below.
                </p>
              </div>
            </div>

            {/* Quick link existing profile if available */}
            {unlinkedProfiles.length > 0 && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1 border-t border-amber-200/60 dark:border-amber-800/40">
                <select
                  value={selectedProfileId}
                  onChange={(e) => setSelectedProfileId(e.target.value)}
                  className="input text-xs sm:text-sm py-2 min-h-[40px] flex-1 bg-white dark:bg-gray-800"
                >
                  <option value="">{t('selectAccountToLink')}</option>
                  {unlinkedProfiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.full_name} ({p.role})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleLinkProfile}
                  disabled={!selectedProfileId || linkProfile.isPending}
                  className="btn-action min-h-[40px] text-xs px-3.5 shrink-0"
                >
                  {linkProfile.isPending ? (
                    <Spinner className="w-4 h-4" />
                  ) : (
                    <>
                      <LinkIcon size={14} />
                      <span>{t('linkAccount')}</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Copy employee ID helper */}
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-amber-200/60 dark:border-amber-800/40">
              <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                Employee ID: <span className="font-mono text-gray-700 dark:text-gray-300">{employee.id}</span>
              </span>
              <button
                type="button"
                onClick={handleCopyId}
                className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-700 flex items-center gap-1 shrink-0 p-1 rounded hover:bg-purple-50 dark:hover:bg-purple-950/40"
              >
                {copied ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
                <span>{copied ? 'Copied!' : 'Copy ID'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Month total */}
      <div className="card flex items-center gap-3 border-l-4 border-green-500 p-4">
        <TrendingUp className="text-green-500 shrink-0" size={24} />
        <div className="min-w-0">
          <p className="text-xl sm:text-2xl font-black text-green-700 dark:text-green-400 truncate">ETB {monthTotal.toLocaleString()}</p>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 truncate">{t('thisMonth')}</p>
        </div>
      </div>

      {/* Income history */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="section-title mb-0">{t('dailyIncome')}</h2>
          <Link
            to={`/salon/income/write?employeeId=${id}`}
            className="flex items-center gap-1.5 text-xs sm:text-sm bg-pink-50 hover:bg-pink-100 dark:bg-pink-950/40 text-pink-700 dark:text-pink-300 font-bold px-3 py-1.5 rounded-full transition-colors border border-pink-200 dark:border-pink-800"
          >
            <PenLine size={13} />
            <span>+ {t('writeDailyIncome')}</span>
          </Link>
        </div>
        {income.length === 0
          ? <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-8 font-medium">{t('noData')}</p>
          : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {income.map((i) => (
                <div key={i.id} className="card flex items-center gap-3 p-3">
                  <div className="w-9 h-9 rounded-full bg-pink-100 dark:bg-pink-950/40 flex items-center justify-center shrink-0">
                    <TrendingUp size={14} className="text-pink-600 dark:text-pink-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                      <span className="text-[11px] font-bold text-pink-700 dark:text-pink-300 flex items-center gap-1">
                        <User size={11} className="shrink-0" />
                        <span className="text-gray-500 dark:text-gray-400 font-semibold">Collected by:</span>
                        <span className="font-black text-pink-900 dark:text-pink-200">{employee.full_name}</span>
                      </span>
                    </div>
                    <p className="font-semibold text-sm sm:text-base text-gray-800 dark:text-gray-100">ETB {i.amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{i.date}</p>
                  </div>
                  {i.notes && <p className="text-xs text-gray-500 dark:text-gray-400 max-w-[120px] truncate shrink-0">{i.notes}</p>}
                </div>
              ))}
            </div>
          )
        }
      </div>

      {/* Stock Management Activities */}
      <div className="pt-2">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <Package size={18} className="text-purple-600 dark:text-purple-400" />
            <h2 className="section-title mb-0">{t('stockActivities', 'Stock Management Activities')}</h2>
          </div>
          {hasStockAccess && (
            <span className="text-xs bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 font-bold px-2.5 py-0.5 rounded-full border border-purple-200 dark:border-purple-800">
              {employeeStockTransactions.length} actions
            </span>
          )}
        </div>

        {employeeStockTransactions.length === 0 ? (
          <div className="card p-6 text-center border border-dashed border-gray-200 dark:border-gray-800">
            <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-medium">
              {hasStockAccess
                ? t('noStockActionsYet', 'No stock management activities recorded yet by this employee.')
                : t('noStockAccessDesc', 'This employee does not have stock management access.')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {employeeStockTransactions.map((st) => {
              const rawItem = Array.isArray(st.stock_items) ? st.stock_items[0] : st.stock_items
              const itemName = rawItem?.name || st.itemName || t('stockItem', 'Stock Item')
              const itemUnit = rawItem?.unit || st.itemUnit || 'pcs'
              const actionInfo = parseStockActionInfo(st.notes, st.quantity_added, employee.full_name)
              const dateStr = st.created_at ? st.created_at.split('T')[0] : ''
              const timeStr = st.created_at
                ? new Date(st.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : ''

              return (
                <div
                  key={st.id}
                  className="card flex items-start justify-between gap-3 p-3.5 border border-purple-100 dark:border-purple-900/30"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 flex items-center justify-center shrink-0 mt-0.5 text-purple-700 dark:text-purple-300">
                      <Package size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-purple-700 dark:text-purple-400 flex items-center gap-1 truncate mb-0.5">
                        <User size={11} className="shrink-0" />
                        <span className="font-semibold text-gray-500 dark:text-gray-400">{actionInfo.verb}:</span>
                        <span className="font-black text-purple-900 dark:text-purple-200">{actionInfo.performer}</span>
                      </p>
                      <p className="font-bold text-sm sm:text-base text-gray-900 dark:text-gray-100 truncate">
                        {itemName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {dateStr} {timeStr ? `· ${timeStr}` : ''}
                      </p>
                      {st.notes && (
                        <p className="text-xs text-gray-600 dark:text-gray-300 truncate mt-0.5 font-medium">
                          {st.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <span
                    className={`text-xs font-black px-2.5 py-1 rounded-lg border whitespace-nowrap shrink-0 ${
                      st.quantity_added >= 0
                        ? 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-700'
                        : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                    }`}
                  >
                    {st.quantity_added >= 0 ? `+${st.quantity_added}` : st.quantity_added} {itemUnit}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
