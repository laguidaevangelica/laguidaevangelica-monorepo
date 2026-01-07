/**
 * Geocoding cache utilities
 * Uses Supabase table to cache city coordinates and reduce API calls
 */

import { supabase } from '@/lib/supabase'

/**
 * Get coordinates from cache or fetch from OpenStreetMap and cache
 *
 * @param {string} cityKey - City identifier (e.g., "Rome, RM, Italy")
 * @returns {Promise<{lat: number, lon: number}|null>}
 */
export async function getOrFetchCityCoordinates(cityKey) {
  try {
    // Step 1: Check cache first
    const { data: cached, error: cacheError } = await supabase
      .from('geocoding_cache')
      .select('latitude, longitude')
      .eq('city_key', cityKey)
      .single()

    if (!cacheError && cached) {
      // Cache hit!
      return {
        lat: parseFloat(cached.latitude),
        lon: parseFloat(cached.longitude)
      }
    }

    // Step 2: Cache miss - fetch from OpenStreetMap
    console.log(`Geocoding ${cityKey} (not in cache)...`)

    // Add delay to respect rate limits (1 request per second)
    await new Promise(resolve => setTimeout(resolve, 1100))

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?` +
      `format=json&q=${encodeURIComponent(cityKey)}&limit=1`,
      {
        headers: {
          'User-Agent': 'LaGuida Evangelica Mobile App'
        }
      }
    )

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()

    if (data && data.length > 0) {
      const coords = {
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon)
      }

      // Step 3: Save to cache for future use
      await saveCityToCache(cityKey, coords.lat, coords.lon)

      return coords
    }

    return null
  } catch (error) {
    console.error(`Error geocoding ${cityKey}:`, error)
    return null
  }
}

/**
 * Save city coordinates to cache
 *
 * @param {string} cityKey - City identifier
 * @param {number} latitude - Latitude coordinate
 * @param {number} longitude - Longitude coordinate
 */
async function saveCityToCache(cityKey, latitude, longitude) {
  try {
    const { error } = await supabase
      .from('geocoding_cache')
      .insert({
        city_key: cityKey,
        latitude,
        longitude
      })

    if (error) {
      // Ignore duplicate key errors (race condition if multiple users query same city)
      if (!error.message.includes('duplicate') && !error.code === '23505') {
        console.error('Error saving to geocoding cache:', error)
      }
    } else {
      console.log(`Cached coordinates for ${cityKey}`)
    }
  } catch (error) {
    console.error('Error saving to geocoding cache:', error)
  }
}

/**
 * Get multiple cities from cache in batch
 * Returns only cached cities, doesn't fetch missing ones
 *
 * @param {string[]} cityKeys - Array of city identifiers
 * @returns {Promise<Map<string, {lat: number, lon: number}>>}
 */
export async function getCachedCities(cityKeys) {
  try {
    const { data, error } = await supabase
      .from('geocoding_cache')
      .select('city_key, latitude, longitude')
      .in('city_key', cityKeys)

    if (error) throw error

    // Convert to Map for easy lookup
    const cachedMap = new Map()

    if (data) {
      data.forEach(item => {
        cachedMap.set(item.city_key, {
          lat: parseFloat(item.latitude),
          lon: parseFloat(item.longitude)
        })
      })
    }

    return cachedMap
  } catch (error) {
    console.error('Error getting cached cities:', error)
    return new Map()
  }
}

/**
 * Batch geocode cities that are not in cache
 * This is more efficient than geocoding one by one
 *
 * @param {string[]} cityKeys - Array of city identifiers
 * @returns {Promise<Map<string, {lat: number, lon: number}>>}
 */
export async function batchGeocodeWithCache(cityKeys) {
  // Step 1: Get all cached cities
  const cachedCities = await getCachedCities(cityKeys)

  // Step 2: Find which cities are missing from cache
  const missingCities = cityKeys.filter(key => !cachedCities.has(key))

  console.log(`Geocoding: ${cachedCities.size} from cache, ${missingCities.length} to fetch`)

  // Step 3: Fetch missing cities from API
  for (const cityKey of missingCities) {
    const coords = await getOrFetchCityCoordinates(cityKey)
    if (coords) {
      cachedCities.set(cityKey, coords)
    }
  }

  return cachedCities
}
