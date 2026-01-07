# Guida Rapida Setup Firebase (API v1)

Questa è una guida veloce per configurare Firebase Cloud Messaging API v1.

## Step 1: Ottenere Credenziali Firebase

### A. VAPID Key (per la Web App)

1. Vai su [Firebase Console](https://console.firebase.google.com/)
2. Seleziona il tuo progetto
3. **⚙️ → Project Settings → Cloud Messaging**
4. Nella sezione **Web configuration**:
   - Clicca su **Generate key pair** (se non già fatto)
   - Copia la **chiave pubblica** (inizia con `B...`)
   - Salva questa chiave, la userai in `.env` come `VITE_FIREBASE_VAPID_KEY`

### B. Service Account JSON (per l'Edge Function)

1. Sempre in **Project Settings**, vai alla tab **Service Accounts**
2. Clicca su **Generate New Private Key**
3. Conferma e scarica il file JSON
4. **IMPORTANTE**: NON committare questo file su Git!

Il file JSON scaricato conterrà qualcosa del genere:

```json
{
  "type": "service_account",
  "project_id": "la-guida-evangelica",
  "private_key_id": "abc123...",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASC...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@la-guida-evangelica.iam.gserviceaccount.com",
  "client_id": "123456789",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-xxxxx%40la-guida-evangelica.iam.gserviceaccount.com"
}
```

## Step 2: Configurare Supabase

1. Vai su Supabase Dashboard
2. **Project Settings → Edge Functions**
3. Clicca su **Add new secret**
4. Nome: `FIREBASE_SERVICE_ACCOUNT`
5. Valore: Copia e incolla **TUTTO** il contenuto del JSON scaricato
   - Assicurati di copiare dall'inizio `{` fino alla fine `}`
   - Mantieni tutti i caratteri speciali, newline (`\n`), etc.

## Step 3: Configurare Mobile App

Crea il file `mobile-app/.env`:

```env
# Supabase
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Firebase - Credenziali dall'app web Firebase
VITE_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
VITE_FIREBASE_AUTH_DOMAIN=la-guida-evangelica.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=la-guida-evangelica
VITE_FIREBASE_STORAGE_BUCKET=la-guida-evangelica.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
VITE_FIREBASE_VAPID_KEY=BXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

## Step 4: Aggiornare Service Worker

Modifica `mobile-app/public/firebase-messaging-sw.js`:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "la-guida-evangelica.firebaseapp.com",
  projectId: "la-guida-evangelica",
  storageBucket: "la-guida-evangelica.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456"
}
```

## Step 5: Deploy Edge Function

### Metodo A: Dashboard Supabase (Senza CLI)

1. Vai su Supabase Dashboard → **Edge Functions**
2. Clicca su **Create a new function**
3. Nome: `send-notification`
4. Copia il contenuto di `supabase/functions/send-notification/index.ts`
5. Incollalo nell'editor online
6. Clicca su **Deploy**

### Metodo B: Con Supabase CLI

```bash
# Installa CLI
npm install -g supabase

# Login a Supabase
supabase login

# Collega il progetto
supabase link --project-ref your-project-ref

# Deploy della funzione
supabase functions deploy send-notification
```

Vedi [INSTALL_SUPABASE_CLI.md](INSTALL_SUPABASE_CLI.md) per istruzioni dettagliate.

## Verifica Configurazione

### Checklist:
- [ ] VAPID key ottenuta e configurata in `.env`
- [ ] Service Account JSON scaricato
- [ ] Service Account JSON configurato in Supabase Edge Functions
- [ ] File `.env` della mobile app creato e compilato
- [ ] `firebase-messaging-sw.js` aggiornato con config
- [ ] Script SQL eseguito in Supabase
- [ ] Edge Function deployata

## Troubleshooting

### "FIREBASE_SERVICE_ACCOUNT not configured"
- Verifica di aver configurato la variabile in Supabase Edge Functions
- Assicurati di aver incollato l'intero JSON, non solo una parte

### "Invalid service account"
- Il JSON potrebbe essere malformato
- Prova a validare il JSON con un tool online prima di incollarlo
- Assicurati di non aver aggiunto spazi extra o rimosso caratteri

### "Permission denied"
- Verifica che l'API FCM sia abilitata in Google Cloud Console
- Vai su: https://console.cloud.google.com/apis/library/fcm.googleapis.com
- Seleziona il progetto Firebase
- Clicca su "Enable"

## Note Importanti

- L'Edge Function usa **OAuth2** per autenticarsi con Firebase
- Genera un JWT firmato con la private key del Service Account
- Il token OAuth2 è valido per 1 ora e viene rigenerato automaticamente
- Questa è l'API **raccomandata** da Firebase e non verrà deprecata
