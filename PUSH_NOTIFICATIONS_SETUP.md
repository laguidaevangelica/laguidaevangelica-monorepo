# Setup Push Notifications - La Guida Evangelica

Questa guida spiega come configurare il sistema di push notifications per l'app mobile.

## Panoramica

Il sistema di push notifications utilizza:
- **Firebase Cloud Messaging (FCM)** per l'invio delle notifiche
- **Supabase** per il database e le Edge Functions
- **Service Worker** per gestire le notifiche in background

## Prerequisiti

- Account Firebase (console.firebase.google.com)
- Progetto Supabase configurato
- Supabase CLI installato per il deploy delle Edge Functions

## 1. Configurazione Firebase

### 1.1 Creare un Progetto Firebase

1. Vai su [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuovo progetto o usa uno esistente
3. Aggiungi un'app Web al progetto:
   - Clicca su "Aggiungi app" > "Web"
   - Registra l'app con un nome (es. "La Guida Evangelica")
   - **NON** configurare Firebase Hosting

### 1.2 Ottenere le Credenziali Firebase

Dopo aver registrato l'app, otterrai un oggetto di configurazione simile a questo:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc..."
};
```

### 1.3 Configurare Cloud Messaging

1. Nella Firebase Console, vai su **Project Settings** (icona ingranaggio)
2. Vai alla tab **Cloud Messaging**
3. In "Web configuration":
   - Genera una coppia di chiavi Web Push (VAPID key)
   - Copia la **chiave pubblica** (inizia con `B...`)
4. Vai alla tab **Service Accounts**:
   - Clicca su **Generate New Private Key**
   - Conferma e scarica il file JSON
   - **IMPORTANTE**: Conserva questo file in modo sicuro!

## 2. Configurazione Supabase

### 2.1 Creare le Tabelle

Esegui lo script SQL nel tuo database Supabase:

```bash
# Vai nella Dashboard di Supabase > SQL Editor
# Incolla e esegui il contenuto del file:
supabase-notifications-setup.sql
```

Questo creerà le seguenti tabelle:
- `fcm_tokens` - Memorizza i token FCM degli utenti
- `notifications` - Notifiche create dagli admin
- `notification_deliveries` - Traccia l'invio delle notifiche

### 2.2 Configurare le Variabili d'Ambiente Supabase

Nel pannello Supabase:

1. Vai su **Project Settings** > **Edge Functions**
2. Aggiungi la seguente variabile d'ambiente:

**Nome**: `FIREBASE_SERVICE_ACCOUNT`
**Valore**: Incolla **tutto il contenuto** del file JSON scaricato al punto 1.3

Esempio del JSON:
```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com",
  ...
}
```

⚠️ **ATTENZIONE**: Incolla l'intero JSON, non solo una parte!

## 3. Configurazione Mobile App

### 3.1 File di Configurazione Firebase

Aggiorna il file `mobile-app/public/firebase-messaging-sw.js` con la tua configurazione Firebase:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
}
```

### 3.2 File .env della Mobile App

Crea il file `mobile-app/.env` partendo da `.env.example`:

```bash
cd mobile-app
cp .env.example .env
```

Compila con i tuoi valori:

```env
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key

# Firebase
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc...
VITE_FIREBASE_VAPID_KEY=B... (la chiave pubblica VAPID)
```

## 4. Deploy Edge Function

### 4.1 Installare Supabase CLI

Se non l'hai già fatto:

```bash
npm install -g supabase
```

### 4.2 Login a Supabase

```bash
supabase login
```

### 4.3 Collegare il Progetto

```bash
supabase link --project-ref your-project-ref
```

Il `project-ref` lo trovi nell'URL del tuo progetto Supabase.

### 4.4 Deploy della Funzione

```bash
supabase functions deploy send-notification
```

Verifica che la funzione sia stata deployata correttamente nella dashboard Supabase sotto **Edge Functions**.

## 5. Testare il Sistema

### 5.1 Test Base

1. Apri l'app mobile in un browser (preferibilmente Chrome/Edge)
2. Accedi con un account utente
3. Quando richiesto, **consenti le notifiche**
4. Verifica nella console del browser che il token FCM sia stato salvato

### 5.2 Test Invio Manuale

1. Accedi all'admin con un account ADMIN o SADMIN
2. Vai su **Notifiche Push**
3. Crea una nuova notifica:
   - Titolo: "Test Notifica"
   - Messaggio: "Questo è un test"
   - Destinatari: "Tutti gli utenti"
4. Clicca **Invia**
5. Controlla che la notifica arrivi sul dispositivo/browser

### 5.3 Test Notifica Automatica News

1. Nell'admin, vai su **Gestione News**
2. Crea una nuova news
3. **Pubblica** la news
4. Verifica che tutti gli utenti ricevano automaticamente una notifica

## 6. Risoluzione Problemi

### Le notifiche non arrivano

**Verifica:**
1. Token FCM salvato nel database (`fcm_tokens` table)
2. Permessi notifiche concessi nel browser
3. Service Worker registrato (controlla DevTools > Application > Service Workers)
4. Variabile `FIREBASE_SERVER_KEY` configurata correttamente in Supabase
5. Edge Function deployata e senza errori

**Debug:**
- Controlla i log della Edge Function in Supabase Dashboard > Edge Functions > Logs
- Verifica la console del browser per errori JavaScript
- Controlla la tabella `notification_deliveries` per vedere lo stato degli invii

### Token non viene salvato

**Verifica:**
1. VAPID key configurata correttamente
2. Service Worker caricato senza errori
3. Permessi notifiche concessi
4. Connessione a Supabase funzionante

### Errore "NotRegistered" nell'invio

Questo errore indica che il token FCM non è più valido. L'Edge Function rimuove automaticamente i token invalidi dal database.

## 7. Configurazione Produzione

### 7.1 HTTPS Obbligatorio

Le notifiche push funzionano **solo su HTTPS** (eccetto localhost per sviluppo).

Assicurati che:
- L'app mobile sia servita su HTTPS
- Il service worker sia accessibile via HTTPS

### 7.2 Manifest Web App

Verifica che il file `manifest.webmanifest` includa:

```json
{
  "name": "La Guida Evangelica",
  "short_name": "Guida Evangelica",
  "gcm_sender_id": "103953800507"
}
```

Il `gcm_sender_id` è un valore fisso richiesto da Firebase.

## 8. Funzionalità Implementate

### Mobile App
- ✅ Richiesta permessi notifiche all'avvio
- ✅ Registrazione token FCM in Supabase
- ✅ Gestione notifiche in foreground
- ✅ Gestione notifiche in background (service worker)
- ✅ Click sulla notifica apre l'URL specificato

### Admin Panel
- ✅ Sezione "Notifiche Push" (solo ADMIN/SADMIN)
- ✅ Creazione notifiche manuali
- ✅ Targeting per ruoli (Tutti, Editor, Admin, Super Admin)
- ✅ Invio manuale notifiche
- ✅ Statistiche invio (successi/fallimenti)
- ✅ Notifica automatica alla pubblicazione news

### Backend
- ✅ Tabelle database per notifiche e token
- ✅ Edge Function per invio FCM
- ✅ Gestione token invalidi
- ✅ Tracciamento deliveries

## 9. Limitazioni e Note

- Le notifiche funzionano solo su browser moderni (Chrome, Edge, Firefox, Safari 16+)
- Su iOS, le notifiche PWA funzionano solo da iOS 16.4+
- I token FCM possono scadere o diventare invalidi (vengono rimossi automaticamente)
- Le immagini nelle notifiche hanno limiti di dimensione (max ~300KB)
- Il rate limit di FCM è di ~1000 messaggi/minuto

## 10. Manutenzione

### Pulizia Token Invalidi

I token invalidi vengono rimossi automaticamente durante l'invio. Per una pulizia manuale:

```sql
-- Rimuove token più vecchi di 90 giorni senza attività
DELETE FROM fcm_tokens
WHERE updated_at < NOW() - INTERVAL '90 days';
```

### Monitoraggio

Controlla periodicamente:
- Tabella `notifications` per statistiche invio
- Tabella `notification_deliveries` per delivery rate
- Log Edge Function per errori

## 11. Supporto

Per problemi o domande:
- Controlla i log in Supabase Dashboard
- Verifica la console del browser
- Consulta la documentazione Firebase: https://firebase.google.com/docs/cloud-messaging
