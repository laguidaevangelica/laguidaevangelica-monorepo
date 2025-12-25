import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/lib/supabase'

export const useChurchesStore = defineStore('churches', () => {
  const churches = ref([])
  const currentChurch = ref(null)
  const loading = ref(false)
  const userLocation = ref(null)

  async function searchChurches(query) {
    loading.value = true
    try {
      let queryBuilder = supabase
        .from('chiese')
        .select('*')

      if (query.text) {
        queryBuilder = queryBuilder.or(
          `NOME.ilike.%${query.text}%,` +
          `CITTA.ilike.%${query.text}%,` +
          `PROVINCIA.ilike.%${query.text}%,` +
          `REGIONE.ilike.%${query.text}%`
        )
      }

      if (query.regione) {
        queryBuilder = queryBuilder.eq('REGIONE', query.regione)
      }

      if (query.provincia) {
        queryBuilder = queryBuilder.eq('PROVINCIA', query.provincia)
      }

      if (query.citta) {
        queryBuilder = queryBuilder.eq('CITTA', query.citta)
      }

      const { data, error } = await queryBuilder.limit(100)

      if (error) throw error

      churches.value = data || []
      return data
    } finally {
      loading.value = false
    }
  }

  async function getChurchById(id) {
    loading.value = true
    try {
      const { data, error } = await supabase
        .from('chiese')
        .select('*')
        .eq('ID', id)
        .single()

      if (error) throw error

      currentChurch.value = data
      return data
    } finally {
      loading.value = false
    }
  }

  async function getChurchMetadata(churchId) {
    const { data, error } = await supabase
      .from('church_metadata')
      .select(`
        *,
        variables:VAR_ID (
          VAR_NAME,
          CONTEXT,
          TYPE,
          SHOW_IN_GUI
        )
      `)
      .eq('CHURCH_ID', churchId)

    if (error) throw error
    // Filter metadata: SHOW_IN_GUI is true OR VAR_ID = 4 (banner image)
    return (data || []).filter(m => m.variables?.SHOW_IN_GUI === true || m.VAR_ID === 4)
  }

  async function updateChurch(churchId, updates) {
    const { data, error } = await supabase
      .from('chiese')
      .update(updates)
      .eq('ID', churchId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async function updateChurchMetadata(churchId, metadata, userId) {
    // Delete existing metadata
    await supabase
      .from('church_metadata')
      .delete()
      .eq('CHURCH_ID', churchId)

    // Insert new metadata
    const metadataRecords = metadata.map(m => ({
      CHURCH_ID: churchId,
      VAR_ID: m.VAR_ID,
      VAR_VALUE: m.VAR_VALUE,
      CREATED_BY: userId,
      UPDATED_BY: userId
    }))

    const { error } = await supabase
      .from('church_metadata')
      .insert(metadataRecords)

    if (error) throw error
  }

  async function getUserChurches(userId) {
    const { data, error } = await supabase
      .from('user_permissions')
      .select(`
        *,
        chiese:CHURCH_ID (*)
      `)
      .eq('USER_ID', userId)
      .eq('ACTIVE', true)
      .eq('PERMISSION', 'EDITOR')
      .not('CHURCH_ID', 'is', null)

    if (error) throw error
    // Filter out null churches (in case relation didn't resolve)
    return data?.map(p => p.chiese).filter(church => church !== null) || []
  }

  async function requestUserLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported'))
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          userLocation.value = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }
          resolve(userLocation.value)
        },
        (error) => reject(error)
      )
    })
  }

  return {
    churches,
    currentChurch,
    loading,
    userLocation,
    searchChurches,
    getChurchById,
    getChurchMetadata,
    updateChurch,
    updateChurchMetadata,
    getUserChurches,
    requestUserLocation
  }
})
