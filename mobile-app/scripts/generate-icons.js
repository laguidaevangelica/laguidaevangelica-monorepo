#!/usr/bin/env node

import sharp from 'sharp'
import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const PUBLIC_DIR = join(__dirname, '..', 'public')
const LOGO_PATH = join(PUBLIC_DIR, 'logo.png')
const ORANGE_COLOR = '#F8B022' // Colore arancione dell'app

const sizes = [
  { size: 192, name: 'pwa-192x192.png' },
  { size: 512, name: 'pwa-512x512.png' },
  { size: 180, name: 'apple-touch-icon.png' },
  { size: 32, name: 'favicon-32x32.png' },
  { size: 16, name: 'favicon-16x16.png' }
]

async function generateIcon(size, outputName) {
  const cornerRadius = Math.round(size * 0.15) // 15% di arrotondamento

  // Crea un SVG con sfondo arancione e bordi arrotondati
  const roundedRectSvg = `
    <svg width="${size}" height="${size}">
      <rect x="0" y="0" width="${size}" height="${size}" rx="${cornerRadius}" ry="${cornerRadius}" fill="${ORANGE_COLOR}"/>
    </svg>
  `

  // Ridimensiona il logo mantenendo l'aspect ratio
  const logoSize = Math.round(size * 0.7) // Il logo occupa il 70% dello spazio
  const padding = Math.round((size - logoSize) / 2)

  const logo = await sharp(LOGO_PATH)
    .resize(logoSize, logoSize, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    })
    .toBuffer()

  // Compone l'immagine finale
  const output = await sharp(Buffer.from(roundedRectSvg))
    .composite([
      {
        input: logo,
        top: padding,
        left: padding
      }
    ])
    .png()
    .toFile(join(PUBLIC_DIR, outputName))

  console.log(`✅ Generata: ${outputName} (${size}x${size})`)
}

async function generateFavicon() {
  // Genera anche un favicon.ico combinando diverse dimensioni
  const favicon32 = await sharp(join(PUBLIC_DIR, 'favicon-32x32.png'))
    .toBuffer()

  writeFileSync(join(PUBLIC_DIR, 'favicon.ico'), favicon32)
  console.log(`✅ Generato: favicon.ico`)
}

async function generateMaskedIcon() {
  // Genera un'icona maskable (senza padding per iOS)
  const size = 512
  const roundedRectSvg = `
    <svg width="${size}" height="${size}">
      <rect x="0" y="0" width="${size}" height="${size}" fill="${ORANGE_COLOR}"/>
    </svg>
  `

  const logoSize = Math.round(size * 0.6)
  const padding = Math.round((size - logoSize) / 2)

  const logo = await sharp(LOGO_PATH)
    .resize(logoSize, logoSize, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    })
    .toBuffer()

  await sharp(Buffer.from(roundedRectSvg))
    .composite([
      {
        input: logo,
        top: padding,
        left: padding
      }
    ])
    .png()
    .toFile(join(PUBLIC_DIR, 'masked-icon.png'))

  console.log(`✅ Generata: masked-icon.png (512x512, maskable)`)
}

async function main() {
  console.log('🎨 Generazione icone PWA con sfondo arancione...\n')

  try {
    // Genera tutte le icone
    for (const { size, name } of sizes) {
      await generateIcon(size, name)
    }

    // Genera la favicon
    await generateFavicon()

    // Genera l'icona maskable
    await generateMaskedIcon()

    console.log('\n✨ Tutte le icone sono state generate con successo!')
    console.log(`🎨 Colore sfondo: ${ORANGE_COLOR}`)
    console.log('📱 Bordi arrotondati al 15%')
  } catch (error) {
    console.error('❌ Errore durante la generazione delle icone:', error)
    process.exit(1)
  }
}

main()
