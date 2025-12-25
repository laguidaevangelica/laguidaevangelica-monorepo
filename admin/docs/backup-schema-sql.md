# Backup Schema PostgreSQL Completo

Questa guida spiega come fare un backup completo dello schema del database PostgreSQL, includendo RLS policies, trigger, funzioni e tutte le configurazioni avanzate.

## Prerequisiti

- Installazione di PostgreSQL client tools (include `pg_dump` e `pg_restore`)
- Credenziali del database Supabase
- Accesso alla riga di comando

## Ottenere le credenziali

1. Vai al [Dashboard Supabase](https://supabase.com/dashboard)
2. Seleziona il tuo progetto
3. **Settings** → **Database**
4. Nella sezione "Connection Info":
   - **Host**: `db.knivbuaqawmakbegmvvk.supabase.co`
   - **Database name**: `postgres`
   - **Port**: `5432`
   - **User**: `postgres`
   - **Password**: La password impostata durante la creazione del progetto

## Comandi di Backup

### 1. Backup Completo (Schema + Dati)

```bash
# Formato custom (compresso, consigliato)
pg_dump -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -p 5432 \
  -Fc \
  -f backup-complete-$(date +%Y%m%d-%H%M%S).dump

# Formato SQL (leggibile, più grande)
pg_dump -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -p 5432 \
  -f backup-complete-$(date +%Y%m%d-%H%M%S).sql
```

### 2. Solo Schema (senza dati)

```bash
# Utile per backup della struttura
pg_dump -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -p 5432 \
  -s \
  -Fc \
  -f backup-schema-only-$(date +%Y%m%d-%H%M%S).dump
```

### 3. Solo Dati (senza schema)

```bash
# Utile per sincronizzare dati tra ambienti
pg_dump -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -p 5432 \
  -a \
  -Fc \
  -f backup-data-only-$(date +%Y%m%d-%H%M%S).dump
```

### 4. Tabelle Specifiche

```bash
# Backup di una singola tabella
pg_dump -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -p 5432 \
  -t chiese \
  -Fc \
  -f backup-chiese-$(date +%Y%m%d-%H%M%S).dump

# Backup di più tabelle specifiche
pg_dump -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -p 5432 \
  -t chiese -t profiles -t user_permissions \
  -Fc \
  -f backup-multiple-tables-$(date +%Y%m%d-%H%M%S).dump
```

### 5. Backup con Compressione

```bash
# Massima compressione (livello 9)
pg_dump -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -p 5432 \
  -Fc \
  -Z 9 \
  -f backup-compressed-$(date +%Y%m%d-%H%M%S).dump
```

## Comandi di Restore

### 1. Restore Completo

```bash
# Da formato custom
pg_restore -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -p 5432 \
  --clean \
  --if-exists \
  backup-complete.dump

# Da formato SQL
psql -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -p 5432 \
  -f backup-complete.sql
```

### 2. Restore Solo Schema

```bash
pg_restore -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -p 5432 \
  --schema-only \
  --clean \
  --if-exists \
  backup.dump
```

### 3. Restore Solo Dati

```bash
pg_restore -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -p 5432 \
  --data-only \
  backup.dump
```

### 4. Restore Singola Tabella

```bash
pg_restore -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -p 5432 \
  -t chiese \
  --clean \
  --if-exists \
  backup.dump
```

### 5. Restore con Verifica

```bash
# Lista il contenuto del backup senza ripristinare
pg_restore -l backup.dump

# Restore con output verbose per debug
pg_restore -h db.knivbuaqawmakbegmvvk.supabase.co \
  -U postgres \
  -d postgres \
  -p 5432 \
  --verbose \
  --clean \
  backup.dump
```

## Cosa include il backup PostgreSQL

✅ **Incluso nel backup completo:**
- Definizione di tutte le tabelle
- Tutti i dati
- Indici e vincoli (PRIMARY KEY, FOREIGN KEY, UNIQUE, CHECK)
- Sequence (per campi AUTO_INCREMENT)
- View e Materialized View
- Trigger e funzioni
- RLS Policies complete
- Permessi e ownership
- Estensioni PostgreSQL (se specificato con `-E`)
- Commenti sulle tabelle e colonne

❌ **NON incluso:**
- Configurazione del server PostgreSQL
- Utenti e ruoli globali (a meno di usare `pg_dumpall`)
- Impostazioni Supabase (Auth provider, Storage buckets)
- Tablespace custom

## Script di Automazione

### Backup Automatico Giornaliero (Linux/Mac)

Crea un file `backup-daily.sh`:

```bash
#!/bin/bash

# Configurazione
DB_HOST="db.knivbuaqawmakbegmvvk.supabase.co"
DB_USER="postgres"
DB_NAME="postgres"
DB_PORT="5432"
BACKUP_DIR="/path/to/backups"
DATE=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="$BACKUP_DIR/backup-$DATE.dump"

# Crea directory se non esiste
mkdir -p $BACKUP_DIR

# Esegui backup
PGPASSWORD="your-password" pg_dump \
  -h $DB_HOST \
  -U $DB_USER \
  -d $DB_NAME \
  -p $DB_PORT \
  -Fc \
  -f $BACKUP_FILE

# Rimuovi backup più vecchi di 30 giorni
find $BACKUP_DIR -name "backup-*.dump" -mtime +30 -delete

echo "Backup completato: $BACKUP_FILE"
```

Rendi eseguibile e aggiungi a crontab:

```bash
chmod +x backup-daily.sh

# Esegui ogni giorno alle 2:00 AM
crontab -e
# Aggiungi: 0 2 * * * /path/to/backup-daily.sh
```

### Backup Automatico (Windows)

Crea un file `backup-daily.bat`:

```batch
@echo off
set DB_HOST=db.knivbuaqawmakbegmvvk.supabase.co
set DB_USER=postgres
set DB_NAME=postgres
set DB_PORT=5432
set BACKUP_DIR=C:\backups
set DATE=%date:~-4%%date:~3,2%%date:~0,2%-%time:~0,2%%time:~3,2%%time:~6,2%
set BACKUP_FILE=%BACKUP_DIR%\backup-%DATE%.dump

if not exist %BACKUP_DIR% mkdir %BACKUP_DIR%

set PGPASSWORD=your-password
pg_dump -h %DB_HOST% -U %DB_USER% -d %DB_NAME% -p %DB_PORT% -Fc -f %BACKUP_FILE%

echo Backup completato: %BACKUP_FILE%
```

Pianifica con Task Scheduler di Windows.

## Best Practices

1. **Backup Regolari**: Esegui backup automatici giornalieri o settimanali
2. **Archiviazione Sicura**: Conserva i backup in più località (cloud + locale)
3. **Test di Restore**: Testa periodicamente il ripristino
4. **Rotazione Backup**: Mantieni gli ultimi 30 giorni + backup mensili
5. **Crittografia**: Cripta i backup se contengono dati sensibili
6. **Monitoraggio**: Verifica che i backup vengano eseguiti correttamente

## Risoluzione Problemi

### "password authentication failed"

Verifica la password del database nelle impostazioni Supabase.

### "connection refused"

Controlla:
- Host e porta corretti
- Firewall che blocca la connessione
- Database online

### "pg_dump: command not found"

Installa PostgreSQL client tools:

```bash
# Ubuntu/Debian
sudo apt-get install postgresql-client

# macOS (con Homebrew)
brew install postgresql

# Windows
# Scarica da: https://www.postgresql.org/download/windows/
```

### Backup troppo grande

Usa la compressione:

```bash
# Con pg_dump
pg_dump -Fc -Z 9 ...

# Compressione esterna
pg_dump ... | gzip > backup.sql.gz
```

## Confronto: Backup JSON vs PostgreSQL

| Caratteristica | Backup JSON (Utility) | Backup PostgreSQL |
|----------------|----------------------|-------------------|
| Dati tabelle | ✅ | ✅ |
| Utenti Auth | ✅ (con Service Role) | ❌ |
| Schema completo | ❌ | ✅ |
| RLS Policies | ⚠️ Parziale | ✅ |
| Trigger | ❌ | ✅ |
| Funzioni | ❌ | ✅ |
| Facilità d'uso | ✅✅✅ | ⚠️ Richiede tool |
| Dimensione file | Media | Grande |
| Portabilità | ✅ JSON standard | PostgreSQL only |

**Raccomandazione**: Usa entrambi!
- **JSON** per backup frequenti e ripristino rapido dei dati
- **PostgreSQL** per backup completi settimanali o prima di modifiche allo schema
