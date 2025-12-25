-- =============================================
-- ROLLBACK RLS POLICIES
-- =============================================
-- Questo script rimuove tutte le RLS policies e disabilita RLS
-- Usalo SOLO se hai problemi dopo aver applicato le policies
-- ATTENZIONE: Questo rimuove le protezioni di sicurezza!

-- =============================================
-- STEP 1: ELIMINA TUTTE LE POLICIES
-- =============================================

-- Policies per profiles
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update profiles" ON public.profiles;

-- Policies per chiese
DROP POLICY IF EXISTS "Admins can read churches" ON public.chiese;
DROP POLICY IF EXISTS "Admins can insert churches" ON public.chiese;
DROP POLICY IF EXISTS "Admins can update churches" ON public.chiese;
DROP POLICY IF EXISTS "Super admins can delete churches" ON public.chiese;

-- Policies per user_permissions
DROP POLICY IF EXISTS "Admins can read permissions" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins can insert permissions" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins can update permissions" ON public.user_permissions;
DROP POLICY IF EXISTS "Admins can delete permissions" ON public.user_permissions;

-- Policies per church_admin_requests
DROP POLICY IF EXISTS "Users can create own requests" ON public.church_admin_requests;
DROP POLICY IF EXISTS "Users can read own requests" ON public.church_admin_requests;
DROP POLICY IF EXISTS "Admins can read all requests" ON public.church_admin_requests;
DROP POLICY IF EXISTS "Admins can delete requests" ON public.church_admin_requests;

-- Policies per church_metadata
DROP POLICY IF EXISTS "Admins can read metadata" ON public.church_metadata;
DROP POLICY IF EXISTS "Admins can insert metadata" ON public.church_metadata;
DROP POLICY IF EXISTS "Admins can update metadata" ON public.church_metadata;

-- Policies per favorites
DROP POLICY IF EXISTS "Users can read own favorites" ON public.favorites;
DROP POLICY IF EXISTS "Users can insert own favorites" ON public.favorites;
DROP POLICY IF EXISTS "Users can delete own favorites" ON public.favorites;

-- =============================================
-- STEP 2: DISABILITA RLS SU TUTTE LE TABELLE
-- =============================================

ALTER TABLE public.chiese DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_permissions DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_admin_requests DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_metadata DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites DISABLE ROW LEVEL SECURITY;

-- =============================================
-- STEP 3: ELIMINA FUNZIONI HELPER (OPZIONALE)
-- =============================================

DROP FUNCTION IF EXISTS public.is_admin();
DROP FUNCTION IF EXISTS public.can_manage_church(text);

-- =============================================
-- STEP 4: ELIMINA TRIGGER (OPZIONALE)
-- =============================================
-- ATTENZIONE: Questo impedirà la creazione automatica dei profili
-- Rimuovi il commento solo se necessario

-- DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
-- DROP FUNCTION IF EXISTS public.handle_new_user();

-- =============================================
-- VERIFICA
-- =============================================

-- Verifica che RLS sia disabilitato
SELECT
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('chiese', 'profiles', 'user_permissions', 'church_admin_requests', 'church_metadata', 'favorites')
ORDER BY tablename;

-- Verifica che non ci siano più policies
SELECT
  schemaname,
  tablename,
  policyname
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Se entrambe le query non restituiscono risultati (o rowsecurity=false), il rollback è completo!
