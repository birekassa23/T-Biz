import { NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLocaleStore, useAuthStore } from '../../stores'
import { supabase } from '../../lib/supabase'
import {
  Monitor, Music, Scissors, LayoutDashboard,
  LogOut, Globe, Menu, X
} from 'lucide-react'
import { useState } from 'react'

export function Navbar() {
  const { t } = useTranslation()
  const { locale, setLocale } = useLocaleStore()
  const { profile, setProfile } = useAuthStore()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const isOwner = profile?.role === 'owner'

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setProfile(null)
    navigate('/login')
  }

  const toggleLocale = () => {
    const next = locale === 'en' ? 'am' : 'en'
    setLocale(next)
    // i18n language change
    import('../../lib/i18n').then((m) => m.default.changeLanguage(next))
  }

  const ownerLinks = [
    { to: '/dashboard', icon: <LayoutDashboard size={18} />, label: t('dashboard') },
    { to: '/school/computer/students', icon: <Monitor size={18} />, label: t('computerSchool') },
    { to: '/school/music/students', icon: <Music size={18} />, label: t('musicSchool') },
    { to: '/salon/employees', icon: <Scissors size={18} />, label: t('beautySalon') },
  ]

  const employeeLinks = [
    { to: '/employee-home', icon: <LayoutDashboard size={18} />, label: t('dashboard') },
    { to: '/salon/income/write', icon: <Monitor size={18} />, label: t('writeDailyIncome') },
    { to: '/salon/stock', icon: <Scissors size={18} />, label: t('stock') },
  ]

  const links = isOwner ? ownerLinks : employeeLinks

  return (
    <nav className="bg-teal-700 text-white shadow-lg">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <span className="font-bold text-xl tracking-wide">T-Biz</span>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-white/20' : 'hover:bg-white/10'
                  }`
                }
              >
                {l.icon}
                {l.label}
              </NavLink>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleLocale}
              className="flex items-center gap-1 bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-lg text-sm font-medium transition-colors"
            >
              <Globe size={15} />
              {locale === 'en' ? 'አማ' : 'EN'}
            </button>
            <button
              onClick={handleLogout}
              className="hidden md:flex items-center gap-1 bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-lg text-sm transition-colors"
            >
              <LogOut size={15} />
              {t('logout')}
            </button>
            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-1"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-3 space-y-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-white/20' : 'hover:bg-white/10'
                  }`
                }
              >
                {l.icon}
                {l.label}
              </NavLink>
            ))}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 text-sm w-full hover:bg-white/10 rounded-lg"
            >
              <LogOut size={16} />
              {t('logout')}
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}
