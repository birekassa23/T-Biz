import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Menu, X, LogOut, Home, Users, GraduationCap, Package,
  BarChart2, PenLine, BookOpen, Music, Sun, Moon
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuthStore, useLocaleStore, useThemeStore } from '../../stores'

export function Navbar() {
  const { t } = useTranslation()
  const { profile, setProfile } = useAuthStore()
  const { locale, setLocale } = useLocaleStore()
  const { theme, toggleTheme } = useThemeStore()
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
    `flex items-center gap-3 px-4 py-2.5 rounded-lg mx-2 text-sm transition-colors ${
      active
        ? 'bg-teal-50 text-teal-700 font-semibold dark:bg-gray-800 dark:text-teal-400'
        : 'text-gray-600 hover:bg-gray-50 hover:text-teal-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white'
    }`

  const subLinkClass = (active: boolean) =>
    `flex items-center gap-3 pl-8 pr-4 py-2 rounded-lg mx-2 text-sm transition-colors ${
      active
        ? 'bg-teal-50 text-teal-700 font-semibold dark:bg-gray-800 dark:text-teal-400'
        : 'text-gray-500 hover:bg-gray-50 hover:text-teal-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white'
    }`

  const sectionLabel = (label: string) => (
    <p className="px-4 pt-4 pb-1 text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 select-none">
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
      <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40 transition-colors">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={() => setOpen(true)} className="p-2 -ml-2 text-gray-600 dark:text-gray-300">
            <Menu size={24} />
          </button>
          <Link
            to={role === 'owner' ? '/dashboard' : '/employee-home'}
            className="text-xl font-black tracking-tight text-teal-700 dark:text-teal-400"
          >
            T-Biz
          </Link>
          <div className="flex items-center gap-1">
            <button onClick={toggleLocale} className="p-2 text-gray-600 dark:text-gray-300 font-bold text-xs">
              {locale === 'en' ? 'አማ' : 'EN'}
            </button>
            <button onClick={toggleTheme} className="p-2 text-gray-600 dark:text-gray-300">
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
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white dark:bg-gray-900 shadow-2xl flex flex-col">

            {/* User header */}
            <div className="p-4 border-b dark:border-gray-800 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{roleIcon}</span>
                <div>
                  <p className="font-bold text-gray-800 dark:text-gray-100">{profile?.full_name}</p>
                  <p className="text-xs text-gray-500 capitalize">{role?.replace('_', ' ')}</p>
                </div>
              </div>
              <button onClick={close}>
                <X size={22} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" />
              </button>
            </div>

            {/* Nav */}
            <div className="flex-1 overflow-y-auto">
              {role === 'owner' ? ownerNav : employeeNav}
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-5 border-t dark:border-gray-800 text-red-500 hover:bg-red-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium"
            >
              <LogOut size={17} /> {t('logout')}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
