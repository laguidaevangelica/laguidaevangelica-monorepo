-- Migrazione: Aggiunta campo VERIFIED alla tabella chiese
-- Data: 2025-12-10
-- Descrizione: Aggiunge un campo booleano per marcare le chiese come verificate
--              Le chiese verificate non compariranno nel filtro "chiese strane"

-- Aggiungi la colonna VERIFIED con default FALSE
ALTER TABLE public.chiese
ADD COLUMN IF NOT EXISTS "VERIFIED" BOOLEAN DEFAULT false;

-- Crea un indice per migliorare le performance delle query filtrate
CREATE INDEX IF NOT EXISTS idx_chiese_verified ON public.chiese("VERIFIED");

-- Commento sulla colonna
COMMENT ON COLUMN public.chiese."VERIFIED" IS 'Indica se la chiesa è stata verificata manualmente da un amministratore';
