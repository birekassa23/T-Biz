import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, Globe, User } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuthStore, useLocaleStore } from '../stores'
import { Spinner } from '../components/shared/Feedback'
import '../lib/i18n'

const EMAIL_DOMAIN = 'tbiz.app'

interface LoginForm {
  username: string
  password: string
}

export function LoginPage() {
  const { t } = useTranslation()
  const { locale, setLocale } = useLocaleStore()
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
      // Convert username → email (teme123 → teme123@tbiz.app)
      const email = username.includes('@') ? username : `${username.trim().toLowerCase()}@${EMAIL_DOMAIN}`

      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
      if (authError) throw new Error(t('loginError'))

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle()

      if (profileError || !profile) throw new Error(t('profileNotFound'))

      setProfile(profile)
      navigate(profile.role === 'owner' ? '/dashboard' : '/employee-home', { replace: true })
    } catch (e: any) {
      setError(e.message || t('loginError'))
    }
  }

  return (
    <div className="min-h-screen bg-teal-700 flex flex-col items-center justify-center px-4">
      {/* Language toggle */}
      <div className="w-full max-w-sm flex justify-end mb-4">
        <button
          onClick={toggleLocale}
          className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
        >
          <Globe size={15} />
          {locale === 'en' ? 'አማርኛ' : 'English'}
        </button>
      </div>

      {/* Logo */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-20 h-20 bg-white rounded-2xl shadow-xl flex items-center justify-center mb-4">
          <span className="text-4xl font-black text-teal-700">T</span>
        </div>
        <h1 className="text-4xl font-black text-white">T-Biz</h1>
        <p className="text-teal-100 text-sm mt-1">{t('multiInstitutionManager')}</p>
      </div>

      {/* Form card */}
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-5">{t('login')}</h2>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-lg px-3 py-2 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">{t('username')}</label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                className="input pl-9"
                placeholder="teme123"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                {...register('username', { required: true })}
              />
            </div>
          </div>

          <div>
            <label className="label">{t('password')}</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                className="input pr-10"
                placeholder="••••••••"
                {...register('password', { required: true })}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary mt-2">
            {isSubmitting ? <Spinner className="w-5 h-5" /> : t('login')}
          </button>
        </form>
      </div>
    </div>
  )
}
