# Changelog Backup System v3.0.0

## 🎯 Problemi Risolti

### 1. ❌ Tabelle Mancanti (RISOLTO ✅)
**Problema**: Il backup includeva solo 4 tabelle su 8 totali

**Tabelle Ora Incluse:**
- ✅ `chiese` (4902 record)
- ✅ `profiles` (70 record)
- ✅ `user_permissions` (6 record)
- ✅ `church_admin_requests` (1 record)
- ✅ `church_metadata` (86 record) - **NUOVA**
- ✅ `favorites` (14 record) - **NUOVA**
- ✅ `user_tokens` (212 record) - **NUOVA**
- ✅ `variables` (6 record) - **NUOVA**

### 2. ❌ Utenti Auth Non Recuperati (RISOLTO ✅)
**Problema**: `"auth": { "users": [], "warning": "Impossibile recuperare utenti auth" }`

**Causa**: Chiave Secret configurata in modo errato

**Soluzione**:
- Guida dettagliata nell'interfaccia per configurare la Secret Key corretta
- La Secret Key deve essere un JWT che inizia con `eyJ...`
- ❌ NON usare: `sb_publishable_...` (quella è la Publishable key)
- ✅ USA: La "secret" key dal Dashboard Supabase → Settings → API

### 3. ❌ Schema Incompleto (MIGLIORATO ⚠️)
**Problema**: Mancavano Functions, Indexes, Policies

**Soluzione**:
- ✅ Aggiunte note esplicite sullo schema
- ✅ Lista delle tabelle incluse
- ✅ Informazioni sulle functions disponibili
- ⚠️ **LIMITAZIONE**: Functions, Indexes e Policies complete richiedono `pg_dump`

**Backup JSON Versione 3.0.0 Include:**
```json
{
  "version": "3.0.0",
  "timestamp": "2025-12-10T...",
  "data": {
    "chiese": [...],
    "profiles": [...],
    "user_permissions": [...],
    "church_admin_requests": [...],
    "church_metadata": [...],     // NUOVO
    "favorites": [...],            // NUOVO
    "user_tokens": [...],          // NUOVO
    "variables": [...]             // NUOVO
  },
  "auth": {
    "users": [...],                // Se Secret Key configurata
    "count": 70
  },
  "schema": {
    "tables_list": [...],
    "functions": [...],
    "indexes_note": "...",
    "policies_note": "..."
  },
  "stats": {
    "churches": 4902,
    "profiles": 70,
    "permissions": 6,
    "requests": 1,
    "metadata": 86,              // NUOVO
    "favorites": 14,             // NUOVO
    "tokens": 212,               // NUOVO
    "variables": 6,              // NUOVO
    "authUsers": 70,
    "schema": {...}
  }
}
```

## 📊 Statistiche UI Aggiornate

Ora la pagina Utility mostra:
- **Record Totali**: Somma di tutti i record
- **8 Tabelle** con contatori individuali
- Badge colorati per distinguere tabelle principali (primary) e secondarie (secondary)

## 🔧 Modifiche Tecniche

### File Modificati:
1. **[UtilityView.vue](src/views/UtilityView.vue)**
   - Backup di tutte le 8 tabelle
   - Statistiche complete
   - UI migliorata con alert dettagliati
   - Restore di tutte le tabelle

2. **[supabaseAdmin.js](src/lib/supabaseAdmin.js)**
   - Supporto Secret Key (nuovo) + Service Role Key (legacy)
   - Funzione `getAdminKeyType()` per identificare il tipo di chiave

3. **[.env](.env)**
   - Aggiunta `SUPABASE_SECRET_KEY`
   - Mantenuta `SUPABASE_SERVICE_ROLE_KEY` per compatibilità

4. **Documentazione**
   - [BACKUP_GUIDE.md](BACKUP_GUIDE.md) - Guida completa aggiornata
   - [backup-schema-sql.md](docs/backup-schema-sql.md) - Guida pg_dump

## ⚠️ Limitazioni Conosciute

### Schema Database (Functions, Indexes, Policies)
**Perché non sono inclusi completamente?**

Le Functions, Indexes e Policies sono oggetti del database PostgreSQL che richiedono:
1. **Accesso diretto a PostgreSQL**: Le API di Supabase non espongono completamente queste informazioni
2. **Query privilegiate**: Servono query a tabelle di sistema di PostgreSQL
3. **Formato complesso**: La definizione completa di functions e policies è difficile da serializzare

**Soluzione Consigliata:**

Per un backup **completo al 100%** dello schema, usa `pg_dump`:

```bash
# Backup completo schema + dati
pg_dump -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -Fc \
  -f backup-completo.dump

# Solo schema (senza dati)
pg_dump -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -s \
  -Fc \
  -f backup-schema.dump
```

## 🎯 Strategia di Backup Consigliata

### Backup Completo = JSON + pg_dump

1. **Backup JSON** (via Utility) - Frequente (giornaliero/settimanale)
   - ✅ Tutti i dati delle tabelle
   - ✅ Utenti Auth
   - ✅ Facile da usare
   - ✅ Download/Upload rapido
   - ⚠️ Schema parziale

2. **Backup PostgreSQL** (pg_dump) - Meno frequente (settimanale/mensile)
   - ✅ Schema completo (functions, indexes, policies, triggers)
   - ✅ Tutti i dati
   - ✅ Formato standard PostgreSQL
   - ⚠️ Richiede strumenti esterni
   - ⚠️ Più complesso

### Quando Usare Quale Backup?

| Scenario | Usa JSON | Usa pg_dump |
|----------|----------|-------------|
| Backup quotidiano dei dati | ✅ | ❌ |
| Ripristino rapido dei dati | ✅ | ❌ |
| Prima di modifiche allo schema | ❌ | ✅ |
| Migrazione a nuovo progetto | ⚠️ Entrambi | ✅ |
| Disaster recovery completo | ⚠️ Entrambi | ✅ |
| Sincronizzare dati tra ambienti | ✅ | ❌ |

## 📝 Come Configurare la Secret Key

### Passo 1: Trova la Secret Key

1. Vai su [Dashboard Supabase](https://supabase.com/dashboard)
2. Seleziona il progetto "La Guida Evangelica"
3. **Settings** → **API**
4. Nella sezione "Project API keys":
   - ❌ NON copiare "publishable" (quella inizia con `sb_publishable_...`)
   - ✅ Copia "**secret**" (quella è un JWT lungo che inizia con `eyJ...`)

### Passo 2: Configura nel .env

```env
# Nel file .env
SUPABASE_SECRET_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtuaXZidWFxYXdtYWtiZWdtdnZrIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc0MDE0ODg2MiwiZXhwIjoyMDU1NzI0ODYyfQ...
```

### Passo 3: Riavvia il Server

```bash
# Ferma il server se in esecuzione (Ctrl+C)
npm run dev
```

### Passo 4: Verifica

1. Vai in **Utility** nel pannello admin
2. Controlla il badge accanto a "Utenti Auth registrati"
3. Dovrebbe essere 🟢 **"Secret Key ✓"** (verde)

## 🔒 Sicurezza

⚠️ **ATTENZIONE**: La Secret Key bypassa tutte le RLS policies!

- ✅ Aggiungi `.env` al `.gitignore`
- ❌ NON committare mai la Secret Key
- ❌ NON condividere la Secret Key
- ❌ NON esporre la Secret Key nel frontend
- ✅ Usa solo lato server o in ambienti sicuri

## ✅ Checklist Implementazione

- [x] Tutte le 8 tabelle backuppate
- [x] Statistiche complete nell'UI
- [x] Supporto Secret Key + Service Role Key (legacy)
- [x] Alert dettagliati per configurazione
- [x] Restore di tutte le tabelle
- [x] Documentazione aggiornata
- [x] Gestione errori migliorata
- [x] UI responsive con chips informativi
- [x] Versione backup aggiornata a 3.0.0

## 📚 Risorse

- [BACKUP_GUIDE.md](BACKUP_GUIDE.md) - Guida completa backup/restore
- [backup-schema-sql.md](docs/backup-schema-sql.md) - Guida pg_dump avanzata
- [Supabase Docs - Management API](https://supabase.com/docs/reference/api)
- [PostgreSQL pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html)
