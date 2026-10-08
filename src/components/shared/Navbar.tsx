import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Menu, X, LogOut, Home, Users, GraduationCap, Package,
  BarChart2, PenLine, BookOpen, Music, Sun, Moon, ALargeSmall
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuthStore, useLocaleStore, useThemeStore, useFontSizeStore } from '../../stores'

export function Navbar() {
  const { t } = useTranslation()
  const { profile, setProfile } = useAuthStore()
  const { locale, setLocale } = useLocaleStore()
  const { theme, toggleTheme } = useThemeStore()
  const { fontSize, setFontSize, cycleFontSize } = useFontSizeStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  const toggleLocale = () => {
    const next = locale === 'en' ? 'am' : 'en'
    setLocale(next)
    import('../../lib/i18n').then((m) => m.default.changeLanguage(next))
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
    `flex items-center gap-3 px-4 py-2.5 rounded-lg mx-2 text-base transition-colors ${
      active
        ? 'bg-teal-50 text-teal-700 font-bold dark:bg-gray-800 dark:text-teal-400'
        : 'text-gray-600 hover:bg-gray-50 hover:text-teal-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white font-medium'
    }`

  const subLinkClass = (active: boolean) =>
    `flex items-center gap-3 pl-8 pr-4 py-2.5 rounded-lg mx-2 text-base transition-colors ${
      active
        ? 'bg-teal-50 text-teal-700 font-bold dark:bg-gray-800 dark:text-teal-400'
        : 'text-gray-600 hover:bg-gray-50 hover:text-teal-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white font-medium'
    }`

  const sectionLabel = (label: string) => (
    <p className="px-4 pt-4 pb-1 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 select-none">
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
      {sectionLabel('Yabok School')}
      <Link
        to="/school/employees"
        onClick={close}
        className={subLinkClass(at('/school/employees'))}
      >
        <Users size={16} /> Employee Management
      </Link>
      <Link
        to="/school/computer/students"
        onClick={close}
        className={subLinkClass(at('/school/computer') || at('/school/music'))}
      >
        <GraduationCap size={16} /> Student Management
      </Link>
      <Link
        to="/school/stock"
        onClick={close}
        className={subLinkClass(at('/school/stock'))}
      >
        <Package size={16} /> School Stock & Supplies
      </Link>

      {/* ── Beauty Salon ── */}
      {sectionLabel('Beauty Salon')}
      <Link
        to="/salon/employees"
        onClick={close}
        className={subLinkClass(at('/salon/employees'))}
      >
        <Users size={16} /> Employee Management
      </Link>
      <Link
        to="/salon/stock"
        onClick={close}
        className={subLinkClass(at('/salon/stock'))}
      >
        <Package size={16} /> Stock Management
      </Link>

      {/* ── Report ── */}
      {sectionLabel('Report')}
      <Link
        to="/school/history"
        onClick={close}
        className={subLinkClass(at('/school/history'))}
      >
        <BarChart2 size={16} /> From Yabok School
      </Link>
      <Link
        to="/salon/history"
        onClick={close}
        className={subLinkClass(at('/salon/history') || at('/salon/income'))}
      >
        <BarChart2 size={16} /> From Beauty Salon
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
            <Package size={17} /> {t('stock')}
          </Link>
          <Link to="/salon/history" onClick={close} className={linkClass(at('/salon/history'))}>
            <BarChart2 size={17} /> {t('salonHistory')}
          </Link>
        </>
      )}
    </div>
  )

  const roleIcon = role === 'owner' ? '👑' : role === 'school_employee' ? '🏫' : '💅'

  return (
    <>
      {/* ── Top bar ── */}
      <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40 transition-colors pt-[env(safe-area-inset-top,0px)]">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center -ml-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <Menu size={24} />
          </button>
          <Link
            to={role === 'owner' ? '/dashboard' : '/employee-home'}
            className="text-xl font-black tracking-tight text-teal-700 dark:text-teal-400 select-none py-1"
          >
            T-Biz
          </Link>
          <div className="flex items-center gap-1">
            {/* Text Size toggle */}
            <button
              onClick={cycleFontSize}
              aria-label={t('textSize')}
              title={fontSize === 'normal' ? t('normalText') : fontSize === 'large' ? t('largeText') : t('xlargeText')}
              className="min-w-[44px] min-h-[44px] px-2 flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors gap-1"
            >
              <ALargeSmall size={20} className="text-teal-700 dark:text-teal-400" />
              <span className="text-xs font-black text-teal-700 dark:text-teal-400">
                {fontSize === 'normal' ? 'A' : fontSize === 'large' ? 'A+' : 'A++'}
              </span>
            </button>
            <button
              onClick={toggleLocale}
              aria-label="Toggle language"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-600 dark:text-gray-300 font-bold text-xs hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              {locale === 'en' ? 'አማ' : 'EN'}
            </button>
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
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
            <div className="p-4 border-b dark:border-gray-800 flex justify-between items-center">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-2xl shrink-0">{roleIcon}</span>
                <div className="min-w-0">
                  <p className="font-bold text-gray-800 dark:text-gray-100 truncate text-base">{profile?.full_name}</p>
                  <p className="text-xs text-gray-500 capitalize truncate">{role?.replace('_', ' ')}</p>
                </div>
              </div>
              <button
                onClick={close}
                aria-label="Close menu"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center -mr-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg"
              >
                <X size={22} />
              </button>
            </div>

            {/* Nav */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              {role === 'owner' ? ownerNav : employeeNav}
            </div>

            {/* Text Size Accessibility Controls */}
            <div className="p-3 mx-2 my-2 bg-gray-50 dark:bg-gray-800/70 rounded-xl border border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2 mb-2 px-1">
                <ALargeSmall size={18} className="text-teal-700 dark:text-teal-400" />
                <span className="text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                  {t('textSize')}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => setFontSize('normal')}
                  className={`py-2 px-1 rounded-lg transition-all min-h-[44px] flex flex-col items-center justify-center ${
                    fontSize === 'normal'
                      ? 'bg-teal-700 text-white font-bold shadow-sm'
                      : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 font-medium'
                  }`}
                >
                  <span className="text-sm font-black">A</span>
                  <span className="text-[11px] leading-tight">{t('normal')}</span>
                </button>
                <button
                  onClick={() => setFontSize('large')}
                  className={`py-2 px-1 rounded-lg transition-all min-h-[44px] flex flex-col items-center justify-center ${
                    fontSize === 'large'
                      ? 'bg-teal-700 text-white font-bold shadow-sm'
                      : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 font-medium'
                  }`}
                >
                  <span className="text-base font-black">A+</span>
                  <span className="text-[11px] leading-tight">{t('large')}</span>
                </button>
                <button
                  onClick={() => setFontSize('xlarge')}
                  className={`py-2 px-1 rounded-lg transition-all min-h-[44px] flex flex-col items-center justify-center ${
                    fontSize === 'xlarge'
                      ? 'bg-teal-700 text-white font-bold shadow-sm'
                      : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 font-medium'
                  }`}
                >
                  <span className="text-lg font-black leading-none">A++</span>
                  <span className="text-[11px] leading-tight">{t('extraLarge')}</span>
                </button>
              </div>
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-4 min-h-[48px] border-t dark:border-gray-800 text-red-500 hover:bg-red-50 dark:hover:bg-gray-800 transition-colors text-base font-semibold w-full text-left"
            >
              <LogOut size={18} /> {t('logout')}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
