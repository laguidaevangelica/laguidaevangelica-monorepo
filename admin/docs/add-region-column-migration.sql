-- Migration: Aggiunge colonna REGION alla tabella user_permissions
-- Questo permette agli utenti REGIONALI di avere permessi basati su regioni
-- invece di dover usare CHURCH_ID

-- Step 1: Rendi CHURCH_ID nullable (per permettere permessi regionali senza chiesa specifica)
ALTER TABLE public.user_permissions
  ALTER COLUMN CHURCH_ID DROP NOT NULL;

-- Step 2: Aggiungi la colonna REGION
ALTER TABLE public.user_permissions
  ADD COLUMN IF NOT EXISTS REGION text;

-- Step 3: Aggiungi un commento per documentare l'uso
COMMENT ON COLUMN public.user_permissions.CHURCH_ID IS
  'ID della chiesa specifica per permessi EDITOR. NULL per permessi globali o regionali.';

COMMENT ON COLUMN public.user_permissions.REGION IS
  'Nome della regione per permessi REGIONALE. NULL per permessi non regionali.';

-- Step 4: Aggiungi un check constraint per garantire che i dati siano coerenti
-- Un permesso deve avere O una chiesa O una regione O nessuno dei due (per ruoli globali)
ALTER TABLE public.user_permissions
  ADD CONSTRAINT check_church_or_region_or_global
  CHECK (
    -- EDITOR deve avere CHURCH_ID
    (PERMISSION = 'EDITOR' AND CHURCH_ID IS NOT NULL AND REGION IS NULL) OR
    -- REGIONALE deve avere REGION
    (PERMISSION = 'REGIONALE' AND REGION IS NOT NULL AND CHURCH_ID IS NULL) OR
    -- NAZIONALE, ADMIN, SADMIN non devono avere né CHURCH_ID né REGION
    (PERMISSION IN ('NAZIONALE', 'ADMIN', 'SADMIN') AND CHURCH_ID IS NULL AND REGION IS NULL)
  );

-- Step 5: Migra i dati esistenti che usano CHURCH_ID per memorizzare regioni
-- (Se ci sono già dati con PERMISSION='REGIONALE' e CHURCH_ID non null)
UPDATE public.user_permissions
SET
  REGION = CHURCH_ID,
  CHURCH_ID = NULL
WHERE
  PERMISSION = 'REGIONALE'
  AND CHURCH_ID IS NOT NULL
  AND CHURCH_ID NOT IN (SELECT ID FROM public.chiese);

-- Step 6: Crea un indice sulla colonna REGION per migliorare le performance
CREATE INDEX IF NOT EXISTS idx_user_permissions_region
  ON public.user_permissions(REGION)
  WHERE REGION IS NOT NULL;

-- Step 7: Crea un indice sulla colonna PERMISSION per migliorare le performance
CREATE INDEX IF NOT EXISTS idx_user_permissions_permission
  ON public.user_permissions(PERMISSION);
