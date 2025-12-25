import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.SUPABASE_URL
// Preferisci la nuova Secret Key, fallback alla legacy Service Role Key
const supabaseAdminKey = import.meta.env.SUPABASE_SECRET_KEY || import.meta.env.SUPABASE_SERVICE_ROLE_KEY

// Client admin con secret/service_role key - da usare SOLO per operazioni privilegiate
// come backup/restore completo, gestione utenti auth, ecc.
//
// Nuova modalità (consigliata): usa SUPABASE_SECRET_KEY
// Legacy (ancora supportata): usa SUPABASE_SERVICE_ROLE_KEY
export const supabaseAdmin = supabaseAdminKey
  ? createClient(supabaseUrl, supabaseAdminKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  : null

// Verifica se il client admin è disponibile
export function isAdminAvailable() {
  return supabaseAdmin !== null
}

// Verifica quale tipo di chiave è configurata
export function getAdminKeyType() {
  if (import.meta.env.SUPABASE_SECRET_KEY) {
    return 'secret' // Nuova modalità
  } else if (import.meta.env.SUPABASE_SERVICE_ROLE_KEY) {
    return 'service_role' // Legacy
  }
  return null
}
