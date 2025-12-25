import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from './auth'

export const useFavoritesStore = defineStore('favorites', () => {
  const favoriteChurches = ref([])
  const favoriteIds = ref(new Set())
  const loading = ref(false)

  const hasFavorites = computed(() => favoriteChurches.value.length > 0)

  /**
   * Load user's favorite churches from Supabase
   */
  async function loadFavorites() {
    const authStore = useAuthStore()

    // If user is not authenticated, try to load from localStorage
    if (!authStore.isAuthenticated) {
      loadFromLocalStorage()
      return
    }

    loading.value = true
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select(`
          ID,
          CHURCH_ID,
          CREATED_AT,
          chiese:CHURCH_ID (
            ID,
            NOME,
            INDIRIZZO,
            CITTA,
            PROVINCIA,
            REGIONE
          )
        `)
        .eq('USER_ID', authStore.user.id)
        .order('CREATED_AT', { ascending: false })

      if (error) throw error

      // Extract churches from the join
      favoriteChurches.value = data.map(fav => ({
        ...fav.chiese,
        FAVORITE_ID: fav.ID,
        FAVORITED_AT: fav.CREATED_AT
      }))

      // Update the Set of IDs for quick lookup
      favoriteIds.value = new Set(favoriteChurches.value.map(c => c.ID))

      // Sync to localStorage as backup
      syncToLocalStorage()
    } catch (error) {
      console.error('Error loading favorites:', error)
      // Fallback to localStorage
      loadFromLocalStorage()
    } finally {
      loading.value = false
    }
  }

  /**
   * Add a church to favorites
   */
  async function addFavorite(church) {
    const authStore = useAuthStore()

    // If user is not authenticated, save to localStorage only
    if (!authStore.isAuthenticated) {
      addToLocalStorage(church)
      return
    }

    loading.value = true
    try {
      const { data, error } = await supabase
        .from('favorites')
        .insert({
          USER_ID: authStore.user.id,
          CHURCH_ID: church.ID
        })
        .select()
        .single()

      if (error) throw error

      // Add to local state
      favoriteChurches.value.unshift({
        ...church,
        FAVORITE_ID: data.ID,
        FAVORITED_AT: data.CREATED_AT
      })
      favoriteIds.value.add(church.ID)

      // Sync to localStorage
      syncToLocalStorage()

      return true
    } catch (error) {
      console.error('Error adding favorite:', error)
      // Fallback to localStorage
      addToLocalStorage(church)
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * Remove a church from favorites
   */
  async function removeFavorite(churchId) {
    const authStore = useAuthStore()

    // If user is not authenticated, remove from localStorage only
    if (!authStore.isAuthenticated) {
      removeFromLocalStorage(churchId)
      return
    }

    loading.value = true
    try {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('USER_ID', authStore.user.id)
        .eq('CHURCH_ID', churchId)

      if (error) throw error

      // Remove from local state
      favoriteChurches.value = favoriteChurches.value.filter(c => c.ID !== churchId)
      favoriteIds.value.delete(churchId)

      // Sync to localStorage
      syncToLocalStorage()

      return true
    } catch (error) {
      console.error('Error removing favorite:', error)
      // Fallback to localStorage
      removeFromLocalStorage(churchId)
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * Check if a church is in favorites
   */
  function isFavorite(churchId) {
    return favoriteIds.value.has(churchId)
  }

  /**
   * Toggle favorite status of a church
   */
  async function toggleFavorite(church) {
    if (isFavorite(church.ID)) {
      await removeFavorite(church.ID)
      return false
    } else {
      await addFavorite(church)
      return true
    }
  }

  /**
   * Sync favorites to localStorage as backup
   */
  function syncToLocalStorage() {
    try {
      localStorage.setItem('favoriteChurches', JSON.stringify(favoriteChurches.value))
    } catch (error) {
      console.error('Error syncing to localStorage:', error)
    }
  }

  /**
   * Load favorites from localStorage
   */
  function loadFromLocalStorage() {
    try {
      const favorites = localStorage.getItem('favoriteChurches')
      if (favorites) {
        favoriteChurches.value = JSON.parse(favorites)
        favoriteIds.value = new Set(favoriteChurches.value.map(c => c.ID))
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error)
    }
  }

  /**
   * Add to localStorage only
   */
  function addToLocalStorage(church) {
    favoriteChurches.value.unshift(church)
    favoriteIds.value.add(church.ID)

    // Keep only last 20
    if (favoriteChurches.value.length > 20) {
      const removed = favoriteChurches.value.pop()
      favoriteIds.value.delete(removed.ID)
    }

    syncToLocalStorage()
  }

  /**
   * Remove from localStorage only
   */
  function removeFromLocalStorage(churchId) {
    favoriteChurches.value = favoriteChurches.value.filter(c => c.ID !== churchId)
    favoriteIds.value.delete(churchId)
    syncToLocalStorage()
  }

  /**
   * Migrate localStorage favorites to Supabase when user logs in
   */
  async function migrateLocalStorageToSupabase() {
    const authStore = useAuthStore()
    if (!authStore.isAuthenticated) return

    const localFavorites = localStorage.getItem('favoriteChurches')
    if (!localFavorites) return

    try {
      const churches = JSON.parse(localFavorites)

      // Get existing favorites from Supabase
      const { data: existingFavorites } = await supabase
        .from('favorites')
        .select('CHURCH_ID')
        .eq('USER_ID', authStore.user.id)

      const existingIds = new Set(existingFavorites?.map(f => f.CHURCH_ID) || [])

      // Insert only new favorites
      const newFavorites = churches
        .filter(church => !existingIds.has(church.ID))
        .map(church => ({
          USER_ID: authStore.user.id,
          CHURCH_ID: church.ID
        }))

      if (newFavorites.length > 0) {
        await supabase
          .from('favorites')
          .insert(newFavorites)
      }

      // Reload favorites from Supabase
      await loadFavorites()
    } catch (error) {
      console.error('Error migrating favorites:', error)
    }
  }

  return {
    favoriteChurches,
    favoriteIds,
    loading,
    hasFavorites,
    loadFavorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
    migrateLocalStorageToSupabase
  }
})
