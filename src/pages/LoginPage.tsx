import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, Globe, User, Lock, Loader2, Sun, Moon } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuthStore, useLocaleStore, useThemeStore } from '../stores'
import '../lib/i18n'

const EMAIL_DOMAIN = 'tbiz.app'

interface LoginForm {
  username: string
  password: string
}

export function LoginPage() {
  const { t } = useTranslation()
  const { locale, setLocale } = useLocaleStore()
  const { theme, toggleTheme } = useThemeStore()
  const { setProfile } = useAuthStore()
  const navigate = useNavigate()
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<LoginForm>()

  const toggleLocale = () => {
    const next = locale === 'en' ? 'am' : 'en'
    setLocale(next)
    import('../lib/i18n').then((m) => m.default.changeLanguage(next))
  }

  const onSubmit = async ({ username, password }: LoginForm) => {
    setError('')
    try {
      const email = username.includes('@') ? username : `${username.trim().toLowerCase()}@${EMAIL_DOMAIN}`
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
      if (authError) throw new Error(t('loginError'))

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle()

      if (profileError || !profile) throw new Error(t('profileNotFound'))

      // ── Active check for school employees ────────────────────────────
      if (profile.role === 'school_employee') {
        if (!profile.school_employee_id) {
          await supabase.auth.signOut()
          throw new Error('Account not linked to an employee record. Contact the manager.')
        }
        const { data: emp } = await supabase
          .from('school_employees')
          .select('is_active')
          .eq('id', profile.school_employee_id)
          .single()
        if (emp && !emp.is_active) {
          await supabase.auth.signOut()
          throw new Error('Your account has been deactivated. Contact the manager.')
        }
      }

      // ── Active check for salon employees ─────────────────────────────
      if (profile.role === 'salon_employee' && profile.employee_id) {
        const { data: emp } = await supabase
          .from('employees')
          .select('is_active')
          .eq('id', profile.employee_id)
          .single()
        if (emp && !emp.is_active) {
          await supabase.auth.signOut()
          throw new Error('Your account has been deactivated. Contact the manager.')
        }
      }

      setProfile(profile)
      navigate(profile.role === 'owner' ? '/dashboard' : '/employee-home', { replace: true })
    } catch (e: any) {
      setError(e.message || t('loginError'))
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-600 to-emerald-800 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4 relative overflow-hidden transition-colors">
      {/* Decorative animated blobs */}
      <div className="login-blob login-blob-1" />
      <div className="login-blob login-blob-2" />

      {/* Top-right controls */}
      <div className="absolute top-6 right-6 z-10 flex items-center gap-2">
        {/* Language toggle */}
        <button onClick={toggleLocale} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full backdrop-blur-md transition-all border border-white/10">
          <Globe size={14} />
          <span className="text-sm font-medium">{locale === 'en' ? 'አማርኛ' : 'English'}</span>
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="flex items-center justify-center w-9 h-9 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md transition-all border border-white/10"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      <div className="w-full max-w-md animate-in fade-in zoom-in duration-500 z-10 relative">
        {/* Logo & brand */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-white dark:bg-gray-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-teal-900/50 rotate-3 transition-colors">
            <span className="text-4xl font-black text-teal-700 dark:text-teal-400">T</span>
          </div>
          <h1 className="text-4xl font-black text-white mb-2">T-Biz</h1>
          <p className="text-teal-100/80 dark:text-gray-400 font-medium">{t('multiInstitutionManager')}</p>
        </div>

        {/* Card */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-2xl space-y-6 transition-colors"
        >
          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-4 py-3 rounded-xl text-sm font-medium border border-red-100 dark:border-red-800">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {/* Username */}
            <div className="relative group">
              <User
                className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-teal-600 dark:group-focus-within:text-teal-400 transition-colors"
                size={20}
              />
              <input
                {...register('username', { required: true })}
                type="text"
                className="w-full bg-gray-50 dark:bg-gray-700 border-none outline-none py-3.5 pl-12 pr-4 rounded-xl text-gray-800 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-teal-500/30 dark:focus:ring-teal-500/40 transition-all"
                placeholder={t('username')}
                autoCapitalize="none"
              />
            </div>

            {/* Password */}
            <div className="relative group">
              <Lock
                className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-teal-600 dark:group-focus-within:text-teal-400 transition-colors"
                size={20}
              />
              <input
                {...register('password', { required: true })}
                type={showPw ? 'text' : 'password'}
                className="w-full bg-gray-50 dark:bg-gray-700 border-none outline-none py-3.5 pl-12 pr-12 rounded-xl text-gray-800 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-teal-500/30 dark:focus:ring-teal-500/40 transition-all"
                placeholder={t('password')}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-4 top-3.5 text-gray-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
              >
                {showPw ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-teal-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : t('login')}
          </button>
        </form>

        <p className="text-center text-teal-100/50 dark:text-gray-600 text-xs mt-6">© 2025 T-Biz · All rights reserved.</p>
      </div>
    </div>
  )
}

