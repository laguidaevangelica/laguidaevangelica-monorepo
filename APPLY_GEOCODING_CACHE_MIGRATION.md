# Applicare Migration Geocoding Cache

Questa migration include:
1. **Creazione tabella `geocoding_cache`** - per salvare le coordinate delle città
2. **Pre-popolamento con 7896 comuni italiani** - dati ufficiali ISTAT con coordinate GPS precise

Questo elimina completamente le chiamate API a OpenStreetMap per tutte le città italiane!

## Metodo 1: Via Supabase Dashboard (Consigliato)

1. Vai su [Supabase Dashboard](https://app.supabase.com)
2. Seleziona il tuo progetto
3. Vai su **SQL Editor** nel menu laterale
4. Crea una nuova query
5. Copia e incolla il contenuto del file `supabase/migrations/create_geocoding_cache.sql`
6. Clicca su **Run** per eseguire la migration

## Metodo 2: Via Supabase CLI

Se hai installato Supabase CLI:

```bash
# Login (se necessario)
supabase login

# Link al progetto remoto
supabase link --project-ref <your-project-ref>

# Applica le migrations
supabase db push
```

## Metodo 3: Manuale via SQL

Esegui il seguente SQL nel tuo database Supabase:

```sql
-- Vedi il contenuto completo in: supabase/migrations/create_geocoding_cache.sql
```

## Verifica

Dopo aver applicato la migration, verifica che la tabella sia stata creata:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name = 'geocoding_cache';
```

Dovresti vedere una riga con `geocoding_cache`.

## Benefici

- **Zero chiamate API**: Tutti i 7896 comuni italiani sono già nella cache
- **Performance istantanea**: Nessun tempo di attesa per geocoding
- **Dati ufficiali ISTAT**: Coordinate precise e aggiornate
- **Scalabilità**: La cache funziona per tutti gli utenti contemporaneamente
- **Affidabilità**: Nessun limite di rate limiting da API esterne

## Statistiche Migration

- **7896 comuni italiani** con coordinate GPS precise
- **File size**: ~430 KB
- **Province coperte**: Tutte le 107 province italiane
- **Fonte dati**: ISTAT (Istituto Nazionale di Statistica)

## Note

La migration include già tutti i comuni italiani pre-popolati. L'app utilizzerà immediatamente questi dati senza mai dover chiamare OpenStreetMap per città italiane!
