# Setup Google OAuth per Pannello Admin

Guida per configurare Google OAuth mantenendo separata la configurazione dell'app mobile.

## Opzione 1: Condividere la stessa configurazione OAuth (Raccomandato)

### Passo 1: Supabase Dashboard

1. Vai su https://app.supabase.com/project/knivbuaqawmakbegmvvk
2. **Authentication** > **URL Configuration**
3. Aggiungi questi URL alla lista **Redirect URLs** (mantieni quelli esistenti):

```
http://localhost:5173/**
http://localhost:5173/
https://knivbuaqawmakbegmvvk.supabase.co/auth/v1/callback
```

### Passo 2: Google Cloud Console

1. Vai su https://console.cloud.google.com
2. Seleziona il progetto attuale (quello usato per l'app mobile)
3. **APIs & Services** > **Credentials**
4. Clicca sul OAuth 2.0 Client ID esistente
5. Nella sezione **Authorized redirect URIs**, aggiungi:

```
https://knivbuaqawmakbegmvvk.supabase.co/auth/v1/callback
http://localhost:5173
http://localhost:5173/
```

6. Salva

### Passo 3: Testa

1. Vai su http://localhost:5173
2. Clicca "Accedi con Google"
3. Dovresti vedere la schermata di login Google
4. Dopo il login, verrai reindirizzato a http://localhost:5173

---

## Opzione 2: Creare un OAuth Client Separato per il Pannello Admin

Se preferisci tenere separati i client OAuth (app mobile vs pannello admin):

### Passo 1: Crea nuovo OAuth Client

1. Vai su https://console.cloud.google.com
2. **APIs & Services** > **Credentials**
3. **Create Credentials** > **OAuth client ID**
4. Tipo: **Web application**
5. Nome: **La Guida Evangelica - Admin Panel**
6. **Authorized redirect URIs**:
   ```
   https://knivbuaqawmakbegmvvk.supabase.co/auth/v1/callback
   http://localhost:5173
   ```
7. Crea e copia **Client ID** e **Client Secret**

### Passo 2: Aggiorna Supabase

**ATTENZIONE**: Questo sovrascriverà la configurazione esistente. Fallo solo se sei sicuro.

1. Vai su Supabase Dashboard
2. **Authentication** > **Providers** > **Google**
3. Sostituisci con il nuovo Client ID e Client Secret
4. Salva

**Problema**: Questo romperà il login dell'app mobile!

### Soluzione Migliore: Usare Environment Diversi

Crea progetti Supabase separati per:
- Sviluppo/Test
- Produzione App Mobile
- Produzione Admin Panel

Oppure usa l'**Opzione 1** che è la più semplice e funziona per entrambi.

---

## Troubleshooting

### Errore: "redirect_uri_mismatch"

**Causa**: L'URL di redirect non è autorizzato in Google Cloud Console.

**Soluzione**:
1. Verifica che l'URL sia esattamente identico (incluso http/https, porta, trailing slash)
2. Aggiungi l'URL in Google Cloud Console > Credentials
3. Aspetta 5 minuti per la propagazione delle modifiche

### Redirect a Firebase Hosting

**Causa**: Il Site URL in Supabase punta a Firebase.

**Soluzione**:
1. Vai su Supabase Dashboard > Authentication > URL Configuration
2. Cambia **Site URL** da Firebase a:
   - `http://localhost:5173` (per sviluppo)
   - Oppure il tuo dominio di produzione

### Login funziona ma poi vengo reindirizzato a pagina bianca

**Causa**: Il routing non gestisce correttamente il callback OAuth.

**Soluzione**:
Verifica che il router in `src/router/index.js` gestisca il redirect dopo login.

### Come verificare la configurazione

Esegui nella console del browser (F12):

```javascript
// Verifica variabili d'ambiente
console.log('SUPABASE_URL:', import.meta.env.SUPABASE_URL)
console.log('SUPABASE_KEY:', import.meta.env.SUPABASE_KEY?.substring(0, 20) + '...')

// Verifica configurazione Supabase
import { supabase } from './src/lib/supabase'
const { data: { session } } = await supabase.auth.getSession()
console.log('Session:', session)
```

---

## Configurazione Finale Raccomandata

### Google Cloud Console - Authorized redirect URIs:

```
https://knivbuaqawmakbegmvvk.supabase.co/auth/v1/callback
http://localhost:5173
http://localhost:5173/
[Altri URI per app mobile...]
```

### Supabase - Redirect URLs:

```
http://localhost:5173/**
https://your-admin-domain.vercel.app/**
[Altri URL per app mobile...]
```

### Supabase - Site URL:

```
http://localhost:5173
```

Oppure per produzione:
```
https://your-admin-domain.vercel.app
```

---

## Note Importanti

1. **Non rimuovere** gli URL di redirect esistenti per l'app mobile
2. **Aggiungi solo** i nuovi URL necessari per il pannello admin
3. **Testa** prima in locale, poi in produzione
4. **Backup** sempre la configurazione prima di modificarla

---

## Contatti

Per problemi con la configurazione OAuth, contatta:
- Super Admin: scarioti@gmail.com
