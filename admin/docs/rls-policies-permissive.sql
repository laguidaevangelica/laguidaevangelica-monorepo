-- =============================================
-- RLS POLICIES PERMISSIVE
-- =============================================
-- Versione più permissiva compatibile con app mobile esistente
-- Mantiene la sicurezza ma permette all'app di funzionare

-- =============================================
-- ABILITA RLS SU TUTTE LE TABELLE
-- =============================================

ALTER TABLE public.chiese ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_admin_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- =============================================
-- POLICIES PER TABELLA PROFILES
-- =============================================

-- Gli utenti possono leggere il proprio profilo
CREATE POLICY "Users can read own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- Gli admin possono leggere tutti i profili
CREATE POLICY "Admins can read all profiles"
ON public.profiles FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);

-- Gli utenti possono aggiornare il proprio profilo
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Gli admin possono aggiornare i profili
CREATE POLICY "Admins can update profiles"
ON public.profiles FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);

-- =============================================
-- POLICIES PER TABELLA CHIESE
-- =============================================

-- TUTTI GLI UTENTI AUTENTICATI possono leggere le chiese (per app mobile)
CREATE POLICY "Authenticated users can read churches"
ON public.chiese FOR SELECT
TO authenticated
USING (true);  -- Tutti gli utenti autenticati possono leggere

-- Solo gli admin possono inserire chiese
CREATE POLICY "Admins can insert churches"
ON public.chiese FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);

-- Solo gli admin possono aggiornare chiese
CREATE POLICY "Admins can update churches"
ON public.chiese FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
    AND p.is_admin = true
  )
);

-- Solo super admin possono eliminare chiese
CREATE POLICY "Super admins can delete churches"
ON public.chiese FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.email = 'scarioti@gmail.com'
  )
);

-- =============================================
-- POLICIES PER TABELLA USER_PERMISSIONS
-- =============================================

-- Gli utenti possono leggere i propri permessi
CREATE POLICY "Users can read own permissions"
ON public.user_permissions FOR SELECT
TO authenticated
USING (auth.uid() = "USER_ID");

-- Gli admin possono leggere tutti i permessi
CREATE POLICY "Admins can read all permissions"
ON public.user_permissions FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);

-- Gli admin possono inserire permessi
CREATE POLICY "Admins can insert permissions"
ON public.user_permissions FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);

-- Gli admin possono aggiornare permessi
CREATE POLICY "Admins can update permissions"
ON public.user_permissions FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);

-- Gli admin possono eliminare permessi
CREATE POLICY "Admins can delete permissions"
ON public.user_permissions FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);

-- =============================================
-- POLICIES PER TABELLA CHURCH_ADMIN_REQUESTS
-- =============================================

-- Gli utenti possono creare richieste per se stessi
CREATE POLICY "Users can create own requests"
ON public.church_admin_requests FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = "USER_ID");

-- Gli utenti possono leggere le proprie richieste
CREATE POLICY "Users can read own requests"
ON public.church_admin_requests FOR SELECT
TO authenticated
USING (auth.uid() = "USER_ID");

-- Gli admin possono leggere tutte le richieste
CREATE POLICY "Admins can read all requests"
ON public.church_admin_requests FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);

-- Gli admin possono eliminare richieste (approvare/rifiutare)
CREATE POLICY "Admins can delete requests"
ON public.church_admin_requests FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);

-- =============================================
-- POLICIES PER TABELLA CHURCH_METADATA
-- =============================================

-- TUTTI GLI UTENTI AUTENTICATI possono leggere metadata (per app mobile)
CREATE POLICY "Authenticated users can read metadata"
ON public.church_metadata FOR SELECT
TO authenticated
USING (true);  -- Tutti gli utenti autenticati possono leggere

-- Gli admin possono inserire metadata
CREATE POLICY "Admins can insert metadata"
ON public.church_metadata FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);

-- Gli admin possono aggiornare metadata
CREATE POLICY "Admins can update metadata"
ON public.church_metadata FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);

-- =============================================
-- POLICIES PER TABELLA FAVORITES
-- =============================================

-- Gli utenti possono leggere i propri preferiti
CREATE POLICY "Users can read own favorites"
ON public.favorites FOR SELECT
TO authenticated
USING (auth.uid() = "USER_ID");

-- Gli utenti possono creare i propri preferiti
CREATE POLICY "Users can insert own favorites"
ON public.favorites FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = "USER_ID");

-- Gli utenti possono eliminare i propri preferiti
CREATE POLICY "Users can delete own favorites"
ON public.favorites FOR DELETE
TO authenticated
USING (auth.uid() = "USER_ID");

-- Gli utenti possono aggiornare i propri preferiti
CREATE POLICY "Users can update own favorites"
ON public.favorites FOR UPDATE
TO authenticated
USING (auth.uid() = "USER_ID");

-- =============================================
-- FUNZIONI HELPER (OPZIONALI)
-- =============================================

-- Funzione per verificare se un utente è admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
    AND is_admin = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Funzione per verificare se un utente può gestire una chiesa
CREATE OR REPLACE FUNCTION public.can_manage_church(church_id text)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_permissions
    WHERE "USER_ID" = auth.uid()
    AND (
      "CHURCH_ID" = church_id
      OR "PERMISSION" IN ('gestore_nazionale', 'admin', 'super_admin')
    )
    AND "ACTIVE" = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- TRIGGER PER CREARE PROFILO AUTOMATICAMENTE
-- =============================================

-- Funzione per creare il profilo quando un utente si registra
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;  -- Evita errori se il profilo esiste già
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger che chiama la funzione
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- SETUP SUPER ADMIN INIZIALE
-- =============================================

-- Dopo il primo login con scarioti@gmail.com, esegui:
-- UPDATE public.profiles
-- SET is_admin = true
-- WHERE email = 'scarioti@gmail.com';

-- =============================================
-- VERIFICA POLICIES
-- =============================================

-- Verifica che tutte le policy siano attive
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- =============================================
-- DIFFERENZE RISPETTO ALLA VERSIONE RESTRITTIVA
-- =============================================

/*
CHIAVE: Questa versione è più PERMISSIVA per l'app mobile

1. CHIESE:
   ✅ Tutti gli utenti autenticati possono LEGGERE le chiese
   ❌ Solo admin possono MODIFICARE/ELIMINARE

2. CHURCH_METADATA:
   ✅ Tutti gli utenti autenticati possono LEGGERE i metadata
   ❌ Solo admin possono MODIFICARE

3. USER_PERMISSIONS:
   ✅ Gli utenti possono leggere i PROPRI permessi
   ✅ Admin possono leggere TUTTI i permessi

4. PROFILES:
   ✅ Gli utenti possono leggere/modificare il PROPRIO profilo
   ✅ Admin possono leggere/modificare TUTTI i profili

5. FAVORITES:
   ✅ Gli utenti possono gestire i PROPRI preferiti

6. CHURCH_ADMIN_REQUESTS:
   ✅ Gli utenti possono creare richieste per SE STESSI
   ✅ Gli utenti possono leggere le PROPRIE richieste
   ✅ Admin possono leggere/eliminare TUTTE le richieste

SICUREZZA MANTENUTA:
- ❌ Gli utenti NON possono modificare chiese di altri
- ❌ Gli utenti NON possono modificare profili di altri
- ❌ Gli utenti NON possono gestire permessi
- ❌ Solo admin possono eliminare chiese
*/
