# La Guida Evangelica - Admin Panel

Pannello di amministrazione per la gestione delle chiese, utenti e amministratori della piattaforma La Guida Evangelica.

## Tecnologie

- **Vue.js 3** - Framework JavaScript progressivo
- **Vite** - Build tool veloce
- **Supabase** - Backend as a Service (Database PostgreSQL + Autenticazione)
- **PrimeVue** - Libreria UI components
- **Pinia** - State management
- **Vue Router** - Routing

## Funzionalità

### Autenticazione
- Login con Google OAuth
- Sistema di ruoli e permessi multi-livello

### Gestione Chiese
- CRUD completo per le chiese
- Ricerca e filtri avanzati
- Assegnazione amministratori per chiesa
- Gestione metadata chiese

### Gestione Utenti Admin
- Visualizzazione e modifica utenti amministratori
- Sistema di permessi gerarchico:
  - **Super Admin** - Accesso completo (scarioti@gmail.com)
  - **Admin** - Può creare gestori e gestire tutto
  - **Gestore Nazionale** - Può gestire tutte le chiese
  - **Gestore Regionale** - Può gestire chiese della propria regione
  - **Gestore Chiesa** - Può gestire solo le chiese assegnate

### Gestione Richieste Admin
- Approvazione/Rifiuto richieste di amministrazione
- Notifiche per nuove richieste

## Setup Locale

1. Clona il repository
2. Installa le dipendenze:
   ```bash
   npm install
   ```

3. Configura le variabili d'ambiente nel file `.env`:
   ```
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_KEY=your-anon-key
   ```

4. Avvia il server di sviluppo:
   ```bash
   npm run dev
   ```

5. Apri il browser su `http://localhost:5173`

## Build per Produzione

```bash
npm run build
```

Il risultato della build sarà nella cartella `dist/`.

## Deploy su Supabase

### Metodo 1: Supabase CLI

1. Installa Supabase CLI:
   ```bash
   npm install -g supabase
   ```

2. Collega il progetto:
   ```bash
   supabase link --project-ref your-project-ref
   ```

3. Deploy:
   ```bash
   npm run build
   supabase storage upload public dist/ --recursive
   ```

### Metodo 2: Hosting Esterno

Puoi hostare il contenuto della cartella `dist/` su:
- Vercel
- Netlify
- Cloudflare Pages
- GitHub Pages

Assicurati di configurare le variabili d'ambiente `SUPABASE_URL` e `SUPABASE_KEY`.

## Configurazione Supabase

### Autenticazione Google

1. Vai su Supabase Dashboard > Authentication > Providers
2. Abilita Google come provider
3. Configura OAuth con le credenziali Google Cloud Console
4. Aggiungi gli URL di redirect autorizzati

### Database

Lo schema del database è definito in `docs/schema.md`. Assicurati che tutte le tabelle siano create:

- `chiese` - Informazioni chiese
- `profiles` - Profili utenti
- `user_permissions` - Permessi e ruoli
- `church_admin_requests` - Richieste amministrazione
- `church_metadata` - Metadata chiese
- `variables` - Variabili configurazione

### Row Level Security (RLS)

Configura le policy RLS per proteggere i dati:

```sql
-- Esempio policy per chiese
CREATE POLICY "Utenti admin possono leggere chiese"
ON chiese FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);
```

## Struttura Progetto

```
laguidaevangelica-admin/
├── docs/                   # Documentazione
├── src/
│   ├── components/         # Componenti riutilizzabili
│   ├── layouts/           # Layout principali
│   ├── lib/               # Configurazioni (Supabase)
│   ├── router/            # Configurazione routing
│   ├── stores/            # Store Pinia (auth, ecc.)
│   ├── views/             # Pagine/View
│   ├── App.vue            # Componente root
│   ├── main.js            # Entry point
│   └── style.css          # Stili globali
├── .env                    # Variabili d'ambiente (non committare)
├── index.html             # HTML principale
├── package.json           # Dipendenze
└── vite.config.js         # Configurazione Vite
```

## Sviluppo

### Convenzioni di Codice

- Usa Composition API con `<script setup>`
- Preferisci `const` e `let` invece di `var`
- Nomina componenti in PascalCase
- Usa PrimeVue per i componenti UI

### Aggiungere Nuove Pagine

1. Crea il file in `src/views/`
2. Aggiungi la route in `src/router/index.js`
3. Aggiungi il link nella sidebar in `src/layouts/MainLayout.vue`

## Sicurezza

- Non committare mai il file `.env`
- Le chiavi Supabase sono protette da RLS
- L'autenticazione richiede Google OAuth
- I permessi sono verificati sia client-side che server-side

## Supporto

Per problemi o domande, contatta il team di sviluppo.

## Licenza

Proprietario - La Guida Evangelica
