#!/usr/bin/env node

import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const packageJsonPath = join(__dirname, '..', 'package.json')

// Leggi il package.json
const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'))
const currentVersion = packageJson.version

// Parse la versione (formato: MAJOR.MINOR.PATCH)
const [major, minor, patch] = currentVersion.split('.').map(Number)

// Ottieni il tipo di bump dai parametri
const bumpType = process.argv[2] || 'patch'

let newVersion
switch (bumpType) {
  case 'major':
    newVersion = `${major + 1}.0.0`
    break
  case 'minor':
    newVersion = `${major}.${minor + 1}.0`
    break
  case 'patch':
  default:
    newVersion = `${major}.${minor}.${patch + 1}`
    break
}

// Aggiorna il package.json
packageJson.version = newVersion
writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2) + '\n')

// Aggiorna anche il file version.json nella cartella public
const versionJsonPath = join(__dirname, '..', 'public', 'version.json')
const versionJson = {
  version: newVersion
}
writeFileSync(versionJsonPath, JSON.stringify(versionJson, null, 2) + '\n')

console.log(`✅ Versione aggiornata da ${currentVersion} a ${newVersion}`)
console.log(`📦 Cache ID: laguidaevangelica-v${newVersion}`)
console.log(`📄 File version.json aggiornato`)
console.log(`\n🔄 Ricordati di ricompilare l'app con: npm run build`)
