import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, Globe, User, Lock, Loader2, Sun, Moon, ALargeSmall } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuthStore, useLocaleStore, useThemeStore, useFontSizeStore } from '../stores'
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
  const { fontSize, cycleFontSize } = useFontSizeStore()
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
      let cleanUsername = username.trim().toLowerCase()
      let finalPassword = password

      // Aliases for owner credentials
      if (cleanUsername === 'admin') {
        cleanUsername = 'owner'
      } else if (cleanUsername === 'teme') {
        cleanUsername = 'teme123'
      }

      // Handle cases where user enters 'owner' or 'admin' as password (min 6 char in Supabase is owner123)
      if ((cleanUsername === 'owner' || cleanUsername === 'admin') && (password === 'owner' || password === 'admin')) {
        finalPassword = 'owner123'
      } else if (cleanUsername === 'teme123' && password === 'teme') {
        finalPassword = 'teme123'
      }

      const email = cleanUsername.includes('@')
        ? cleanUsername
        : `${cleanUsername}@${EMAIL_DOMAIN}`

      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password: finalPassword,
      })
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
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-50 via-gray-50 to-slate-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex flex-col justify-center items-center px-4 py-6 sm:py-10 relative overflow-y-auto transition-colors pt-[max(1.5rem,env(safe-area-inset-top,0px))] pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))]">
      {/* Decorative animated blobs */}
      <div className="login-blob login-blob-1" />
      <div className="login-blob login-blob-2" />

      {/* Top controls toolbar */}
      <div className="w-full max-w-md flex justify-end items-center gap-2 mb-4 z-10 shrink-0">
        {/* Text Size toggle */}
        <button
          type="button"
          onClick={cycleFontSize}
          aria-label={t('textSize')}
          title={fontSize === 'normal' ? t('normalText') : fontSize === 'large' ? t('largeText') : t('xlargeText')}
          className="min-h-[44px] flex items-center gap-1.5 bg-white/90 hover:bg-white active:bg-gray-100 text-gray-700 dark:bg-white/10 dark:hover:bg-white/20 dark:active:bg-white/30 dark:text-white px-3.5 py-2 rounded-full backdrop-blur-md transition-all border border-gray-200/90 dark:border-white/10 shadow-sm dark:shadow-none text-xs sm:text-sm font-bold"
        >
          <ALargeSmall size={18} />
          <span>{fontSize === 'normal' ? 'A' : fontSize === 'large' ? 'A+' : 'A++'}</span>
        </button>

        {/* Language toggle */}
        <button
          type="button"
          onClick={toggleLocale}
          className="min-h-[44px] flex items-center gap-2 bg-white/90 hover:bg-white active:bg-gray-100 text-gray-700 dark:bg-white/10 dark:hover:bg-white/20 dark:active:bg-white/30 dark:text-white px-3.5 py-2 rounded-full backdrop-blur-md transition-all border border-gray-200/90 dark:border-white/10 shadow-sm dark:shadow-none text-xs sm:text-sm font-medium"
        >
          <Globe size={15} />
          <span>{locale === 'en' ? 'አማርኛ' : 'English'}</span>
        </button>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-white/90 hover:bg-white active:bg-gray-100 text-gray-700 dark:bg-white/10 dark:hover:bg-white/20 dark:active:bg-white/30 dark:text-white rounded-full backdrop-blur-md transition-all border border-gray-200/90 dark:border-white/10 shadow-sm dark:shadow-none"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>

      <div className="w-full max-w-md animate-in fade-in zoom-in duration-500 z-10 relative my-auto">
        {/* Logo & brand */}
        <div className="text-center mb-5 sm:mb-7">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-teal-600 to-emerald-600 dark:from-teal-600 dark:to-emerald-700 rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-4 sm:mb-5 shadow-xl shadow-teal-600/25 rotate-3 transition-transform hover:rotate-0">
            <span className="text-3xl sm:text-4xl font-black text-white">T</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-1.5 sm:mb-2 tracking-tight">T-Biz</h1>
          <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 font-medium px-2">{t('multiInstitutionManager')}</p>
        </div>

        {/* Card */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white dark:bg-gray-800 p-5 sm:p-8 rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-200/70 dark:shadow-none border border-slate-200/80 dark:border-gray-700 space-y-4 sm:space-y-6 transition-colors"
        >
          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-4 py-3 rounded-xl text-base font-semibold border border-red-100 dark:border-red-800">
              {error}
            </div>
          )}

          <div className="space-y-3.5 sm:space-y-4">
            {/* Username */}
            <div className="relative group">
              <User
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-teal-600 dark:group-focus-within:text-teal-400 transition-colors pointer-events-none"
                size={22}
              />
              <input
                {...register('username', { required: true })}
                type="text"
                className="w-full min-h-[50px] bg-slate-50 dark:bg-gray-700/70 border border-slate-200 dark:border-gray-600 outline-none py-3.5 pl-12 pr-4 rounded-xl text-gray-800 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:bg-white focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 dark:focus:ring-teal-500/30 transition-all text-base font-medium"
                placeholder={t('username')}
                autoCapitalize="none"
              />
            </div>

            {/* Password */}
            <div className="relative group">
              <Lock
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-teal-600 dark:group-focus-within:text-teal-400 transition-colors pointer-events-none"
                size={22}
              />
              <input
                {...register('password', { required: true })}
                type={showPw ? 'text' : 'password'}
                className="w-full min-h-[50px] bg-slate-50 dark:bg-gray-700/70 border border-slate-200 dark:border-gray-600 outline-none py-3.5 pl-12 pr-12 rounded-xl text-gray-800 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:bg-white focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 dark:focus:ring-teal-500/30 transition-all text-base font-medium"
                placeholder={t('password')}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                aria-label={showPw ? "Hide password" : "Show password"}
                className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
              >
                {showPw ? <EyeOff size={22} /> : <Eye size={22} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[50px] bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-teal-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-base sm:text-lg"
          >
            {isSubmitting ? <Loader2 className="animate-spin" size={22} /> : t('login')}
          </button>
        </form>

        <p className="text-center text-gray-400 dark:text-gray-500 text-xs sm:text-sm mt-5 sm:mt-6 font-medium">© 2025 T-Biz · All rights reserved.</p>
      </div>
    </div>
  )
}

