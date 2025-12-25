# Funzionalità PWA Implementate

## 📱 Progressive Web App (PWA)

L'app mobile è ora completamente configurata come PWA con le seguenti funzionalità:

### 1. Service Worker con Cache Versioning

- **File**: [mobile-app/vite.config.js](mobile-app/vite.config.js)
- **Funzionalità**:
  - Cache automatica con versioning basato su `package.json`
  - Cache ID: `laguidaevangelica-v{version}`
  - Pulizia automatica delle cache obsolete
  - Strategie di cache ottimizzate:
    - **CacheFirst**: Fonts Google, immagini (cache per lungo periodo)
    - **NetworkFirst**: API Supabase (cache breve con fallback)

### 2. Sistema di Versioning

#### Comandi disponibili:

```bash
# Incrementa versione PATCH (1.0.0 -> 1.0.1)
npm run bump

# Incrementa versione MINOR (1.0.0 -> 1.1.0)
npm run bump:minor

# Incrementa versione MAJOR (1.0.0 -> 2.0.0)
npm run bump:major
```

- **File**: [mobile-app/scripts/bump-version.js](mobile-app/scripts/bump-version.js)
- Aggiorna automaticamente `package.json`
- Mostra il nuovo Cache ID
- Ricorda di ricompilare l'app dopo il bump

### 3. Icona Download PWA

- **File**: [mobile-app/src/App.vue](mobile-app/src/App.vue:20-26)
- Mostra un'icona download (mdi-download) nella top bar
- Appare solo se:
  - L'app NON è già installata
  - Il browser supporta l'installazione PWA
- Al click:
  - Mostra il prompt di installazione nativo
  - Nasconde l'icona dopo l'installazione
  - Mostra un messaggio di successo

### 4. Numero Versione nella Sidebar

- **File**: [mobile-app/src/App.vue](mobile-app/src/App.vue:120-130)
- Mostra la versione corrente in fondo alla sidebar
- Formato: `v{version}` (es. v1.0.0)
- Icona informativa (mdi-information-outline)
- Prende automaticamente la versione da `__APP_VERSION__`

### 5. Icone PWA

#### Comando per generare icone:

```bash
cd mobile-app
npm run generate-icons
```

- **File**: [mobile-app/scripts/generate-icons.js](mobile-app/scripts/generate-icons.js)
- **Caratteristiche**:
  - Sfondo arancione (#F8B022)
  - Bordi arrotondati al 15%
  - Logo centrato e ridimensionato
  - Genera tutte le dimensioni necessarie:
    - `pwa-192x192.png` - PWA standard
    - `pwa-512x512.png` - PWA alta risoluzione
    - `apple-touch-icon.png` - iOS (180x180)
    - `favicon-32x32.png` - Browser desktop
    - `favicon-16x16.png` - Browser piccolo
    - `favicon.ico` - Favicon legacy
    - `masked-icon.png` - Icona maskable per iOS

### 6. Manifest PWA

- **File**: [mobile-app/vite.config.js](mobile-app/vite.config.js:78-107)
- Nome: "La Guida Evangelica"
- Nome breve: "La Guida"
- Tema colore: #F8B022 (arancione)
- Display: standalone
- Start URL: /
- Icone ottimizzate per Android e iOS

### 7. Meta Tag HTML

- **File**: [mobile-app/index.html](mobile-app/index.html)
- Meta tag per iOS:
  - `apple-mobile-web-app-capable`
  - `apple-mobile-web-app-status-bar-style`
  - `apple-mobile-web-app-title`
- Meta tag generici:
  - `theme-color`
  - `description`
  - `viewport` con `viewport-fit=cover`

## 🚀 Workflow Consigliato

### Quando fare il bump della versione:

1. **PATCH** (1.0.X): Bug fix, piccole modifiche
2. **MINOR** (1.X.0): Nuove funzionalità, miglioramenti
3. **MAJOR** (X.0.0): Breaking changes, ristrutturazioni

### Processo di deploy:

```bash
# 1. Incrementa la versione
npm run bump

# 2. Genera le icone (se il logo è cambiato)
npm run generate-icons

# 3. Build dell'app
npm run app:build

# 4. Deploy su Firebase
npm run app:deploy
```

## 📊 Strategie di Cache

### Cache-First (lungo periodo)
- Google Fonts: 1 anno
- Immagini: 30 giorni
- File statici: gestiti da Workbox

### Network-First (breve periodo)
- API Supabase: 5 minuti
- Timeout di rete: 10 secondi
- Fallback alla cache se offline

## 🎨 Design delle Icone

- **Colore sfondo**: #F8B022 (arancione dell'app)
- **Logo**: Centrato, occupa il 70% dello spazio
- **Bordi**: Arrotondati al 15% per look moderno
- **Icona maskable**: Logo occupa il 60% (più sicuro per iOS)

## 🔧 File Modificati

1. [mobile-app/vite.config.js](mobile-app/vite.config.js) - Configurazione PWA e versioning
2. [mobile-app/src/App.vue](mobile-app/src/App.vue) - UI per installazione e versione
3. [mobile-app/src/env.d.ts](mobile-app/src/env.d.ts) - Dichiarazione TypeScript
4. [mobile-app/index.html](mobile-app/index.html) - Meta tag PWA
5. [mobile-app/package.json](mobile-app/package.json) - Scripts e dipendenze
6. [mobile-app/scripts/bump-version.js](mobile-app/scripts/bump-version.js) - Script versioning
7. [mobile-app/scripts/generate-icons.js](mobile-app/scripts/generate-icons.js) - Generatore icone

## ✅ Checklist Funzionalità

- [x] Service Worker configurato
- [x] Cache versioning automatico
- [x] Comando `npm run bump`
- [x] Icona download PWA
- [x] Numero versione in sidebar
- [x] Icone PWA generate
- [x] Manifest PWA completo
- [x] Meta tag iOS/Android
- [x] Build e test completati

## 📱 Test

Per testare l'installazione PWA:

1. Avvia l'app in produzione (dopo deploy)
2. Apri con Chrome/Edge su mobile o desktop
3. Cerca l'icona di download nella top bar
4. Clicca per installare
5. L'app apparirà nella home screen
6. Verifica la versione nella sidebar

## 🌐 Browser Support

- ✅ Chrome/Edge (Android, Desktop, iOS)
- ✅ Safari (iOS 11.3+)
- ✅ Firefox (Android)
- ✅ Samsung Internet
- ⚠️ iOS Safari ha limitazioni su alcune funzionalità PWA
