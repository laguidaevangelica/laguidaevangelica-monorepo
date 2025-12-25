

CREATE TABLE public.chiese (
  ID text NOT NULL UNIQUE,
  NOME text,
  INDIRIZZO text,
  CAP text,
  CITTA text,
  PROVINCIA text,
  REGIONE text,
  ID_REGIONE bigint
);
CREATE TABLE public.church_admin_requests (
  ID bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  USER_ID uuid NOT NULL,
  CHURCH_ID character varying NOT NULL,
  CREATED_AT timestamp with time zone NOT NULL DEFAULT now(),
  RUOLO character varying NOT NULL,
  CONSTRAINT church_admin_requests_pkey PRIMARY KEY (ID),
  CONSTRAINT church_admin_requests_CHURCH_ID_fkey FOREIGN KEY (CHURCH_ID) REFERENCES public.chiese(ID),
  CONSTRAINT church_admin_requests_user_id_fkey FOREIGN KEY (USER_ID) REFERENCES public.profiles(id),
  CONSTRAINT church_admin_requests_USER_ID_fkey FOREIGN KEY (USER_ID) REFERENCES public.profiles(id)
);
CREATE TABLE public.church_metadata (
  ID bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  VAR_ID bigint NOT NULL,
  VAR_VALUE text NOT NULL,
  CREATED_BY character varying NOT NULL,
  CREATED_AT timestamp with time zone NOT NULL DEFAULT now(),
  CHURCH_ID text NOT NULL,
  UPDATED_AT timestamp with time zone DEFAULT now(),
  UPDATED_BY character varying,
  CONSTRAINT church_metadata_pkey PRIMARY KEY (ID),
  CONSTRAINT church_metadata_VAR_ID_fkey FOREIGN KEY (VAR_ID) REFERENCES public.variables(ID),
  CONSTRAINT church_metadata_CHURCH_ID_fkey FOREIGN KEY (CHURCH_ID) REFERENCES public.chiese(ID)
);
CREATE TABLE public.favorites (
  ID bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  USER_ID uuid NOT NULL DEFAULT gen_random_uuid(),
  CHURCH_ID character varying NOT NULL DEFAULT '20'::character varying,
  CREATED_AT timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT favorites_pkey PRIMARY KEY (ID),
  CONSTRAINT favorites_user_id_fkey FOREIGN KEY (USER_ID) REFERENCES public.profiles(id),
  CONSTRAINT favorites_CHURCH_ID_fkey FOREIGN KEY (CHURCH_ID) REFERENCES public.chiese(ID)
);
CREATE TABLE public.profiles (
  id uuid NOT NULL,
  updated_at timestamp with time zone,
  username text,
  full_name text,
  avatar_url text,
  is_admin boolean DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  city text,
  email text,
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);
CREATE TABLE public.user_permissions (
  ID bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  CREATED_AT timestamp with time zone NOT NULL DEFAULT now(),
  PERMISSION text,
  CHURCH_ID text NOT NULL,
  ACTIVE boolean NOT NULL DEFAULT false,
  USER_ID uuid,
  CONSTRAINT user_permissions_pkey PRIMARY KEY (ID),
  CONSTRAINT user_permissions_CHURCH_ID_fkey FOREIGN KEY (CHURCH_ID) REFERENCES public.chiese(ID),
  CONSTRAINT user_permissions_user_id_fkey FOREIGN KEY (USER_ID) REFERENCES public.profiles(id)
);
CREATE TABLE public.user_tokens (
  ID bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  USER_ID uuid NOT NULL,
  TOKEN text NOT NULL,
  PLATFORM text,
  UPDATED_AT timestamp without time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT user_tokens_pkey PRIMARY KEY (ID),
  CONSTRAINT user_tokens_user_id_fkey FOREIGN KEY (USER_ID) REFERENCES public.profiles(id)
);
CREATE TABLE public.variables (
  ID bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  CONTEXT character varying NOT NULL,
  VAR_NAME character varying NOT NULL,
  TYPE character varying NOT NULL DEFAULT 'text'::character varying,
  ORDER smallint NOT NULL DEFAULT '1'::smallint,
  SHOW_IN_GUI boolean NOT NULL DEFAULT true,
  CONSTRAINT variables_pkey PRIMARY KEY (ID)
);