// Script to convert Italy.xls to JSON format
// Requires xlsx package: npm install xlsx

const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const xlsPath = path.join(__dirname, '..', 'appoggio', 'Italy.xls');
const outputPath = path.join(__dirname, '..', 'appoggio', 'Italy.json');

try {
  // Read the Excel file
  const workbook = XLSX.readFile(xlsPath);

  // Get the first sheet
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  // Convert to JSON
  const data = XLSX.utils.sheet_to_json(worksheet);

  // Save to JSON file
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));

  console.log(`✅ Converted ${data.length} rows`);
  console.log(`📄 Output: ${outputPath}`);
  console.log('\nFirst 3 rows:');
  console.log(JSON.stringify(data.slice(0, 3), null, 2));
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
