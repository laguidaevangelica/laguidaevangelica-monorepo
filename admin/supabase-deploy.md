# Deploy su Supabase

Guida completa per il deploy del pannello admin su Supabase.

## Prerequisiti

1. Account Supabase attivo
2. Progetto Supabase configurato
3. Database con tabelle create secondo `docs/schema.md`
4. Google OAuth configurato in Supabase

## Opzioni di Deploy

### Opzione 1: Supabase Storage + Edge Functions (Raccomandato)

Supabase non offre hosting nativo per SPA, ma puoi usare il loro Storage per hostare l'app.

#### Step 1: Build del progetto

```bash
npm run build
```

#### Step 2: Upload su Supabase Storage

```bash
# Installa Supabase CLI
npm install -g supabase

# Login
supabase login

# Link al progetto
supabase link --project-ref your-project-ref

# Crea un bucket pubblico chiamato 'admin'
# (Fallo dalla dashboard: Storage > Create bucket > Nome: admin, Public: true)

# Upload dei file
supabase storage upload admin dist/ --recursive
```

#### Step 3: Configura il redirect

L'app sarà accessibile all'URL:
```
https://knivbuaqawmakbegmvvk.supabase.co/storage/v1/object/public/admin/index.html
```

**Nota**: Supabase Storage non gestisce il routing SPA automaticamente. Per una soluzione production-ready, usa le opzioni 2 o 3.

---

### Opzione 2: Vercel (Raccomandato per SPA)

Vercel è ottimale per applicazioni Vue.js e si integra perfettamente con Supabase.

#### Setup

1. Crea un account su [Vercel](https://vercel.com)

2. Installa Vercel CLI:
   ```bash
   npm install -g vercel
   ```

3. Deploy:
   ```bash
   vercel
   ```

4. Configura le variabili d'ambiente su Vercel Dashboard:
   - `SUPABASE_URL`: https://knivbuaqawmakbegmvvk.supabase.co
   - `SUPABASE_KEY`: [la tua anon key]

5. Aggiungi il dominio Vercel agli URL di redirect OAuth in Supabase:
   - Vai su Supabase Dashboard > Authentication > URL Configuration
   - Aggiungi: `https://your-app.vercel.app/**`

#### File di configurazione Vercel

Crea `vercel.json` nella root:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

### Opzione 3: Netlify

1. Crea un account su [Netlify](https://netlify.com)

2. Installa Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```

3. Deploy:
   ```bash
   netlify deploy --prod
   ```

4. Configura le variabili d'ambiente su Netlify Dashboard

5. Crea `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

### Opzione 4: Cloudflare Pages

1. Crea un account su [Cloudflare](https://cloudflare.com)

2. Vai su Pages > Create a project

3. Connetti il repository GitHub

4. Configura:
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: `/`

5. Aggiungi variabili d'ambiente:
   - `SUPABASE_URL`
   - `SUPABASE_KEY`

---

## Configurazione Post-Deploy

### 1. Configura Google OAuth

In Supabase Dashboard > Authentication > Providers > Google:

**Authorized redirect URIs:**
```
https://knivbuaqawmakbegmvvk.supabase.co/auth/v1/callback
https://your-domain.vercel.app/
https://your-domain.vercel.app/**
```

### 2. Configura Site URL

In Supabase Dashboard > Authentication > URL Configuration:

**Site URL:**
```
https://your-domain.vercel.app
```

**Redirect URLs:**
```
https://your-domain.vercel.app/**
```

### 3. Verifica le Policy RLS

Assicurati che le Row Level Security policies siano attive:

```sql
-- Verifica che le policy esistano
SELECT * FROM pg_policies WHERE tablename = 'chiese';
SELECT * FROM pg_policies WHERE tablename = 'profiles';
SELECT * FROM pg_policies WHERE tablename = 'user_permissions';
```

### 4. Crea il Super Admin

Dopo il primo login con scarioti@gmail.com:

```sql
-- Marca l'utente come admin
UPDATE profiles
SET is_admin = true
WHERE email = 'scarioti@gmail.com';
```

---

## Troubleshooting

### Errore: "Invalid redirect URL"

**Soluzione**: Verifica che l'URL sia aggiunto in Supabase Dashboard > Authentication > URL Configuration

### Errore: "CORS policy"

**Soluzione**: Aggiungi il dominio in Supabase Dashboard > API > API Settings > CORS

### Login Google non funziona

**Soluzione**:
1. Verifica le credenziali OAuth in Google Cloud Console
2. Verifica i redirect URIs in Google Cloud Console
3. Verifica la configurazione in Supabase Dashboard

### Routing non funziona (404 su refresh)

**Soluzione**: Assicurati di aver configurato il file di configurazione del tuo hosting (vercel.json, netlify.toml, ecc.)

---

## Monitoraggio

### Logs Supabase

Monitora i logs in Supabase Dashboard > Logs:
- Database logs
- Auth logs
- API logs

### Analytics

Considera l'integrazione con:
- Google Analytics
- Vercel Analytics (se usi Vercel)
- Plausible Analytics

---

## Backup e Sicurezza

### Backup Database

Configura backup automatici in Supabase Dashboard > Database > Backups

### Variabili d'Ambiente

**Mai committare:**
- `.env`
- Chiavi API
- Secrets

**Usa sempre:**
- Variabili d'ambiente del hosting
- Secrets manager per production

### Rate Limiting

Configura rate limiting in Supabase per prevenire abusi:
- Authentication endpoints
- API endpoints

---

## Aggiornamenti

Per aggiornare l'applicazione:

```bash
# Build
npm run build

# Deploy (esempio Vercel)
vercel --prod

# Oppure (esempio Netlify)
netlify deploy --prod
```

---

## Costi Stimati

### Supabase
- **Free tier**: 500MB database, 1GB bandwidth, 50MB storage
- **Pro**: $25/mese - 8GB database, 50GB bandwidth, 100GB storage

### Hosting
- **Vercel**: Free per progetti personali, $20/mese per team
- **Netlify**: Free per progetti personali, $19/mese per pro
- **Cloudflare Pages**: Free fino a 500 builds/mese

**Raccomandazione**: Inizia con Free tier su Vercel + Supabase Free tier
