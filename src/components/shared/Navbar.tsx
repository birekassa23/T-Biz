import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Menu, X, Globe, LogOut, Home, Users, BookOpen, Music, Scissors, PenLine, Package, BarChart2, History } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuthStore, useLocaleStore } from '../../stores'

export function Navbar() {
  const { t } = useTranslation()
  const { profile, setProfile } = useAuthStore()
  const { locale, setLocale } = useLocaleStore()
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

  const isActive = (path: string) =>
    location.pathname.startsWith(path)
      ? 'text-teal-700 font-semibold'
      : 'text-gray-600 hover:text-teal-700'

  const role = profile?.role

  // ── Link sets per role ─────────────────────────────────
  const ownerLinks = (
    <>
      <Link to="/dashboard"                  onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/dashboard')}`}><Home size={16}/>{t('dashboard')}</Link>
      <Link to="/school/computer/students"   onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/school/computer')}`}><BookOpen size={16}/>{t('computerSchool')}</Link>
      <Link to="/school/music/students"      onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/school/music')}`}><Music size={16}/>{t('musicSchool')}</Link>
      <Link to="/school/history"             onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/school/history')}`}><History size={16}/>{t('schoolHistory')}</Link>
      <Link to="/salon/employees"            onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/salon/employees')}`}><Users size={16}/>{t('employees')}</Link>
      <Link to="/salon/income"               onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/salon/income')}`}><BarChart2 size={16}/>{t('incomeReport')}</Link>
      <Link to="/salon/stock"                onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/salon/stock')}`}><Package size={16}/>{t('stock')}</Link>
      <Link to="/salon/history"              onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/salon/history')}`}><History size={16}/>{t('salonHistory')}</Link>
    </>
  )

  const schoolLinks = (
    <>
      <Link to="/employee-home"              onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/employee-home')}`}><Home size={16}/>{t('home')}</Link>
      <Link to="/school/computer/students"   onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/school/computer')}`}><BookOpen size={16}/>{t('computerSchool')}</Link>
      <Link to="/school/music/students"      onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/school/music')}`}><Music size={16}/>{t('musicSchool')}</Link>
      <Link to="/school/history"             onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/school/history')}`}><History size={16}/>{t('schoolHistory')}</Link>
    </>
  )

  const salonLinks = (
    <>
      <Link to="/employee-home"              onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/employee-home')}`}><Home size={16}/>{t('home')}</Link>
      <Link to="/salon/income/write"         onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/salon/income/write')}`}><PenLine size={16}/>{t('writeDailyIncome')}</Link>
      <Link to="/salon/stock"                onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/salon/stock')}`}><Package size={16}/>{t('stock')}</Link>
      <Link to="/salon/history"              onClick={() => setOpen(false)} className={`flex items-center gap-2 py-2 ${isActive('/salon/history')}`}><History size={16}/>{t('salonHistory')}</Link>
    </>
  )

  const navLinks =
    role === 'owner' ? ownerLinks :
    role === 'school_employee' ? schoolLinks :
    salonLinks

  const roleIcon =
    role === 'owner' ? '👑' :
    role === 'school_employee' ? '🏫' : '💅'

  return (
    <nav className="bg-teal-700 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link to={role === 'owner' ? '/dashboard' : '/employee-home'} className="text-xl font-black tracking-tight">
          T-Biz
        </Link>

        <div className="flex items-center gap-2">
          {/* Language */}
          <button
            onClick={toggleLocale}
            className="flex items-center gap-1 bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors"
          >
            <Globe size={13} />
            {locale === 'en' ? 'አማ' : 'EN'}
          </button>

          {/* Hamburger */}
          <button
            onClick={() => setOpen(!open)}
            className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Dropdown menu */}
      {open && (
        <div className="absolute top-14 right-0 left-0 bg-white shadow-xl border-t z-50">
          <div className="max-w-2xl mx-auto px-4 py-3 space-y-0.5">
            {/* User badge */}
            <div className="flex items-center gap-2 pb-3 mb-2 border-b">
              <span className="text-lg">{roleIcon}</span>
              <div>
                <p className="font-bold text-gray-800 text-sm">{profile?.full_name}</p>
                <p className="text-xs text-gray-400 capitalize">{role?.replace('_', ' ')}</p>
              </div>
            </div>

            {navLinks}

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 py-2 text-red-500 hover:text-red-700 w-full mt-2 border-t pt-3"
            >
              <LogOut size={16} />
              {t('logout')}
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
