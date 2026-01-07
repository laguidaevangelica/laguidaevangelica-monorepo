import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/lib/supabase'
import { getCitiesFromDatabaseInRadius } from '@/utils/citiesInRadius'
import { getOrFetchCityCoordinates } from '@/utils/geocodingCache'

export const useChurchesStore = defineStore('churches', () => {
  const churches = ref([])
  const currentChurch = ref(null)
  const loading = ref(false)
  const userLocation = ref(null)

  // Note: geocoding uses database cache via geocodingCache utility
  // Note: distance calculation removed for performance optimization

  // Reverse geocode coordinates to get location details
  async function reverseGeocode(latitude, longitude) {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?` +
        `format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'LaGuida Evangelica Mobile App'
          }
        }
      )
      const data = await response.json()
      if (data && data.address) {
        return {
          city: data.address.city || data.address.town || data.address.village || data.address.municipality,
          province: data.address.province || data.address.county || data.address.state_district,
          region: data.address.state || data.address.region,
          country: data.address.country
        }
      }
      return null
    } catch (error) {
      console.error('Reverse geocoding error:', error)
      return null
    }
  }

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

      // If searching by location with radius, first find cities in radius
      if (query.nearLocation && userLocation.value) {
        const { latitude, longitude } = userLocation.value
        const radius = query.radius || 20 // Default 20km
        const location = await reverseGeocode(latitude, longitude)

        // Get all cities within the radius from our database
        // This now uses the geocoding cache automatically
        const citiesInRadius = await getCitiesFromDatabaseInRadius(
          supabase,
          latitude,
          longitude,
          radius,
          location?.region,
          getOrFetchCityCoordinates // Pass the cache function
        )

        if (citiesInRadius.length > 0) {
          // Build OR query for all cities found
          const cityTerms = citiesInRadius.map(city => `CITTA.eq.${city}`)
          queryBuilder = queryBuilder.or(cityTerms.join(','))
        } else {
          // Fallback: search by region if no cities found
          if (location?.region) {
            queryBuilder = queryBuilder.eq('REGIONE', location.region)
          }
        }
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

      const { data, error } = await queryBuilder.limit(500)

      if (error) throw error

      let results = data || []

      // Note: Distance calculation removed for performance optimization
      // Results are already filtered by city radius in the query above

      churches.value = results
      return results
    } catch (error) {
      console.error('Search error:', error)
      throw error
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
