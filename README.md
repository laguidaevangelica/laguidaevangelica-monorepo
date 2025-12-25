# La Guida Evangelica

Repository monorepo contenente sia il pannello amministrativo che l'app mobile PWA per La Guida Evangelica.

## Struttura del Progetto

```
laguidaevangelica/
├── admin/              # Pannello amministrativo
├── mobile-app/         # App mobile PWA
├── firebase.json       # Configurazione Firebase hosting
├── .firebaserc         # Configurazione progetti Firebase
└── package.json        # Package.json condiviso per gestire entrambi i progetti
```

## Quick Start

### Installazione Iniziale

```bash
# Clona il repository
git clone <repository-url>
cd laguidaevangelica

# Installa tutte le dipendenze (admin + mobile-app)
npm run install:all
```

### Configurazione

Crea un file `.env` in entrambe le cartelle `admin/` e `mobile-app/`:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
```

### Comandi Disponibili

#### Admin Panel
```bash
npm run admin              # Avvia admin in dev mode
npm run admin:build        # Build admin per produzione
npm run admin:preview      # Preview build admin
npm run admin:deploy       # Build e deploy admin su Firebase
```

#### Mobile App
```bash
npm run app                # Avvia mobile app in dev mode
npm run app:build          # Build mobile app per produzione
npm run app:preview        # Preview build mobile app
npm run app:deploy         # Build e deploy mobile app su Firebase
```

#### Utility
```bash
npm run build:all          # Build entrambi i progetti
npm run clean              # Pulisce node_modules e dist di tutti i progetti
```

## Progetti

### Admin Panel

Pannello di amministrazione per la gestione di chiese, utenti e permessi.

**Tecnologie**: Vue 3, Vuetify 3, Supabase, Pinia

Per dettagli completi, vedi [admin/README.md](admin/README.md) (da creare)

**Funzionalità principali**:
- Gestione chiese (CRUD completo)
- Gestione utenti e permessi
- Gestione richieste amministratori
- Sistema di ruoli gerarchico

### Mobile App (PWA)

App mobile Progressive Web App per utenti finali.

**Tecnologie**: Vue 3, Vuetify 3, Pinia, PWA, Supabase

Per dettagli completi, vedi [mobile-app/README.md](mobile-app/README.md)

**Funzionalità principali**:
- Ricerca chiese per nome/località/posizione
- Dettaglio chiese con metadata
- Modifica chiese (per editor autorizzati)
- Offline support (PWA)
- Installabile su dispositivi mobile

## Firebase Hosting

Il progetto è configurato per deploy su Firebase Hosting con due siti separati:

### Configurazione Firebase

Il file `firebase.json` è già configurato per gestire due hosting targets:
- `admin` - Pannello amministrativo
- `app` - Mobile app

### Setup Firebase (Prima volta)

1. Installa Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login a Firebase:
```bash
firebase login
```

3. Visualizza i progetti disponibili:
```bash
firebase projects:list
```

4. Se necessario, configura i target per i siti:
```bash
# Per admin (se non già configurato)
firebase target:apply hosting admin <your-admin-site-name>

# Per mobile app (nuovo sito)
firebase target:apply hosting app <your-app-site-name>
```

### Deploy

```bash
# Deploy solo admin
npm run admin:deploy

# Deploy solo mobile app
npm run app:deploy

# Deploy entrambi
npm run build:all
firebase deploy --only hosting
```

## Database Schema

Il database Supabase è condiviso tra entrambe le applicazioni.

Tabelle principali:
- `chiese` - Informazioni chiese
- `church_metadata` - Metadati chiese
- `profiles` - Profili utenti
- `user_permissions` - Permessi e ruoli
- `church_admin_requests` - Richieste amministrazione
- `variables` - Variabili configurazione metadata
- `favorites` - Chiese preferite (mobile app)
- `user_tokens` - Token notifiche push

Schema completo: [admin/docs/schema.md](admin/docs/schema.md)

## Sviluppo

### Struttura Workspace

Questo progetto usa npm workspaces per gestire entrambe le applicazioni in un'unica repository.

Ogni workspace (`admin` e `mobile-app`) ha:
- Le proprie dipendenze in `package.json`
- La propria cartella `node_modules`
- I propri script di build

### Convenzioni di Codice

- Vue 3 Composition API con `<script setup>`
- Vuetify 3 per componenti UI
- Pinia per state management
- TypeScript opzionale (non configurato)

## Sicurezza

- File `.env` non committati (già in `.gitignore`)
- Autenticazione Google OAuth via Supabase
- Row Level Security (RLS) su database
- Permessi verificati client-side e server-side

## Supporto

- Email: info@laguidaevangelica.it
- Web: www.laguidaevangelica.it

## Licenza

Copyright © 2025 La Guida Evangelica. Tutti i diritti riservati.
