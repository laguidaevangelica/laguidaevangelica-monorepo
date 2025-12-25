# Changelog - Ristrutturazione Monorepo

Data: 12 Dicembre 2025

## Modifiche Effettuate

### 1. Ristrutturazione Progetto in Monorepo

Il progetto è stato ristrutturato da una singola applicazione admin a un monorepo contenente:
- **admin/** - Pannello amministrativo (esistente)
- **mobile-app/** - Nuova app mobile PWA

### 2. Pulizia Root Directory

Rimossi i seguenti file/cartelle dalla root (spostati in `admin/`):
- `src/` → `admin/src/`
- `dist/` → `admin/dist/`
- `docs/` → `admin/docs/`
- `node_modules/` → `admin/node_modules/`
- `index.html` → `admin/index.html`
- `vite.config.js` → `admin/vite.config.js`
- `package-lock.json` (eliminato - verrà rigenerato)

File obsoleti rimossi:
- `migrate-to-vuetify.js`
- `MIGRATION_GUIDE.md`
- `BACKUP_GUIDE.md`
- `BACKUP_CHANGELOG.md`
- `supabase-deploy.md`
- `vercel.json`

### 3. Creazione Mobile App (PWA)

Creata una nuova Progressive Web App in `mobile-app/` con:

#### Struttura
```
mobile-app/
├── src/
│   ├── assets/
│   ├── components/
│   ├── composables/
│   ├── lib/
│   │   └── supabase.js          # Configurazione Supabase
│   ├── plugins/
│   │   └── vuetify.js           # Tema Vuetify personalizzato
│   ├── router/
│   │   └── index.js             # Routes + navigation guards
│   ├── stores/
│   │   ├── auth.js              # Store autenticazione
│   │   └── churches.js          # Store gestione chiese
│   ├── views/
│   │   ├── HomeView.vue         # Home con ricerca
│   │   ├── SearchView.vue       # Ricerca avanzata
│   │   ├── ChurchDetailView.vue # Dettaglio chiesa
│   │   ├── ChurchEditView.vue   # Modifica chiesa (editor)
│   │   ├── MyChurchesView.vue   # Le mie chiese
│   │   ├── LoginView.vue        # Login Google OAuth
│   │   ├── ContactsView.vue     # Contatti
│   │   ├── DonateView.vue       # Donazioni
│   │   └── UsefulLinksView.vue  # Link utili
│   ├── App.vue                  # Root component con nav
│   └── main.js                  # Entry point
├── .env                         # Variabili ambiente
├── package.json
├── vite.config.js               # Configurazione Vite + PWA
└── README.md
```

#### Tecnologie
- Vue 3 + Composition API
- Vuetify 3 (Material Design)
- Pinia (State Management)
- Vue Router
- Supabase (Backend condiviso con admin)
- vite-plugin-pwa (PWA support)

#### Funzionalità Implementate
✅ Ricerca chiese per nome/località/posizione
✅ Dettaglio chiesa con metadata
✅ Modifica chiesa (solo per editor autorizzati)
✅ "Le mie chiese" per utenti editor
✅ Login/Logout con Google OAuth
✅ Pagine informative (Contatti, Dona, Link Utili)
✅ Condivisione app
✅ PWA (Service Worker, Manifest, Offline support)
✅ Design moderno e responsive

### 4. Package.json Condiviso

Creato `package.json` nella root con npm workspaces:

```json
{
  "name": "laguidaevangelica",
  "workspaces": ["admin", "mobile-app"],
  "scripts": {
    "admin": "npm run dev --workspace=admin",
    "admin:build": "npm run build --workspace=admin",
    "admin:deploy": "npm run build --workspace=admin && firebase deploy --only hosting:admin",
    "app": "npm run dev --workspace=mobile-app",
    "app:build": "npm run build --workspace=mobile-app",
    "app:deploy": "npm run build --workspace=mobile-app && firebase deploy --only hosting:app",
    "install:all": "npm install && npm install --workspace=admin && npm install --workspace=mobile-app",
    "build:all": "npm run build --workspace=admin && npm run build --workspace=mobile-app"
  }
}
```

### 5. Configurazione Firebase Hosting

Aggiornato `firebase.json` per supportare due siti separati:

```json
{
  "hosting": [
    {
      "target": "admin",
      "public": "admin/dist",
      ...
    },
    {
      "target": "app",
      "public": "mobile-app/dist",
      ...
    }
  ]
}
```

### 6. Documentazione

Creati/Aggiornati i seguenti documenti:

- **README.md** (root) - Guida completa monorepo
- **mobile-app/README.md** - Documentazione app mobile
- **PROJECT_README.md** - Overview generale progetto
- **FIREBASE_SETUP.md** - Guida configurazione Firebase
- **CHANGELOG_RESTRUCTURE.md** - Questo file

Aggiornato `.gitignore` per il monorepo.

## Comandi Disponibili

### Sviluppo
```bash
npm run admin        # Avvia admin in dev mode
npm run app          # Avvia mobile app in dev mode
```

### Build
```bash
npm run admin:build  # Build admin
npm run app:build    # Build mobile app
npm run build:all    # Build entrambi
```

### Deploy
```bash
npm run admin:deploy # Build e deploy admin su Firebase
npm run app:deploy   # Build e deploy mobile app su Firebase
```

### Utility
```bash
npm run install:all  # Installa dipendenze di tutti i progetti
npm run clean        # Rimuove node_modules e dist
```

## Prossimi Passi

### Configurazione Firebase
1. Creare un nuovo sito Firebase per mobile app:
   ```bash
   firebase hosting:sites:create laguidaevangelica-app
   ```

2. Configurare i target:
   ```bash
   firebase target:apply hosting admin laguidaevangelica-admin
   firebase target:apply hosting app laguidaevangelica-app
   ```

Vedi `FIREBASE_SETUP.md` per istruzioni dettagliate.

### Funzionalità Future Mobile App
- [ ] Storage immagini chiese su Supabase Storage
- [ ] Ricerca geografica avanzata con coordinate
- [ ] Sistema favorites/preferiti
- [ ] Notifiche push
- [ ] Condivisione singola chiesa su social
- [ ] Recensioni e rating chiese
- [ ] Mappa interattiva

### Ottimizzazioni
- [ ] Code splitting per ridurre bundle size
- [ ] Lazy loading delle route
- [ ] Ottimizzazione immagini
- [ ] Testing (unit + e2e)
- [ ] CI/CD pipeline

## Breaking Changes

⚠️ **IMPORTANTE**: La struttura del progetto è cambiata significativamente.

### Per Developer
- I file admin non sono più nella root ma in `admin/`
- Usare i nuovi comandi npm (`npm run admin` invece di `npm run dev`)
- Il deploy richiede configurazione Firebase aggiornata

### Per Deploy
- Admin: `npm run admin:deploy` (invece di `firebase deploy`)
- Mobile App: `npm run app:deploy` (nuovo)
- Configurare Firebase targets prima del primo deploy

## Database

Il database Supabase è condiviso tra admin e mobile app.
Nessuna modifica allo schema è richiesta.

Tabelle utilizzate da entrambe le app:
- `chiese`
- `church_metadata`
- `profiles`
- `user_permissions`
- `variables`

## Note di Migrazione

### Se stavi lavorando su branch esistenti
```bash
# Dopo il pull della ristrutturazione
npm run clean          # Pulisci vecchi node_modules
npm run install:all    # Reinstalla tutte le dipendenze
```

### Variabili d'Ambiente
Copia il file `.env` dalla root sia in `admin/` che in `mobile-app/`:
```bash
cp .env admin/.env
cp .env mobile-app/.env
```

## Supporto

Per domande o problemi con la nuova struttura:
- Consulta `README.md` nella root
- Consulta `FIREBASE_SETUP.md` per configurazione Firebase
- Consulta `mobile-app/README.md` per dettagli app mobile
