import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://jkjpsxldcwftssydfkra.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpranBzeGxkY3dmdHNzeWRma3JhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc2NDkxNjEsImV4cCI6MjEwMzIyNTE2MX0.VP_msYWn4zUG7uKSQ1yXgbfgW4Vjwtvq0saFr1Muiqg'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
