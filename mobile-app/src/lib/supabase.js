import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Debug log (rimuovere dopo il test)
console.log('Environment variables:', {
  url: supabaseUrl,
  key: supabaseAnonKey ? 'PRESENT' : 'MISSING'
})

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase configuration missing. Please check your .env file.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
