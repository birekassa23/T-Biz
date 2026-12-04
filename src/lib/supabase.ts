import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://jkjpsxldcwftssydfkra.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpranBzeGxkY3dmdHNzeWRma3JhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc2NDkxNjEsImV4cCI6MjEwMzIyNTE2MX0.VP_msYWn4zUG7uKSQ1yXgbfgW4Vjwtvq0saFr1Muiqg'

if (import.meta.env.DEV && (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY)) {
  console.warn('[T-Biz] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY not set in .env; using fallback project configuration.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
