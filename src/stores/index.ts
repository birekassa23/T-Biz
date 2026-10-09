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
  setTextSize: (size: TextSize) => void
  toggleHighContrast: () => void
}

export const useAccessibilityStore = create<AccessibilityState>()(
  persist(
    (set, get) => ({
      textSize: 'large', // Default to large text for the owner
      highContrast: false,
      setTextSize: (textSize) => set({ textSize }),
      toggleHighContrast: () => set({ highContrast: !get().highContrast }),
    }),
    { name: 'tbiz-accessibility' }
  )
)


