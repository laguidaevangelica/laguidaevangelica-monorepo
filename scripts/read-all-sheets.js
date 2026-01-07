// Script to read all sheets from Italy.xls
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const xlsPath = path.join(__dirname, '..', 'appoggio', 'Italy.xls');

try {
  // Read the Excel file
  const workbook = XLSX.readFile(xlsPath);

  console.log('📊 Found sheets:', workbook.SheetNames);
  console.log('');

  // Process each sheet
  workbook.SheetNames.forEach((sheetName, index) => {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Sheet ${index + 1}: ${sheetName}`);
    console.log('='.repeat(60));

    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    console.log(`Total rows: ${data.length}`);

    if (data.length > 0) {
      console.log('\nColumn headers:');
      console.log(Object.keys(data[0]));

      console.log('\nFirst 5 rows:');
      console.log(JSON.stringify(data.slice(0, 5), null, 2));

      // Save each sheet to a separate JSON file
      const outputPath = path.join(__dirname, '..', 'appoggio', `Italy_${sheetName}.json`);
      fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
      console.log(`\n✅ Saved to: ${outputPath}`);
    }
  });

} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
