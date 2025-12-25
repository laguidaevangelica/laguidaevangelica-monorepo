# Guida al Backup/Restore Completo

Questa guida spiega come configurare e utilizzare il sistema di backup completo per La Guida Evangelica Admin.

## Cosa include il backup

Il sistema di backup è progettato per salvare l'intera configurazione di Supabase:

### ✅ Incluso automaticamente
- **Tabelle del database**: chiese, profiles, user_permissions, church_admin_requests
- **Utenti Auth**: tutti gli utenti registrati tramite Google OAuth (richiede Service Role Key)
- **Metadati**: informazioni sulla configurazione e timestamp

### ⚠️ Incluso parzialmente
- **Schema del database**: informazioni sulle tabelle (richiede Service Role Key)
- Alcune RLS policies potrebbero essere incluse se configurate

### ❌ Non incluso (richiede backup PostgreSQL)
- **Trigger complessi**: trigger personalizzati del database
- **Funzioni stored**: funzioni PostgreSQL personalizzate
- **RLS Policies complete**: tutte le policy di Row Level Security
- **Estensioni PostgreSQL**: estensioni installate
- **Configurazioni avanzate**: sequence, view, ecc.

## Configurazione

### 1. Aggiungi la Secret Key (Metodo Consigliato)

Per un backup completo che includa gli utenti Auth, devi configurare la **Secret Key**.

1. Vai al [Dashboard Supabase](https://supabase.com/dashboard)
2. Seleziona il tuo progetto
3. Vai in **Settings** → **API**
4. Nella sezione "Project API keys", copia la **secret** key (⚠️ NON la publishable key!)
5. Aggiungi al file `.env`:

```env
# Metodo consigliato (nuova modalità Supabase)
SUPABASE_SECRET_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Modalità Legacy (ancora supportata)

Se preferisci usare la vecchia Service Role Key:

```env
# Legacy (deprecata ma ancora funzionante)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

⚠️ **IMPORTANTE**: La Secret/Service Role Key bypassa tutte le RLS policies e ha accesso completo al database.
- **NON** committare mai questa chiave nel repository
- Assicurati che `.env` sia nel `.gitignore`
- Usa questa chiave SOLO lato server o in ambienti sicuri
- La Secret Key e la Service Role Key hanno gli stessi permessi

### Differenze tra Publishable e Secret Key

| Tipo | Uso | Sicurezza | RLS |
|------|-----|-----------|-----|
| **Publishable** (anon) | Client-side, app frontend | Sicura da esporre | ✅ Rispetta RLS |
| **Secret** (nuova) | Server-side, operazioni admin | ⚠️ Mai esporre | ❌ Bypassa RLS |
| **Service Role** (legacy) | Come Secret, deprecata | ⚠️ Mai esporre | ❌ Bypassa RLS |

### 2. Verifica la configurazione

Dopo aver aggiunto la Secret Key, riavvia il server di sviluppo:

```bash
npm run dev
```

Verifica lo stato della configurazione:
1. Vai alla pagina **Utility** nel pannello admin
2. Controlla il badge accanto a "Utenti Auth registrati":
   - 🟢 **Secret Key ✓**: Configurazione ottimale (nuova modalità)
   - 🟡 **Legacy Mode**: Funziona ma usa modalità deprecata
   - 🔴 **Non configurata**: Il backup non includerà gli utenti Auth

Se la chiave è configurata correttamente, il backup includerà automaticamente anche gli utenti Auth.

## Utilizzo

### Creare un Backup

1. Vai alla pagina **Utility** nel menu laterale
2. Nella sezione "Esporta Backup", clicca su **Scarica Backup Completo**
3. Il file JSON verrà scaricato automaticamente sul tuo computer
4. Nome file: `laguidaevangelica-backup-YYYY-MM-DDTHH-MM-SS.json`

**Cosa viene salvato:**
- Con Secret/Service Role Key: Dati completi + Utenti Auth + Informazioni Schema
- Senza chiave admin: Solo dati delle tabelle

### Ripristinare un Backup

1. Vai alla pagina **Utility**
2. Nella sezione "Ripristina da Backup":
   - Carica il file JSON precedentemente scaricato
   - Visualizza l'anteprima del contenuto
   - Clicca su **Ripristina Backup**
3. Nel dialog di conferma, digita `RIPRISTINA` (tutto maiuscolo)
4. Clicca su **Conferma Ripristino**

⚠️ **ATTENZIONE**: Il restore **sostituirà completamente** tutti i dati esistenti!

**Cosa viene ripristinato:**
- Tutte le tabelle del database
- Utenti Auth (se presenti nel backup e Secret/Service Role Key configurata)
- Le password degli utenti NON vengono ripristinate (dovranno fare reset password)

## Backup PostgreSQL Completo (Opzionale)

Per un backup **completo al 100%** che include RLS policies, trigger, funzioni e configurazioni avanzate, usa `pg_dump`:

### 1. Ottieni le credenziali del database

1. Dashboard Supabase → **Settings** → **Database**
2. Nella sezione "Connection string", copia l'host (es: `db.knivbuaqawmakbegmvvk.supabase.co`)
3. La password è quella che hai impostato durante la creazione del progetto

### 2. Esegui pg_dump

```bash
# Backup completo in formato custom (compresso)
pg_dump -h db.xxx.supabase.co -U postgres -d postgres -Fc -f backup-complete.dump

# Backup in formato SQL leggibile
pg_dump -h db.xxx.supabase.co -U postgres -d postgres -f backup-complete.sql
```

### 3. Ripristina con pg_restore

```bash
# Da dump custom
pg_restore -h db.xxx.supabase.co -U postgres -d postgres -c backup-complete.dump

# Da SQL
psql -h db.xxx.supabase.co -U postgres -d postgres -f backup-complete.sql
```

## Best Practices

### Frequenza dei Backup

- **Backup JSON** (via Utility): Prima di modifiche importanti o aggiornamenti
- **Backup PostgreSQL**: Settimanale o prima di modifiche critiche allo schema

### Archiviazione

- Salva i backup in un luogo sicuro (cloud storage, disco esterno)
- Mantieni almeno gli ultimi 3 backup
- Usa nomi descrittivi per identificare facilmente i backup

### Test di Restore

- Testa periodicamente il ripristino su un ambiente di test
- Verifica che tutti i dati siano stati ripristinati correttamente
- Controlla che le RLS policies funzionino dopo il restore

## Risoluzione Problemi

### "Secret Key non configurata"

**Problema**: Il backup non include gli utenti Auth.

**Soluzione**: Aggiungi `SUPABASE_SECRET_KEY` (consigliato) o `SUPABASE_SERVICE_ROLE_KEY` (legacy) al file `.env` come descritto nella sezione Configurazione.

### "Errore durante il ripristino"

**Possibili cause**:
- File di backup corrotto o non valido
- Conflitti con dati esistenti
- Mancanza di permessi

**Soluzione**:
1. Verifica che il file JSON sia valido
2. Controlla i log nella console del browser (F12)
3. Prova a eliminare manualmente i dati esistenti prima del restore

### Gli utenti Auth non vengono ripristinati

**Problema**: Gli utenti nelle tabelle ci sono ma non possono fare login.

**Motivo**: Le password degli utenti Auth non vengono salvate nel backup per motivi di sicurezza.

**Soluzione**: Gli utenti dovranno:
1. Andare sulla pagina di login
2. Cliccare su "Password dimenticata"
3. Seguire la procedura di reset password via email

## Sicurezza

- ⚠️ **MAI** condividere la Service Role Key
- ⚠️ **MAI** committare `.env` nel repository
- ⚠️ Conserva i backup in luoghi sicuri e cifrati
- ⚠️ Limita l'accesso alla pagina Utility solo agli admin (già implementato)
- ⚠️ I file di backup contengono dati sensibili: trattali con cura

## Supporto

Per problemi o domande:
1. Controlla questa guida
2. Verifica i log nella console del browser
3. Contatta l'amministratore di sistema
