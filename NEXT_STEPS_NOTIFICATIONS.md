# Prossimi Passi - Sistema Push Notifications

## File Creati / Modificati

### Database
- ✅ `supabase-notifications-setup.sql` - Script SQL per creare le tabelle

### Mobile App
- ✅ `mobile-app/src/lib/firebase.js` - Configurazione Firebase
- ✅ `mobile-app/src/composables/useNotifications.js` - Composable per gestione notifiche
- ✅ `mobile-app/public/firebase-messaging-sw.js` - Service Worker per notifiche background
- ✅ `mobile-app/src/App.vue` - Integrazione notifiche nell'app
- ✅ `mobile-app/.env.example` - Template variabili ambiente
- ✅ `mobile-app/package.json` - Aggiunta dipendenza Firebase

### Admin Panel
- ✅ `admin/src/views/NotificationsView.vue` - Interfaccia gestione notifiche
- ✅ `admin/src/views/NewsEditView.vue` - Invio automatico notifiche per news
- ✅ `admin/src/router/index.js` - Aggiunta route notifiche
- ✅ `admin/src/layouts/MainLayout.vue` - Aggiunto link menu notifiche
- ✅ `admin/.env.example` - Template variabili ambiente
- ✅ `admin/package.json` - Aggiunta dipendenza Firebase

### Backend
- ✅ `supabase/functions/send-notification/index.ts` - Edge Function per invio FCM

### Documentazione
- ✅ `PUSH_NOTIFICATIONS_SETUP.md` - Guida completa setup
- ✅ `NEXT_STEPS_NOTIFICATIONS.md` - Questo file

## Azioni da Completare

### 1. Configurazione Firebase (15 min)

1. Vai su [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuovo progetto o usa uno esistente
3. Aggiungi un'app Web
4. Ottieni le credenziali di configurazione
5. Genera la VAPID Key in Cloud Messaging
6. Copia la Server Key

### 2. Setup Database Supabase (5 min)

1. Vai su Supabase Dashboard > SQL Editor
2. Copia e incolla il contenuto di `supabase-notifications-setup.sql`
3. Esegui lo script
4. Verifica che le tabelle siano state create:
   - `fcm_tokens`
   - `notifications`
   - `notification_deliveries`

### 3. Configurazione Mobile App (10 min)

1. Crea `mobile-app/.env` da `.env.example`
2. Compila tutte le variabili Firebase
3. Aggiorna `mobile-app/public/firebase-messaging-sw.js` con la tua config Firebase
4. Testa l'app in locale:
   ```bash
   cd mobile-app
   npm run dev
   ```

### 4. Configurazione Admin (5 min)

1. Crea `admin/.env` da `.env.example` (se non esiste già)
2. Verifica che le variabili Supabase siano corrette

### 5. Deploy Edge Function (10 min)

#### Opzione A: Dashboard Supabase (Più Semplice - Senza CLI)

1. Configura la variabile d'ambiente:
   - Dashboard > Project Settings > Edge Functions
   - Aggiungi: `FIREBASE_SERVICE_ACCOUNT` con tutto il JSON del Service Account

2. Copia il codice:
   - Esegui: `.\copy-edge-function.ps1` (oppure apri manualmente il file)
   - Il codice verrà copiato negli appunti

3. Deploy dalla Dashboard:
   - Vai su Dashboard > Edge Functions
   - Clicca "Create a new function"
   - Nome: `send-notification`
   - Incolla il codice (Ctrl+V)
   - Clicca "Deploy"

#### Opzione B: Con Supabase CLI

1. Installa CLI:
   ```bash
   npm install -g supabase
   ```

2. Login e deploy:
   ```bash
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase functions deploy send-notification
   ```

Vedi [INSTALL_SUPABASE_CLI.md](INSTALL_SUPABASE_CLI.md) per dettagli.

### 6. Test del Sistema (15 min)

#### Test 1: Registrazione Token
1. Apri la mobile app
2. Accedi con un utente
3. Accetta i permessi per le notifiche
4. Verifica nel database `fcm_tokens` che il token sia stato salvato

#### Test 2: Notifica Manuale
1. Accedi all'admin con account ADMIN o SADMIN
2. Vai su "Notifiche Push"
3. Crea e invia una notifica di test
4. Verifica che arrivi sul dispositivo/browser

#### Test 3: Notifica Automatica News
1. Nell'admin, crea una nuova news
2. Pubblica la news
3. Verifica che tutti ricevano la notifica

## Checklist Completa

### Configurazione
- [ ] Progetto Firebase creato
- [ ] Credenziali Firebase ottenute
- [ ] VAPID Key generata
- [ ] Server Key copiata
- [ ] Script SQL eseguito in Supabase
- [ ] File `.env` creato per mobile app
- [ ] File `.env` creato per admin
- [ ] `firebase-messaging-sw.js` aggiornato con config

### Deploy
- [ ] Supabase CLI installato
- [ ] Progetto Supabase collegato
- [ ] Variabile `FIREBASE_SERVER_KEY` configurata
- [ ] Edge Function deployata con successo

### Test
- [ ] Token FCM salvato nel database
- [ ] Notifica manuale ricevuta
- [ ] Notifica automatica news ricevuta
- [ ] Notifiche in foreground funzionanti
- [ ] Notifiche in background funzionanti
- [ ] Click su notifica apre URL corretto

### Produzione
- [ ] App servita su HTTPS
- [ ] Service Worker accessibile
- [ ] Manifest configurato
- [ ] Test su dispositivi reali

## Note Importanti

### Limitazioni Browser
- **Chrome/Edge**: Supporto completo
- **Firefox**: Supporto completo
- **Safari**: Solo da versione 16.4+ e solo su iOS 16.4+
- **Mobile browsers**: Varia, testare su dispositivi target

### Security
- Il file `.env` con le credenziali **NON** deve essere committato su Git
- I file `.env.example` sono già nel repository come template
- La Firebase Server Key deve essere mantenuta segreta

### Performance
- Limite FCM: ~1000 messaggi/minuto
- Le immagini nelle notifiche devono essere < 300KB
- I token FCM possono scadere (gestito automaticamente)

## Troubleshooting

Se qualcosa non funziona:

1. **Controlla i log:**
   - Browser Console (F12)
   - Supabase Dashboard > Edge Functions > Logs
   - Service Worker status in DevTools > Application

2. **Verifica le configurazioni:**
   - File `.env` compilati correttamente
   - Service Worker registrato
   - Permessi notifiche concessi

3. **Database:**
   - Token salvati in `fcm_tokens`
   - Notifiche create in `notifications`
   - Deliveries tracciate in `notification_deliveries`

## Supporto

Per la guida completa, consulta: `PUSH_NOTIFICATIONS_SETUP.md`
