// Generate SQL migration to populate geocoding_cache with Italian cities from CSV
const fs = require('fs');
const path = require('path');

// Read the CSV file
const csvPath = path.join(__dirname, '..', 'appoggio', 'Italy.csv');
const csvContent = fs.readFileSync(csvPath, 'utf8');

console.log(`📊 Processing Italian cities from CSV...`);

/**
 * Convert compact coordinate format to decimal degrees
 * Format: DDMMSS (e.g., 452153 = 45°21'53")
 * Special cases:
 * - 4 digits: MMSS (e.g., 7464 = 0°74'64" - impossible, must be 7°46'4")
 * - 5 digits: DMMSS (e.g., 75650 = 7°56'50")
 * - 6 digits: DDMMSS (e.g., 452153 = 45°21'53")
 */
function convertToDecimal(compactCoord) {
  let coordStr = String(compactCoord);

  // Determine the format based on length
  let degrees, minutes, seconds;

  if (coordStr.length <= 4) {
    // Format: MMSS (e.g., 7464 = 0°74'64" which is wrong)
    // Interpret as D°MM'SS" where first digit is degrees
    coordStr = coordStr.padStart(4, '0');
    degrees = parseInt(coordStr.substring(0, 1));
    minutes = parseInt(coordStr.substring(1, 3));
    seconds = parseInt(coordStr.substring(3, 5));
  } else if (coordStr.length === 5) {
    // Format: DMMSS (e.g., 75650 = 7°56'50")
    degrees = parseInt(coordStr.substring(0, 1));
    minutes = parseInt(coordStr.substring(1, 3));
    seconds = parseInt(coordStr.substring(3, 5));
  } else {
    // Format: DDMMSS (e.g., 452153 = 45°21'53")
    coordStr = coordStr.padStart(6, '0');
    degrees = parseInt(coordStr.substring(0, 2));
    minutes = parseInt(coordStr.substring(2, 4));
    seconds = parseInt(coordStr.substring(4, 6));
  }

  const decimal = degrees + (minutes / 60) + (seconds / 3600);
  return decimal;
}

// Parse CSV
const lines = csvContent.split('\n');
const geocodingEntries = new Map();

let successCount = 0;
let errorCount = 0;

// Skip header line
for (let i = 1; i < lines.length; i++) {
  const line = lines[i].trim();
  if (!line) continue;

  try {
    const parts = line.split(';');
    if (parts.length < 4) {
      console.warn(`⚠️ Skipping line ${i + 1}: insufficient columns`);
      continue;
    }

    const [latitudeStr, longitudeStr, cityName, province] = parts;

    const latitude = convertToDecimal(latitudeStr);
    const longitude = convertToDecimal(longitudeStr);

    // Validate coordinates (Italy bounds approximately)
    if (latitude < 35 || latitude > 48 || longitude < 6 || longitude > 19) {
      console.warn(`⚠️ Line ${i + 1} - ${cityName}: invalid coordinates (${latitude.toFixed(6)}, ${longitude.toFixed(6)})`);
      errorCount++;
      continue;
    }

    // Create city key in the same format used by the app
    const cityKey = `${cityName.trim()}, ${province.trim()}, Italy`;

    // Store unique entries (in case of duplicates, keep the first)
    if (!geocodingEntries.has(cityKey)) {
      geocodingEntries.set(cityKey, {
        city_key: cityKey,
        latitude: latitude.toFixed(8),
        longitude: longitude.toFixed(8)
      });
      successCount++;
    }
  } catch (error) {
    console.error(`❌ Error processing line ${i + 1}:`, error.message);
    errorCount++;
  }
}

console.log(`✅ Successfully processed ${successCount} unique cities`);
console.log(`❌ Skipped ${errorCount} invalid entries`);

// Generate SQL INSERT statements
const sqlLines = [
  '-- Populate geocoding_cache with Italian cities coordinates',
  '-- This pre-populates the cache to avoid API calls for Italian cities',
  '-- Generated from Italy.csv data',
  '',
  '-- Insert city coordinates',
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

console.log(`\n📄 Generated migration: ${outputPath}`);
console.log(`\n📊 Statistics:`);
console.log(`   Total cities: ${geocodingEntries.size}`);
console.log(`   File size: ${(fs.statSync(outputPath).size / 1024).toFixed(2)} KB`);

// Show some examples
console.log(`\n🔍 Sample entries:`);
const samples = Array.from(geocodingEntries.values()).slice(0, 10);
samples.forEach(entry => {
  console.log(`   ${entry.city_key}: (${entry.latitude}, ${entry.longitude})`);
});

// Group by province
const provinceCount = {};
geocodingEntries.forEach(entry => {
  const province = entry.city_key.split(', ')[1];
  provinceCount[province] = (provinceCount[province] || 0) + 1;
});

console.log(`\n📍 Cities per province (top 10):`);
Object.entries(provinceCount)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 10)
  .forEach(([province, count]) => {
    console.log(`   ${province}: ${count} cities`);
  });
