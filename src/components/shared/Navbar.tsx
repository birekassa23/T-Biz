import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Menu, X, LogOut, Home, Users, GraduationCap, Package,
  BarChart2, PenLine, BookOpen, Music, Sun, Moon, Settings, Scissors, Crown
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuthStore, useLocaleStore, useThemeStore } from '../../stores'

export function Navbar() {
  const { t, i18n } = useTranslation()
  const { profile, setProfile } = useAuthStore()
  const { locale, setLocale } = useLocaleStore()
  const { theme, toggleTheme } = useThemeStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  const toggleLocale = () => {
    const next = locale === 'en' ? 'am' : 'en'
    setLocale(next)
    i18n.changeLanguage(next)
  }


  const handleLogout = async () => {
    await supabase.auth.signOut()
    setProfile(null)
    navigate('/login', { replace: true })
  }

  const close = () => setOpen(false)
  const at = (path: string) => location.pathname.startsWith(path)

  // Shared link style helpers
  const linkClass = (active: boolean) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl mx-2 text-base transition-colors ${
      active
        ? 'bg-teal-50 text-teal-800 font-bold dark:bg-teal-950/50 dark:text-teal-300'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white font-medium'
    }`

  const subLinkClass = (active: boolean) =>
    `flex items-center gap-3 pl-8 pr-4 py-2.5 rounded-xl mx-2 text-base transition-colors ${
      active
        ? 'bg-teal-50 text-teal-800 font-bold dark:bg-teal-950/50 dark:text-teal-300'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white font-medium'
    }`

  const sectionLabel = (label: string) => (
    <p className="px-4 pt-4 pb-1 text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 select-none">
      {label}
    </p>
  )

  const role = profile?.role

  // ── Owner sidebar — grouped by business section ─────────────────────
  const ownerNav = (
    <div className="py-2">

      {/* Home */}
      <Link to="/dashboard" onClick={close} className={linkClass(at('/dashboard'))}>
        <Home size={17} /> {t('home')}
      </Link>

      {/* ── Yabok School ── */}
      {sectionLabel(t('yabokSchool'))}
      <Link
        to="/school/employees"
        onClick={close}
        className={subLinkClass(at('/school/employees'))}
      >
        <Users size={16} /> {t('employeeManagement')}
      </Link>
      <Link
        to="/school/computer/students"
        onClick={close}
        className={subLinkClass(at('/school/computer') || at('/school/music'))}
      >
        <GraduationCap size={16} /> {t('studentManagement')}
      </Link>
      <Link
        to="/school/stock"
        onClick={close}
        className={subLinkClass(at('/school/stock'))}
      >
        <Package size={16} /> {t('schoolStockSupplies')}
      </Link>
      <Link
        to="/school/history"
        onClick={close}
        className={subLinkClass(at('/school/history'))}
      >
        <BarChart2 size={16} /> {t('report')}
      </Link>

      {/* ── Beauty Salon ── */}
      {sectionLabel(t('beautySalon'))}
      <Link
        to="/salon/employees"
        onClick={close}
        className={subLinkClass(at('/salon/employees'))}
      >
        <Users size={16} /> {t('employeeManagement')}
      </Link>
      <Link
        to="/salon/stock"
        onClick={close}
        className={subLinkClass(at('/salon/stock'))}
      >
        <Package size={16} /> {t('stockManagement')}
      </Link>
      <Link
        to="/salon/history"
        onClick={close}
        className={subLinkClass(at('/salon/history') || at('/salon/income'))}
      >
        <BarChart2 size={16} /> {t('report')}
      </Link>

      {/* ── System / Preferences ── */}
      {sectionLabel(t('settings'))}
      <Link
        to="/settings"
        onClick={close}
        className={subLinkClass(at('/settings'))}
      >
        <Settings size={16} /> {t('settings')}
      </Link>

    </div>
  )

  // ── Employee sidebar — flat list, role-filtered ────────────────────
  const employeeNav = (
    <div className="py-2">
      <Link to="/employee-home" onClick={close} className={linkClass(at('/employee-home'))}>
        <Home size={17} /> {t('home')}
      </Link>

      {role === 'school_employee' && (
        <>
          <Link to="/school/computer/students" onClick={close} className={linkClass(at('/school/computer'))}>
            <BookOpen size={17} /> {t('computerSchool')}
          </Link>
          <Link to="/school/music/students" onClick={close} className={linkClass(at('/school/music'))}>
            <Music size={17} /> {t('musicSchool')}
          </Link>
          <Link to="/school/stock" onClick={close} className={linkClass(at('/school/stock'))}>
            <Package size={17} /> {t('schoolStock')}
          </Link>
        </>
      )}

      {role === 'salon_employee' && (
        <>
          <Link to="/salon/income/write" onClick={close} className={linkClass(at('/salon/income/write'))}>
            <PenLine size={17} /> {t('writeDailyIncome')}
          </Link>
          <Link to="/salon/stock" onClick={close} className={linkClass(at('/salon/stock'))}>
            <Package size={17} />
            <span className="flex-1">{t('stock')}</span>
            {profile?.can_manage_stock && (
              <span className="text-[10px] bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 font-bold px-1.5 py-0.5 rounded-full border border-purple-200 dark:border-purple-800 shrink-0">
                Manager
              </span>
            )}
          </Link>
          <Link to="/salon/history" onClick={close} className={linkClass(at('/salon/history'))}>
            <BarChart2 size={17} /> {t('salonHistory')}
          </Link>

          {profile?.can_manage_school && (
            <>
              {sectionLabel(t('yabokSchool'))}
              <Link
                to="/school"
                onClick={close}
                className={linkClass(location.pathname === '/school')}
              >
                <GraduationCap size={17} /> {t('yabokSchool')}
              </Link>
              <Link
                to="/school/computer/students"
                onClick={close}
                className={linkClass(at('/school/computer') || at('/school/music'))}
              >
                <BookOpen size={17} /> {t('studentManagement')}
              </Link>
              <Link
                to="/school/stock"
                onClick={close}
                className={linkClass(at('/school/stock'))}
              >
                <Package size={17} /> {t('schoolStockSupplies')}
              </Link>
              <Link
                to="/school/history"
                onClick={close}
                className={linkClass(at('/school/history'))}
              >
                <BarChart2 size={17} /> {t('report')}
              </Link>
            </>
          )}
        </>
      )}

      {/* Settings */}
      <Link to="/settings" onClick={close} className={linkClass(at('/settings'))}>
        <Settings size={17} /> {t('settings')}
      </Link>
    </div>
  )

  return (
    <>
      {/* ── Top bar ── */}
      <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40 transition-colors pt-[env(safe-area-inset-top,0px)]">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 min-h-[72px] sm:min-h-[76px] py-1.5 flex items-center justify-between gap-2.5">
          {/* Left: Menu Toggler with User Name at the bottom */}
          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="flex flex-col items-start justify-center py-1.5 px-2 -ml-1 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors min-w-0 text-left group"
          >
            <Menu size={24} className="text-gray-700 dark:text-gray-300 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors" />
            {profile?.full_name && (
              <span className="text-sm sm:text-base font-black text-gray-900 dark:text-gray-100 truncate max-w-[140px] sm:max-w-[220px] flex items-center gap-1.5 mt-2.5 leading-tight tracking-tight">
                <span className="truncate">{profile.full_name}</span>
                {role === 'owner' && <Crown size={15} className="text-amber-500 fill-amber-500/20 shrink-0" />}
                {role === 'school_employee' && (
                  <GraduationCap size={16} className="text-blue-600 dark:text-blue-400 shrink-0" />
                )}
                {role === 'salon_employee' && (
                  <Scissors size={15} className="text-pink-600 dark:text-pink-400 shrink-0" />
                )}
              </span>
            )}
          </button>

          <Link
            to={role === 'owner' ? '/dashboard' : '/employee-home'}
            className="text-2xl font-black tracking-tight text-teal-600 dark:text-teal-400 select-none py-1 shrink-0"
          >
            T-Biz
          </Link>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={toggleLocale}
              aria-label="Toggle language"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-700 dark:text-gray-300 font-black text-base hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              {locale === 'en' ? 'አማ' : 'EN'}
            </button>
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              {theme === 'dark' ? <Sun size={22} /> : <Moon size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* ── Sidebar drawer ── */}
      {open && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={close} />

          {/* Panel */}
          <div className="absolute left-0 top-0 bottom-0 w-72 sm:w-80 max-w-[85vw] bg-white dark:bg-gray-900 shadow-2xl flex flex-col pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)]">

            {/* User header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  role === 'owner'
                    ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                    : role === 'school_employee'
                    ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                    : 'bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300'
                }`}>
                  {role === 'owner' && <Crown size={20} className="text-amber-600 dark:text-amber-400" />}
                  {role === 'school_employee' && <GraduationCap size={20} />}
                  {role === 'salon_employee' && <Scissors size={20} />}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-gray-900 dark:text-gray-100 truncate text-base">{profile?.full_name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 capitalize truncate font-medium">{role?.replace('_', ' ')}</p>
                </div>
              </div>
              <button
                onClick={close}
                aria-label="Close menu"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center -mr-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg transition-colors"
              >
                <X size={22} />
              </button>
            </div>

            {/* Nav */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              {role === 'owner' ? ownerNav : employeeNav}
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-4 min-h-[48px] border-t border-gray-200 dark:border-gray-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors text-base font-semibold w-full text-left"
            >
              <LogOut size={18} /> {t('logout')}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
