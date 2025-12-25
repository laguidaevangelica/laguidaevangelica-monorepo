# Quick Start Guide

## Installazione

```bash
# Clona il repository
git clone <repository-url>
cd laguidaevangelica

# Installa tutte le dipendenze
npm run install:all
```

## Configurazione

Copia il file `.env` in entrambe le cartelle:

```bash
cp .env admin/.env
cp .env mobile-app/.env
```

Verifica che contengano:
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
```

## Sviluppo

### Admin Panel
```bash
npm run admin              # Avvia in dev mode su http://localhost:5173
npm run admin:build        # Build per produzione
npm run admin:preview      # Preview della build
```

### Mobile App
```bash
npm run app                # Avvia in dev mode su http://localhost:5173
npm run app:build          # Build per produzione
npm run app:preview        # Preview della build
```

### Entrambi
```bash
npm run build:all          # Build admin + mobile app
```

## Deploy Firebase

### Prima volta - Configurazione

```bash
# Installa Firebase CLI (se non l'hai già)
npm install -g firebase-tools

# Login
firebase login

# Visualizza progetti
firebase projects:list

# Crea sito per mobile app (solo la prima volta)
firebase hosting:sites:create laguidaevangelica-app

# Configura i target (solo la prima volta)
firebase target:apply hosting admin laguidaevangelica-admin
firebase target:apply hosting app laguidaevangelica-app

# Verifica configurazione
firebase target:list
```

Vedi [FIREBASE_SETUP.md](FIREBASE_SETUP.md) per dettagli completi.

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

## Utility

```bash
# Pulisci node_modules e dist
npm run clean

# Reinstalla tutto
npm run install:all
```

## Struttura Progetto

```
laguidaevangelica/
├── admin/              # Pannello amministrativo
│   ├── src/
│   ├── package.json
│   └── ...
├── mobile-app/         # App mobile PWA
│   ├── src/
│   ├── package.json
│   └── ...
├── firebase.json       # Config Firebase (2 siti)
├── package.json        # Package condiviso (workspaces)
└── README.md          # Documentazione completa
```

## URL Sviluppo

Quando avvii in dev mode:
- Admin: http://localhost:5173
- Mobile App: http://localhost:5173

**Nota**: Non puoi avviarli contemporaneamente sulla stessa porta. Avviane uno per volta o modifica la porta in `vite.config.js`.

## URL Produzione (dopo deploy)

- Admin: https://laguidaevangelica-admin.web.app
- Mobile App: https://laguidaevangelica-app.web.app

## Problemi Comuni

### "No hosting target found"
```bash
firebase target:list           # Verifica configurazione
firebase target:apply hosting admin laguidaevangelica-admin
firebase target:apply hosting app laguidaevangelica-app
```

### "ENOENT: no such file or directory, open '.env'"
```bash
# Copia .env nelle sottocartelle
cp .env admin/.env
cp .env mobile-app/.env
```

### Port già in uso
```bash
# Killare il processo sulla porta 5173
# Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:5173 | xargs kill -9
```

### Build fallita
```bash
# Pulisci e reinstalla
npm run clean
npm run install:all
npm run build:all
```

## Documentazione Completa

- [README.md](README.md) - Documentazione completa monorepo
- [FIREBASE_SETUP.md](FIREBASE_SETUP.md) - Configurazione Firebase
- [mobile-app/README.md](mobile-app/README.md) - Documentazione mobile app
- [CHANGELOG_RESTRUCTURE.md](CHANGELOG_RESTRUCTURE.md) - Changelog ristrutturazione

## Supporto

- Email: info@laguidaevangelica.it
- Web: www.laguidaevangelica.it
