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

// ── Accessibility / Eye Care ─────────────────────────────
export type TextSize = 'normal' | 'large' | 'extra-large'

interface AccessibilityState {
  textSize: TextSize
  highContrast: boolean
  boldText: boolean
  setTextSize: (size: TextSize) => void
  setBoldText: (boldText: boolean) => void
  toggleHighContrast: () => void
  toggleBoldText: () => void
}

export const useAccessibilityStore = create<AccessibilityState>()(
  persist(
    (set, get) => ({
      textSize: 'normal', // Default to normal text size
      highContrast: false,
      boldText: false, // Default to normal (NOT bold)
      setTextSize: (textSize) => set({ textSize }),
      setBoldText: (boldText) => set({ boldText }),
      toggleHighContrast: () => set({ highContrast: !get().highContrast }),
      toggleBoldText: () => set({ boldText: !get().boldText }),
    }),
    { name: 'tbiz-accessibility' }
  )
)



