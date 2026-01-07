// Generate SQL migration to populate geocoding_cache with Italian cities
const fs = require('fs');
const path = require('path');

// Read the Italy data
const dataPath = path.join(__dirname, '..', 'appoggio', 'Italy_Foglio1.json');
const cities = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

console.log(`📊 Processing ${cities.length} Italian cities...`);

/**
 * Convert compact coordinate format to decimal degrees
 * Format: DDMMSS (e.g., 452153 = 45°21'53")
 */
function convertToDecimal(compactCoord) {
  const coordStr = String(compactCoord).padStart(6, '0');

  const degrees = parseInt(coordStr.substring(0, 2));
  const minutes = parseInt(coordStr.substring(2, 4));
  const seconds = parseInt(coordStr.substring(4, 6));

  return degrees + (minutes / 60) + (seconds / 3600);
}

// Process cities and create unique entries
const geocodingEntries = new Map();

cities.forEach((city, index) => {
  try {
    const cityName = city['Common ']?.trim();
    const province = city['Province']?.trim();

    if (!cityName || !province) {
      console.warn(`⚠️ Skipping row ${index + 1}: missing city or province`);
      return;
    }

    const latitude = convertToDecimal(city.Latitude);
    const longitude = convertToDecimal(city.Longitude);

    // Validate coordinates (Italy bounds approximately)
    if (latitude < 35 || latitude > 48 || longitude < 6 || longitude > 19) {
      console.warn(`⚠️ Skipping ${cityName}: invalid coordinates (${latitude}, ${longitude})`);
      return;
    }

    // Create city key in the same format used by the app
    const cityKey = `${cityName}, ${province}, Italy`;

    // Store unique entries (in case of duplicates, keep the first)
    if (!geocodingEntries.has(cityKey)) {
      geocodingEntries.set(cityKey, {
        city_key: cityKey,
        latitude: latitude.toFixed(8),
        longitude: longitude.toFixed(8)
      });
    }
  } catch (error) {
    console.error(`❌ Error processing row ${index + 1}:`, error.message);
  }
});

console.log(`✅ Successfully processed ${geocodingEntries.size} unique cities`);

// Generate SQL INSERT statements
const sqlLines = [
  '-- Populate geocoding_cache with Italian cities coordinates',
  '-- This pre-populates the cache to avoid API calls for Italian cities',
  '-- Generated from Italy.xls data',
  '',
  '-- Insert city coordinates in batches',
  'INSERT INTO geocoding_cache (city_key, latitude, longitude)',
  'VALUES'
];

const values = Array.from(geocodingEntries.values()).map(entry =>
  `  ('${entry.city_key.replace(/'/g, "''")}', ${entry.latitude}, ${entry.longitude})`
);

sqlLines.push(values.join(',\n'));
sqlLines.push('ON CONFLICT (city_key) DO NOTHING;');
sqlLines.push('');
sqlLines.push(`-- Total cities inserted: ${geocodingEntries.size}`);

// Write SQL file
const outputPath = path.join(__dirname, '..', 'supabase', 'migrations', 'populate_geocoding_cache.sql');
fs.writeFileSync(outputPath, sqlLines.join('\n'));

console.log(`📄 Generated migration: ${outputPath}`);
console.log(`\n📊 Statistics:`);
console.log(`   Total cities: ${geocodingEntries.size}`);
console.log(`   File size: ${fs.statSync(outputPath).size} bytes`);

// Show some examples
console.log(`\n🔍 Sample entries:`);
const samples = Array.from(geocodingEntries.values()).slice(0, 5);
samples.forEach(entry => {
  console.log(`   ${entry.city_key}: (${entry.latitude}, ${entry.longitude})`);
});
