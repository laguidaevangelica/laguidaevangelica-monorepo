import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '@/lib/supabase'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const session = ref(null)
  const profile = ref(null)
  const userPermissions = ref([])
  const loading = ref(false)

  const isAuthenticated = computed(() => !!session.value)
  const isAdmin = computed(() => profile.value?.is_admin || false)
  const isEditor = computed(() => {
    // User is editor if they are admin OR have editor permission for any church
    return isAdmin.value || userPermissions.value.some(p => p.PERMISSION === 'EDITOR' && p.ACTIVE)
  })

  async function initialize() {
    loading.value = true
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession()
      session.value = currentSession
      user.value = currentSession?.user || null

      if (user.value) {
        await loadProfile()
        await loadUserPermissions()
      }

      // Listen to auth changes
      supabase.auth.onAuthStateChange(async (_event, newSession) => {
        session.value = newSession
        user.value = newSession?.user || null
        if (user.value) {
          await loadProfile()
          await loadUserPermissions()
        } else {
          profile.value = null
          userPermissions.value = []
        }
      })
    } finally {
      loading.value = false
    }
  }

  async function loadProfile() {
    if (!user.value) return

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.value.id)
      .single()

    if (!error && data) {
      profile.value = data
    }
  }

  async function loadUserPermissions() {
    if (!user.value) return

    const { data, error } = await supabase
      .from('user_permissions')
      .select('*')
      .eq('USER_ID', user.value.id)
      .eq('ACTIVE', true)

    if (!error && data) {
      userPermissions.value = data
    }
  }

  async function signIn() {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`
      }
    })

    if (error) {
      console.error('Error signing in:', error)
      throw error
    }

    return data
  }

  async function signOut(router) {
    try {
      // Check if there's actually a session before trying to sign out
      const { data: { session: currentSession } } = await supabase.auth.getSession()

      // Only call Supabase signOut if there's an active session
      if (currentSession) {
        const { error } = await supabase.auth.signOut()
        if (error) {
          console.error('Error signing out:', error)
          // Don't throw error, just log it and continue with cleanup
        }
      }
    } catch (error) {
      console.error('Error checking session:', error)
      // Continue with cleanup anyway
    }

    // Clear local state regardless of session
    user.value = null
    session.value = null
    profile.value = null
    userPermissions.value = []

    // Redirect to login page after logout
    if (router) {
      router.push({ name: 'Login' })
    }
  }

  /**
   * Check if the current user can edit a specific church
   * Conditions:
   * - USER_ID = current user AND PERMISSION=EDITOR AND CHURCH_ID=selected church OR
   * - USER_ID = current user AND PERMISSION=SADMIN OR
   * - USER_ID = current user AND PERMISSION=ADMIN OR
   * - USER_ID = current user AND PERMISSION=NAZIONALE OR
   * - USER_ID = current user AND PERMISSION=REGIONALE AND REGION = church.REGIONE
   */
  function canEditChurch(church) {
    if (!user.value || !church) return false

    return userPermissions.value.some(permission => {
      if (!permission.ACTIVE) return false

      // Super Admin can edit everything
      if (permission.PERMISSION === 'SADMIN') return true

      // Admin can edit everything
      if (permission.PERMISSION === 'ADMIN') return true

      // Nazionale can edit everything
      if (permission.PERMISSION === 'NAZIONALE') return true

      // Editor can edit specific church
      if (permission.PERMISSION === 'EDITOR' && permission.CHURCH_ID === church.ID) return true

      // Regionale can edit churches in their region
      if (permission.PERMISSION === 'REGIONALE' && permission.REGION === church.REGIONE) return true

      return false
    })
  }

  return {
    user,
    session,
    profile,
    userPermissions,
    loading,
    isAuthenticated,
    isAdmin,
    isEditor,
    initialize,
    signIn,
    signOut,
    canEditChurch
  }
})
