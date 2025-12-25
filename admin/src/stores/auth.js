import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '@/lib/supabase'

export const ROLES = {
  EDITOR: 'EDITOR',
  REGIONALE: 'REGIONALE',
  NAZIONALE: 'NAZIONALE',
  ADMIN: 'ADMIN',
  SADMIN: 'SADMIN'
}

const ROLE_HIERARCHY = {
  [ROLES.EDITOR]: 1,
  [ROLES.REGIONALE]: 2,
  [ROLES.NAZIONALE]: 3,
  [ROLES.ADMIN]: 4,
  [ROLES.SADMIN]: 5
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const profile = ref(null)
  const permissions = ref([])
  const loading = ref(true)

  const role = computed(() => {
    if (!profile.value) return null

    // Super Admin check - hardcoded per scarioti@gmail.com
    if (profile.value.email === 'scarioti@gmail.com') {
      return ROLES.SADMIN
    }

    // Determina il ruolo più alto dai permessi nel pannello admin
    const roles = permissions.value.map(p => p.PERMISSION).filter(Boolean)
    let highestRole = null
    let highestLevel = 0

    roles.forEach(r => {
      const level = ROLE_HIERARCHY[r] || 0
      if (level > highestLevel) {
        highestLevel = level
        highestRole = r
      }
    })

    // Se non ha ruoli specifici ma ha permessi attivi, è almeno un Editor
    return highestRole || (permissions.value.length > 0 ? ROLES.EDITOR : null)
  })

  // Ritorna TUTTE le chiese gestite dall'utente
  // Indipendentemente dal suo ruolo nel pannello admin
  const managedChurches = computed(() => {
    if (!permissions.value.length) return []

    // Filtra solo le chiese attive (EDITOR), escludendo ruoli admin e regioni
    return permissions.value
      .filter(p => p.ACTIVE && p.CHURCH_ID && p.PERMISSION === ROLES.EDITOR)
      .map(p => p.CHURCH_ID)
      .filter((id, index, self) => self.indexOf(id) === index) // Rimuovi duplicati
  })

  // Nuovo computed: restituisce tutti i ruoli dell'utente
  const allRoles = computed(() => {
    if (!profile.value) return []

    const roles = []

    // Super Admin
    if (profile.value.email === 'scarioti@gmail.com') {
      roles.push(ROLES.SADMIN)
    }

    // Estrai tutti i ruoli dai permessi
    const permissionRoles = [...new Set(
      permissions.value
        .map(p => p.PERMISSION)
        .filter(Boolean)
    )]

    roles.push(...permissionRoles)

    return roles
  })

  // Controlla se l'utente ha un ruolo specifico
  const hasRole = (roleToCheck) => {
    return allRoles.value.includes(roleToCheck)
  }

  const managedRegions = computed(() => {
    // Estrai le regioni dai permessi con PERMISSION = REGIONALE
    const regionalPerms = permissions.value.filter(p =>
      p.PERMISSION === ROLES.REGIONALE &&
      p.REGION &&
      p.ACTIVE
    )

    return [...new Set(regionalPerms.map(p => p.REGION))]
  })

  const isSuper = computed(() => role.value === ROLES.SADMIN)
  const isAdmin = computed(() =>
    role.value === ROLES.ADMIN || role.value === ROLES.SADMIN
  )
  const isNational = computed(() =>
    role.value === ROLES.NAZIONALE || isAdmin.value
  )
  const isRegional = computed(() =>
    role.value === ROLES.REGIONALE || isNational.value
  )

  // Verifica se l'utente ha almeno un ruolo assegnato
  const hasAnyRole = computed(() => {
    return role.value !== null
  })

  async function signInWithGoogle() {
    // Usa l'URL corrente per il redirect, per supportare sia sviluppo che produzione
    const redirectTo = `${window.location.origin}/`

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo
      }
    })

    if (error) throw error
    return data
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error

    user.value = null
    profile.value = null
    permissions.value = []
  }

  async function loadUserProfile(userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) throw error
    profile.value = data

    // Carica i permessi
    await loadUserPermissions(userId)
  }

  async function loadUserPermissions(userId) {
    const { data, error } = await supabase
      .from('user_permissions')
      .select('*')
      .eq('USER_ID', userId)
      .eq('ACTIVE', true)

    if (error) throw error
    permissions.value = data || []
  }

  async function initialize() {
    loading.value = true

    try {
      // Se c'è un hash fragment nell'URL (OAuth callback), aspetta un attimo
      // per dare a Supabase il tempo di processare i token
      if (window.location.hash && window.location.hash.includes('access_token')) {
        await new Promise(resolve => setTimeout(resolve, 100))
      }

      const { data: { session } } = await supabase.auth.getSession()

      if (session?.user) {
        user.value = session.user
        await loadUserProfile(session.user.id)
      }

      // Listen for auth changes
      supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          user.value = session.user
          await loadUserProfile(session.user.id)
        } else {
          user.value = null
          profile.value = null
          permissions.value = []
        }
      })
    } catch (error) {
      console.error('Error initializing auth:', error)
    } finally {
      loading.value = false
    }
  }

  function canManageChurch(churchId, churchRegion = null) {
    // Admin e superiori possono gestire tutte le chiese
    if (isNational.value) return true

    // Controlla se la chiesa è tra quelle gestite direttamente dall'utente (EDITOR)
    if (managedChurches.value.includes(churchId)) return true

    // Se è un gestore regionale e abbiamo la regione della chiesa, verifica
    if (managedRegions.value.length > 0 && churchRegion) {
      return managedRegions.value.includes(churchRegion)
    }

    // Se è regionale ma non abbiamo la regione, assumiamo possa gestirla
    // (verrà verificato lato server con RLS)
    if (isRegional.value) return true

    return false
  }

  function canManageRegion(region) {
    // Admin e superiori possono gestire tutte le regioni
    if (isNational.value) return true

    // Gestore regionale può gestire solo le sue regioni
    return managedRegions.value.includes(region)
  }

  function canManageUsers() {
    return isAdmin.value
  }

  function canCreateAdmins() {
    return isSuper.value
  }

  return {
    user,
    profile,
    permissions,
    loading,
    role,
    allRoles,
    hasRole,
    hasAnyRole,
    managedChurches,
    managedRegions,
    isSuper,
    isAdmin,
    isNational,
    isRegional,
    signInWithGoogle,
    signOut,
    initialize,
    loadUserProfile,
    canManageChurch,
    canManageRegion,
    canManageUsers,
    canCreateAdmins
  }
})
