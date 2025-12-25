# La Guida Evangelica - Progetto Completo

Repository contenente sia il pannello amministrativo che l'app mobile PWA per La Guida Evangelica.

## Struttura del Progetto

Il progetto è organizzato in due cartelle principali:

```
laguidaevangelica/
├── admin/              # Pannello amministrativo
│   ├── src/
│   ├── docs/
│   ├── package.json
│   └── README.md
│
└── mobile-app/         # App mobile PWA
    ├── src/
    ├── package.json
    └── README.md
```

## Admin Panel

Il pannello di amministrazione è utilizzato per gestire:
- Chiese e relative informazioni
- Utenti amministratori e permessi
- Richieste di amministrazione chiese
- Variabili e metadata

**Tecnologie**: Vue 3, Vuetify 3, Supabase

Per maggiori dettagli, vedi [admin/README.md](admin/README.md)

### Avvio Admin
```bash
cd admin
npm install
npm run dev
```

## Mobile App (PWA)

L'app mobile è una Progressive Web App per gli utenti finali con:
- Ricerca chiese per nome, località o posizione geografica
- Visualizzazione dettagli chiesa
- Modifica chiesa (per utenti editor autorizzati)
- Funzionalità offline tramite PWA

**Tecnologie**: Vue 3, Vuetify 3, Pinia, Vue Router, Supabase, PWA

Per maggiori dettagli, vedi [mobile-app/README.md](mobile-app/README.md)

### Avvio Mobile App
```bash
cd mobile-app
npm install
npm run dev
```

## Backend - Supabase

Entrambe le applicazioni utilizzano lo stesso database Supabase.

### Schema Database Principale

- **chiese**: Informazioni base delle chiese
- **church_metadata**: Metadati aggiuntivi per chiese
- **profiles**: Profili utenti
- **user_permissions**: Permessi utenti per gestire chiese
- **church_admin_requests**: Richieste di amministrazione
- **variables**: Variabili disponibili per metadata
- **favorites**: Chiese preferite dagli utenti
- **user_tokens**: Token per notifiche push

### Configurazione

Crea un file `.env` in entrambe le cartelle con:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Autenticazione

L'autenticazione è gestita tramite Supabase Auth con provider Google OAuth.

### Profili Utente (Admin Panel)

- **Gestore Chiesa**: Gestisce solo le chiese assegnate
- **Gestore Regionale**: Gestisce le chiese della propria regione
- **Gestore Nazionale**: Gestisce tutte le chiese
- **Admin**: Può creare gestori
- **Super Admin**: Accesso completo (iniziale: scarioti@gmail.com)

### Permessi (Mobile App)

Gli utenti che accedono all'app mobile possono:
- Visualizzare tutte le chiese (senza login)
- Modificare chiese di cui sono editor (con login)
- Richiedere di diventare amministratori di chiese

## Deployment

### Admin Panel
```bash
cd admin
npm run build
# Deploy dist/ folder su Firebase Hosting o altro servizio
```

### Mobile App (PWA)
```bash
cd mobile-app
npm run build
# Deploy dist/ folder con configurazione PWA
```

## Caratteristiche Principali

### Design Moderno e Accattivante

- **UI Framework**: Vuetify 3 con Material Design
- **Colori**: Palette blu professionale (#2196F3)
- **Icons**: Material Design Icons completo
- **Responsive**: Mobile-first design
- **Animazioni**: Transizioni fluide e naturali

### PWA Features (Mobile App)

- Installabile su dispositivi mobile
- Funzionamento offline con Service Worker
- Aggiornamenti automatici
- App-like experience

### Sicurezza

- Autenticazione Google OAuth
- Row Level Security (RLS) su Supabase
- Validazione permessi lato server
- HTTPS required

## Roadmap

### Admin Panel
- [ ] Dashboard con statistiche
- [ ] Gestione massiva chiese
- [ ] Export/Import dati
- [ ] Log attività amministratori

### Mobile App
- [ ] Storage immagini chiese
- [ ] Ricerca geografica avanzata
- [ ] Sistema favorites
- [ ] Condivisione social
- [ ] Notifiche push
- [ ] Recensioni e rating chiese
- [ ] Mappa interattiva

## Supporto

Per domande o supporto, contattare:
- Email: info@laguidaevangelica.it
- Web: www.laguidaevangelica.it

## Licenza

Copyright © 2025 La Guida Evangelica. Tutti i diritti riservati.
