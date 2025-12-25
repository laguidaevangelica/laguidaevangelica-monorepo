# Configurazione Variabili d'Ambiente

## File .env Richiesti

Questo progetto richiede file `.env` separati per admin e mobile-app:

```
laguidaevangelica/
├── admin/.env          # Variabili per pannello admin
└── mobile-app/.env     # Variabili per mobile app
```

## Variabili Necessarie

### Mobile App (.env minimo)

Il file `mobile-app/.env` richiede **solo** queste due variabili:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Admin Panel (.env completo)

Il pannello admin usa più variabili:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_anon_key
SUPABASE_SECRET_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

## Setup Rapido

### Opzione 1: Copia da Template

Se hai già il file `.env` nella root:

```bash
# Crea .env per mobile app (solo variabili necessarie)
cat > mobile-app/.env << 'EOF'
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
EOF

# Copia .env completo per admin
cp .env admin/.env
```

### Opzione 2: Crea Manualmente

1. Crea `mobile-app/.env` con le 2 variabili necessarie
2. Crea `admin/.env` con tutte le variabili

## Differenze tra le Variabili

### SUPABASE_ANON_KEY vs SUPABASE_KEY

- **SUPABASE_ANON_KEY**: Usata dalla mobile app (nome standard Supabase)
- **SUPABASE_KEY**: Usata dall'admin (nome legacy, stesso valore)

Entrambe contengono la stessa chiave pubblica "anon" di Supabase, sicura per il client-side.

### SUPABASE_SERVICE_ROLE_KEY

⚠️ **ATTENZIONE**: Questa è una chiave segreta con privilegi elevati.
- ❌ NON usare mai nel client-side
- ✅ Solo per operazioni server-side nell'admin
- 🔒 Mantenere segreta e non committare

## Prefissi Vite

Vite espone solo le variabili con determinati prefissi:

- `mobile-app/vite.config.js`: usa prefisso `SUPABASE_`
- `admin/vite.config.js`: usa prefisso `SUPABASE_`

Quindi solo le variabili che iniziano con `SUPABASE_` saranno accessibili via `import.meta.env`.

## Verifica Configurazione

### Mobile App

```bash
# Avvia l'app
npm run app

# Se vedi l'errore "supabaseKey is required"
# Verifica che mobile-app/.env esista e contenga SUPABASE_ANON_KEY
cat mobile-app/.env
```

### Admin

```bash
# Avvia l'admin
npm run admin

# Verifica connessione Supabase
# Dovresti poter fare login con Google
```

## Troubleshooting

### Errore: "supabaseKey is required"

**Causa**: `mobile-app/.env` non ha `SUPABASE_ANON_KEY`

**Soluzione**:
```bash
echo "SUPABASE_ANON_KEY=your_supabase_anon_key" >> mobile-app/.env
```

Poi riavvia il server dev.

### Variabili non Caricate

Se le variabili non vengono caricate:

1. Verifica che il file `.env` sia nella cartella corretta
2. Riavvia completamente il server dev (Ctrl+C e riavvia)
3. Verifica che le variabili abbiano il prefisso corretto (`SUPABASE_`)

### File .env non Trovato

```bash
# Verifica se i file esistono
ls -la admin/.env
ls -la mobile-app/.env

# Se mancano, creali
# Vedi "Setup Rapido" sopra
```

## Sicurezza

✅ **File .env già nel .gitignore**
```gitignore
# .gitignore contiene:
.env
admin/.env
mobile-app/.env
```

❌ **NON committare mai i file .env**

✅ **Chiavi pubbliche** (SUPABASE_ANON_KEY):
- Sicure per il client-side
- Protette da Row Level Security (RLS) su Supabase

❌ **Chiavi segrete** (SERVICE_ROLE_KEY):
- Solo per server-side
- Mai esporre nel client

## Note

- Il file `.env` nella root del progetto è obsoleto dopo la ristrutturazione
- Ogni app (admin e mobile-app) ha il suo `.env` separato
- Le chiavi Supabase sono le stesse per entrambe le app (stesso progetto Supabase)
