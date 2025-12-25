# La Guida Evangelica - Mobile App (PWA)

App mobile Progressive Web App per cercare chiese evangeliche in Italia.

## Tecnologie Utilizzate

- **Framework**: Vue 3 con Composition API
- **Build Tool**: Vite
- **UI Framework**: Vuetify 3
- **State Management**: Pinia
- **Routing**: Vue Router
- **Backend**: Supabase (già esistente)
- **PWA**: vite-plugin-pwa

## Funzionalità

### Ricerca
- Ricerca per nome, città, provincia e regione
- Ricerca per coordinate in base alla posizione del dispositivo

### Dettaglio Chiesa
- Dettaglio chiesa con informazioni di base
- Metatag già presenti su database supabase
- Aprire mappe con coordinate della chiesa
- Immagine del profilo della chiesa (da implementare storage)

### Gestione Chiesa (per Editor)
- Pulsante per modificare le informazioni della chiesa
- Form per modificare l'immagine del profilo della chiesa
- Aggiunta Metatag in base a quelli disponibili

### Altre Funzionalità
- Le mie chiese (Elenco delle chiese di cui l'utente è editor)
- Contatti App
- Dona al progetto
- Link Utili
- Condividi App
- Login/Logout con Google OAuth

## Struttura del Progetto

```
mobile-app/
├── src/
│   ├── assets/          # Immagini e risorse statiche
│   ├── components/      # Componenti Vue riutilizzabili
│   ├── composables/     # Composables Vue
│   ├── lib/            # Configurazioni (Supabase)
│   ├── plugins/        # Plugin Vue (Vuetify)
│   ├── router/         # Configurazione Vue Router
│   ├── stores/         # Store Pinia (auth, churches)
│   ├── views/          # Pagine dell'app
│   ├── App.vue         # Componente root
│   └── main.js         # Entry point
├── .env                # Variabili d'ambiente (Supabase)
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Setup e Installazione

### Prerequisiti
- Node.js 18+
- npm

### Installazione Dipendenze
```bash
cd mobile-app
npm install
```

### Configurazione Ambiente
Crea un file `.env` nella root del progetto con le seguenti variabili:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Sviluppo
```bash
npm run dev
```

L'app sarà disponibile su `http://localhost:5173`

### Build per Produzione
```bash
npm run build
```

I file ottimizzati saranno generati nella cartella `dist/`

### Preview Build
```bash
npm run preview
```

## PWA Features

L'app è configurata come Progressive Web App con:
- Service Worker per funzionamento offline
- Manifest per installazione su dispositivi
- Icone ottimizzate per diverse dimensioni
- Aggiornamenti automatici

## Design e UI

L'app utilizza Vuetify 3 con un design moderno e accattivante:
- **Colori Principali**: Blu (#2196F3) e varianti
- **Typography**: Material Design con font ottimizzati
- **Icons**: Material Design Icons (@mdi/font)
- **Layout**: Responsive con supporto mobile-first
- **Animazioni**: Transizioni fluide tra le pagine

## Autenticazione

L'autenticazione avviene tramite Google OAuth attraverso Supabase:
- Gli utenti possono accedere con il loro account Google
- I permessi sono gestiti tramite la tabella `user_permissions`
- Solo gli editor autorizzati possono modificare le chiese

## Database Schema

Vedi [docs/schema.md](../admin/docs/schema.md) per il dettaglio dello schema database Supabase.

Tabelle principali:
- `chiese`: Informazioni base delle chiese
- `church_metadata`: Metadati aggiuntivi
- `profiles`: Profili utenti
- `user_permissions`: Permessi utenti per chiese
- `variables`: Variabili disponibili per metadata

## TODO

- [ ] Implementare storage immagini chiese su Supabase Storage
- [ ] Aggiungere ricerca per coordinate geografiche
- [ ] Implementare flusso richiesta amministratore chiesa
- [ ] Aggiungere filtri avanzati nella ricerca
- [ ] Implementare favorites/preferiti
- [ ] Aggiungere condivisione singola chiesa
- [ ] Testing (unit e e2e)
- [ ] Ottimizzazione performance e SEO

## Licenza

Copyright © 2025 La Guida Evangelica
