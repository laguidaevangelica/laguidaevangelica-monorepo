// Generate SQL migration from gi_comuni.json (ISTAT data with decimal coordinates)
const fs = require('fs');
const path = require('path');

const jsonPath = path.join(__dirname, '..', 'appoggio', 'gi_comuni.json');
const comuni = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

console.log(`📊 Processing ${comuni.length} Italian municipalities from ISTAT data...`);

const geocodingEntries = new Map();
let successCount = 0;
let errorCount = 0;

comuni.forEach((comune, index) => {
  try {
    const cityName = comune.denominazione_ita;
    const province = comune.sigla_provincia;
    const latitude = parseFloat(comune.lat);
    const longitude = parseFloat(comune.lon);

    // Validate data
    if (!cityName || !province) {
      console.warn(`⚠️  Row ${index + 1}: missing city name or province`);
      errorCount++;
      return;
    }

    if (isNaN(latitude) || isNaN(longitude)) {
      console.warn(`⚠️  Row ${index + 1} - ${cityName}: invalid coordinates`);
      errorCount++;
      return;
    }

    // Validate coordinates (Italy bounds approximately)
    if (latitude < 35 || latitude > 48 || longitude < 6 || longitude > 19) {
      console.warn(`⚠️  ${cityName}: coordinates out of Italy bounds (${latitude.toFixed(6)}, ${longitude.toFixed(6)})`);
      errorCount++;
      return;
    }

    // Create city key in the same format used by the app
    const cityKey = `${cityName}, ${province}, Italy`;

    // Store unique entries
    if (!geocodingEntries.has(cityKey)) {
      geocodingEntries.set(cityKey, {
        city_key: cityKey,
        latitude: latitude.toFixed(8),
        longitude: longitude.toFixed(8)
      });
      successCount++;
    }
  } catch (error) {
    console.error(`❌ Error processing row ${index + 1}:`, error.message);
    errorCount++;
  }
});

console.log(`✅ Successfully processed ${successCount} unique cities`);
console.log(`❌ Skipped ${errorCount} invalid entries`);

// Generate SQL INSERT statements
const sqlLines = [
  '-- Populate geocoding_cache with Italian cities coordinates',
  '-- Data source: ISTAT (Istituto Nazionale di Statistica)',
  '-- This pre-populates the cache to avoid API calls for Italian cities',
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
sqlLines.push(`-- Data includes all Italian municipalities (comuni) as of ISTAT registry`);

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

console.log(`\n📍 Cities per province (top 15):`);
Object.entries(provinceCount)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 15)
  .forEach(([province, count]) => {
    console.log(`   ${province}: ${count} cities`);
  });

console.log(`\n✨ Migration ready! Apply it to your Supabase database.`);
