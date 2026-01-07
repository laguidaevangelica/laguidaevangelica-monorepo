/**
 * Utilities for finding Italian cities within a given radius
 * This approach is more efficient than geocoding each church individually
 */

// Calculate distance between two GPS coordinates using Haversine formula
export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371 // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c // Distance in km
}

// Calculate bounding box for a given radius
// This creates a square around the center point
export function getBoundingBox(latitude, longitude, radiusKm) {
  const R = 6371 // Earth's radius in km

  // Calculate lat/lon deltas
  const latDelta = (radiusKm / R) * (180 / Math.PI)
  const lonDelta = (radiusKm / (R * Math.cos(latitude * Math.PI / 180))) * (180 / Math.PI)

  return {
    minLat: latitude - latDelta,
    maxLat: latitude + latDelta,
    minLon: longitude - lonDelta,
    maxLon: longitude + lonDelta
  }
}

/**
 * Gets cities within a radius using Nominatim API
 * This function finds all cities/towns within the specified radius
 *
 * @param {number} latitude - Center point latitude
 * @param {number} longitude - Center point longitude
 * @param {number} radiusKm - Search radius in kilometers
 * @returns {Promise<Array>} Array of city names within the radius
 */
export async function getCitiesInRadius(latitude, longitude, radiusKm) {
  try {
    const bbox = getBoundingBox(latitude, longitude, radiusKm)

    // Query Nominatim for cities/towns within the bounding box
    // We use viewbox to prioritize results within this area
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?` +
      `format=json` +
      `&addressdetails=1` +
      `&limit=50` +
      `&viewbox=${bbox.minLon},${bbox.maxLat},${bbox.maxLon},${bbox.minLat}` +
      `&bounded=1` +
      `&countrycodes=it` +
      `&featuretype=settlement`, // Only cities, towns, villages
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

    // Extract city names and filter by actual distance
    const cities = new Set()

    for (const place of data) {
      if (place.lat && place.lon) {
        const distance = calculateDistance(
          latitude,
          longitude,
          parseFloat(place.lat),
          parseFloat(place.lon)
        )

        // Only include if within actual radius (not just bounding box)
        if (distance <= radiusKm) {
          // Extract city name from address details
          const cityName = place.address?.city ||
                          place.address?.town ||
                          place.address?.village ||
                          place.address?.municipality ||
                          place.name

          if (cityName) {
            cities.add(cityName)
          }
        }
      }
    }

    return Array.from(cities)
  } catch (error) {
    console.error('Error getting cities in radius:', error)
    return []
  }
}

/**
 * Get unique cities from churches table within a region, filtered by distance
 * Uses geocoding cache to minimize API calls
 *
 * @param {object} supabase - Supabase client
 * @param {number} latitude - Center point latitude
 * @param {number} longitude - Center point longitude
 * @param {number} radiusKm - Search radius in kilometers
 * @param {string} region - Region name to narrow down the search
 * @param {function} getOrFetchCityCoordinates - Function to get city coordinates (with cache)
 * @returns {Promise<Array>} Array of city names within the radius
 */
export async function getCitiesFromDatabaseInRadius(supabase, latitude, longitude, radiusKm, region, getOrFetchCityCoordinates) {
  try {
    // Step 1: Get all unique cities in the region from the churches database
    let query = supabase
      .from('chiese')
      .select('CITTA, PROVINCIA')

    if (region) {
      query = query.eq('REGIONE', region)
    }

    const { data, error } = await query

    if (error) throw error

    // Get unique city+province combinations
    const uniqueCityProvinces = [...new Set(
      data
        .filter(church => church.CITTA && church.PROVINCIA)
        .map(church => `${church.CITTA}|${church.PROVINCIA}`)
    )]

    console.log(`Found ${uniqueCityProvinces.length} unique cities in region`)

    // Step 2: For each unique city, get coordinates (from cache or API)
    const citiesInRadius = []

    for (const cityProvince of uniqueCityProvinces) {
      const [city, province] = cityProvince.split('|')
      const cityKey = `${city}, ${province}, Italy`

      try {
        // This function will check cache first, then fetch if needed
        const coords = await getOrFetchCityCoordinates(cityKey)

        if (coords) {
          const distance = calculateDistance(
            latitude,
            longitude,
            coords.lat,
            coords.lon
          )

          if (distance <= radiusKm) {
            citiesInRadius.push(city)
          }
        }
      } catch (error) {
        console.error(`Error processing city ${city}:`, error)
      }
    }

    console.log(`Found ${citiesInRadius.length} cities within ${radiusKm}km radius`)
    return citiesInRadius
  } catch (error) {
    console.error('Error getting cities from database:', error)
    return []
  }
}
