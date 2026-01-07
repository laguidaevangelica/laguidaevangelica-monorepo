# Installare Supabase CLI su Windows

## Opzione 1: NPM (Raccomandato se hai Node.js)

```bash
npm install -g supabase
```

Verifica installazione:
```bash
supabase --version
```

## Opzione 2: Scoop

1. Installa Scoop se non ce l'hai:
```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
irm get.scoop.sh | iex
```

2. Installa Supabase CLI:
```bash
scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
scoop install supabase
```

## Opzione 3: Download Manuale

1. Vai su: https://github.com/supabase/cli/releases
2. Scarica la versione Windows (es. `supabase_windows_amd64.zip`)
3. Estrai il file
4. Aggiungi la cartella al PATH di sistema

## Uso Base

Dopo l'installazione:

```bash
# Login
supabase login

# Link progetto
supabase link --project-ref your-project-ref

# Deploy funzione
supabase functions deploy send-notification
```

## Trovare il Project Ref

Il tuo **project-ref** è nell'URL del progetto Supabase:
```
https://supabase.com/dashboard/project/YOUR-PROJECT-REF
                                        ^^^^^^^^^^^^^^^^
```

Oppure in:
- Dashboard → Settings → General → Reference ID
