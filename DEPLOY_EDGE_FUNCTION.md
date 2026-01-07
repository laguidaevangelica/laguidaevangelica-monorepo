# Come Deployare l'Edge Function (Senza CLI)

Se non hai Supabase CLI, puoi deployare l'Edge Function direttamente dalla Dashboard web.

## Passo 1: Preparare il Codice

### Opzione A: Usa lo Script PowerShell

Apri PowerShell nella cartella del progetto ed esegui:

```powershell
.\copy-edge-function.ps1
```

Questo copierà automaticamente il codice negli appunti.

### Opzione B: Copia Manualmente

1. Apri il file `supabase\functions\send-notification\index.ts`
2. Seleziona tutto (Ctrl+A)
3. Copia (Ctrl+C)

## Passo 2: Configurare la Variabile d'Ambiente

**IMPORTANTE**: Fai questo PRIMA di deployare la function!

1. Vai su [Supabase Dashboard](https://supabase.com/dashboard)
2. Seleziona il tuo progetto
3. Vai su **Settings** (icona ingranaggio) → **Edge Functions**
4. Nella sezione **Secrets**, clicca su **Add new secret**
5. Compila:
   - **Name**: `FIREBASE_SERVICE_ACCOUNT`
   - **Value**: Incolla tutto il contenuto del file JSON del Service Account Firebase

Esempio del JSON:
```json
{
  "type": "service_account",
  "project_id": "la-guida-evangelica-40271",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvgIB...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@la-guida-evangelica-40271.iam.gserviceaccount.com",
  "client_id": "...",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "..."
}
```

⚠️ **ATTENZIONE**:
- Copia TUTTO il JSON, dalla `{` iniziale alla `}` finale
- Mantieni tutti i caratteri speciali, inclusi `\n` nella private_key
- Non aggiungere spazi extra o modificare il formato

6. Clicca su **Create secret**

## Passo 3: Creare e Deployare la Function

1. Nella Dashboard Supabase, vai su **Edge Functions** (menu laterale)
2. Clicca su **Create a new function**
3. Compila il form:
   - **Name**: `send-notification` (esattamente questo nome!)
   - Lascia gli altri campi di default
4. Clicca su **Create function**
5. Si aprirà l'editor di codice
6. **Cancella tutto** il codice di esempio
7. Incolla il codice che hai copiato (Ctrl+V)
8. Clicca su **Deploy** (pulsante in alto a destra)

## Passo 4: Verificare il Deploy

1. Dopo il deploy, vedrai la function nella lista
2. Clicca sulla function `send-notification`
3. Vai alla tab **Logs** per vedere se ci sono errori
4. Se tutto è ok, vedrai il messaggio "Function deployed successfully"

## Troubleshooting

### Errore: "FIREBASE_SERVICE_ACCOUNT not configured"

- Verifica di aver aggiunto il secret PRIMA di deployare
- Il nome deve essere esattamente `FIREBASE_SERVICE_ACCOUNT`
- Ri-deploya la function dopo aver aggiunto il secret

### Errore: "Invalid service account"

- Il JSON del Service Account è malformato
- Verifica di aver copiato TUTTO, dalla `{` alla `}`
- Non modificare il JSON, copialo esattamente come scaricato da Firebase

### Errore durante il deploy

- Verifica che il codice sia completo (dovrebbe essere circa 356 righe)
- Controlla che non ci siano errori di sintassi nell'editor
- Prova a copiare di nuovo il codice dal file

## Test Rapido

Dopo il deploy, puoi testare la function dall'admin:

1. Accedi all'admin panel
2. Vai su **Notifiche Push**
3. Crea una notifica di test
4. Clicca "Invia"
5. Controlla i log della function in Supabase Dashboard → Edge Functions → send-notification → Logs

## Alternativa: Installare CLI

Se preferisci, puoi installare Supabase CLI per deployare da terminale.

Vedi: [INSTALL_SUPABASE_CLI.md](INSTALL_SUPABASE_CLI.md)

Con CLI il deploy è più veloce:
```bash
supabase functions deploy send-notification
```
