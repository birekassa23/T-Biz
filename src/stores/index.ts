import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Profile } from '../types'

interface AuthState {
  profile: Profile | null
  setProfile: (profile: Profile | null) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      profile: null,
      setProfile: (profile) => set({ profile }),
    }),
    { name: 'tbiz-auth' }
  )
)

interface LocaleState {
  locale: 'en' | 'am'
  setLocale: (locale: 'en' | 'am') => void
}

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: 'en',
      setLocale: (locale) => set({ locale }),
    }),
    { name: 'tbiz-locale' }
  )
)

// ── Theme ────────────────────────────────────────────────
interface ThemeState {
  theme: 'light' | 'dark'
  toggleTheme: () => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      toggleTheme: () => set({ theme: get().theme === 'light' ? 'dark' : 'light' }),
    }),
    { name: 'tbiz-theme' }
  )
)

// ── Font Size / Text Scaling (Accessibility) ─────────────
export type FontSize = 'normal' | 'large' | 'xlarge'

interface FontSizeState {
  fontSize: FontSize
  setFontSize: (fontSize: FontSize) => void
  cycleFontSize: () => void
}

export const useFontSizeStore = create<FontSizeState>()(
  persist(
    (set, get) => ({
      fontSize: 'normal',
      setFontSize: (fontSize) => set({ fontSize }),
      cycleFontSize: () => {
        const current = get().fontSize
        const next: FontSize =
          current === 'normal' ? 'large' :
          current === 'large' ? 'xlarge' : 'normal'
        set({ fontSize: next })
      },
    }),
    { name: 'tbiz-font-size' }
  )
)

