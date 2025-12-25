# Sistema Multi-Ruolo

Documentazione del sistema di gestione ruoli multipli per utenti del pannello admin.

## Concetto

Un utente può avere **contemporaneamente**:
1. Un **ruolo principale** nel pannello admin (Super Admin, Admin, Gestore Nazionale, ecc.)
2. **Chiese specifiche** assegnate a lui come gestore

Questo è particolarmente importante perché:
- `scarioti@gmail.com` è **Super Admin** ma può anche gestire chiese specifiche
- Un **Admin** può avere chiese assegnate e gestirle tramite l'app mobile
- Un **Gestore Regionale** può avere anche chiese specifiche in altre regioni

## Struttura Database

### Tabella `profiles`

```sql
CREATE TABLE profiles (
  id uuid PRIMARY KEY,
  email text,
  full_name text,
  is_admin boolean DEFAULT false,  -- Indica se può accedere al pannello admin
  ...
);
```

- `is_admin = true` → L'utente può accedere al pannello admin
- `is_admin = false` → L'utente può solo usare l'app mobile

### Tabella `user_permissions`

```sql
CREATE TABLE user_permissions (
  ID bigint PRIMARY KEY,
  USER_ID uuid REFERENCES profiles(id),
  CHURCH_ID text REFERENCES chiese(ID),
  PERMISSION text,  -- Es: 'EDITOR', 'REGIONALE', 'NAZIONALE', 'ADMIN', 'SADMIN'
  ACTIVE boolean DEFAULT false
);
```

**Esempi di permessi:**

#### Utente con solo chiese assegnate:
```sql
-- Mario gestisce 2 chiese
INSERT INTO user_permissions (USER_ID, CHURCH_ID, PERMISSION, ACTIVE)
VALUES
  ('uuid-mario', 'ITA60', 'EDITOR', true),
  ('uuid-mario', 'ITA61', 'EDITOR', true);
```

#### Super Admin con chiese assegnate:
```sql
-- scarioti@gmail.com (Super Admin) + gestisce anche chiesa specifica
-- Profilo
UPDATE profiles SET is_admin = true WHERE email = 'scarioti@gmail.com';

-- Permessi
INSERT INTO user_permissions (USER_ID, CHURCH_ID, PERMISSION, ACTIVE)
VALUES
  ('uuid-scarioti', 'ITA60', 'EDITOR', true);
```

#### Admin Regionale con chiese extra:
```sql
-- Giovanni è Gestore Regionale del Lazio + gestisce una chiesa in Toscana
INSERT INTO user_permissions (USER_ID, CHURCH_ID, PERMISSION, ACTIVE)
VALUES
  ('uuid-giovanni', 'Lazio', 'REGIONALE', true),  -- CHURCH_ID = nome regione
  ('uuid-giovanni', 'ITA120', 'EDITOR', true);  -- Chiesa specifica in Toscana
```

## Logica dello Store (auth.js)

### Computed: `role`

Restituisce il **ruolo principale** (quello più alto nella gerarchia):

```javascript
const role = computed(() => {
  // 1. Super Admin hardcoded
  if (profile.value.email === 'scarioti@gmail.com') {
    return ROLES.SUPER_ADMIN
  }

  // 2. Trova il ruolo più alto dai permessi
  const roles = permissions.value.map(p => p.PERMISSION).filter(Boolean)
  let highestRole = null
  let highestLevel = 0

  roles.forEach(r => {
    const level = ROLE_HIERARCHY[r] || 0
    if (level > highestLevel) {
      highestLevel = level
      highestRole = r
    }
  })

  return highestRole || ROLES.CHURCH_MANAGER
})
```

**Gerarchia ruoli:**
1. Church Manager (1)
2. Regional Manager (2)
3. National Manager (3)
4. Admin (4)
5. Super Admin (5)

### Computed: `managedChurches`

Restituisce **tutte le chiese** assegnate all'utente:

```javascript
const managedChurches = computed(() => {
  return permissions.value
    .filter(p => p.ACTIVE && p.CHURCH_ID)  // Solo chiese con ID specifico
    .map(p => p.CHURCH_ID)
    .filter((id, index, self) => self.indexOf(id) === index)  // Rimuovi duplicati
})
```

### Computed: `allRoles`

Restituisce **tutti i ruoli** dell'utente (non solo quello principale):

```javascript
const allRoles = computed(() => {
  const roles = []

  if (profile.value.email === 'scarioti@gmail.com') {
    roles.push(ROLES.SUPER_ADMIN)
  }

  const permissionRoles = [...new Set(
    permissions.value
      .map(p => p.PERMISSION)
      .filter(Boolean)
  )]

  roles.push(...permissionRoles)
  return roles
})
```

### Metodo: `canManageChurch(churchId)`

Determina se l'utente può gestire una chiesa specifica:

```javascript
function canManageChurch(churchId) {
  // Admin e superiori possono gestire TUTTE le chiese
  if (isNational.value) return true

  // Altrimenti controlla se la chiesa è tra quelle assegnate
  return managedChurches.value.includes(churchId)
}
```

## Esempi Pratici

### Esempio 1: Super Admin con Chiesa

**Utente:** scarioti@gmail.com

**Database:**
```sql
-- Profile
email = 'scarioti@gmail.com'
is_admin = true

-- Permissions
PERMISSION = 'gestore_chiesa', CHURCH_ID = 'chiesa-roma-1', ACTIVE = true
```

**Risultato:**
- `role` → `'super_admin'` (hardcoded)
- `allRoles` → `['super_admin', 'gestore_chiesa']`
- `managedChurches` → `['chiesa-roma-1']`
- `canManageChurch('qualsiasi-chiesa')` → `true` (è Super Admin)
- `canManageChurch('chiesa-roma-1')` → `true` (è anche gestore specifico)

**Dashboard mostra:**
- Ruolo Principale: Super Admin
- Le Tue Chiese: 1 chiesa assegnata
- Ruoli Aggiuntivi: Super Admin, Gestore Chiesa

### Esempio 2: Admin Senza Chiese

**Utente:** admin@esempio.com

**Database:**
```sql
-- Profile
email = 'admin@esempio.com'
is_admin = true

-- Permissions
PERMISSION = 'admin', CHURCH_ID = NULL, ACTIVE = true
```

**Risultato:**
- `role` → `'admin'`
- `allRoles` → `['admin']`
- `managedChurches` → `[]` (nessuna chiesa specifica)
- `canManageChurch('qualsiasi-chiesa')` → `true` (è Admin)

**Dashboard mostra:**
- Ruolo Principale: Admin
- (Non mostra sezione "Le Tue Chiese" perché è vuota)
- (Non mostra "Ruoli Aggiuntivi" perché ha solo 1 ruolo)

### Esempio 3: Gestore Regionale + Chiesa Extra

**Utente:** giovanni@esempio.com

**Database:**
```sql
-- Profile
email = 'giovanni@esempio.com'
is_admin = true

-- Permissions
PERMISSION = 'gestore_regionale', CHURCH_ID = NULL, ACTIVE = true
PERMISSION = 'gestore_chiesa', CHURCH_ID = 'chiesa-extra', ACTIVE = true
```

**Risultato:**
- `role` → `'gestore_regionale'` (ruolo più alto)
- `allRoles` → `['gestore_regionale', 'gestore_chiesa']`
- `managedChurches` → `['chiesa-extra']`
- `canManageChurch('chiesa-lazio-1')` → `true` (Gestore Regionale del Lazio)
- `canManageChurch('chiesa-extra')` → `true` (assegnata esplicitamente)

**Dashboard mostra:**
- Ruolo Principale: Gestore Regionale
- Le Tue Chiese: 1 chiesa assegnata
- Nota: Come Gestore Regionale, puoi gestire tutte le chiese...
- Ruoli Aggiuntivi: Gestore Regionale, Gestore Chiesa

## Come Assegnare Ruoli Multipli

### Via SQL

```sql
-- 1. Rendi l'utente admin
UPDATE profiles
SET is_admin = true
WHERE email = 'utente@esempio.com';

-- 2. Assegna ruolo principale (Admin)
INSERT INTO user_permissions (USER_ID, CHURCH_ID, PERMISSION, ACTIVE)
VALUES (
  (SELECT id FROM profiles WHERE email = 'utente@esempio.com'),
  NULL,  -- NULL = ruolo globale
  'admin',
  true
);

-- 3. Assegna chiese specifiche
INSERT INTO user_permissions (USER_ID, CHURCH_ID, PERMISSION, ACTIVE)
VALUES
  ((SELECT id FROM profiles WHERE email = 'utente@esempio.com'), 'chiesa-1', 'gestore_chiesa', true),
  ((SELECT id FROM profiles WHERE email = 'utente@esempio.com'), 'chiesa-2', 'gestore_chiesa', true);
```

### Via Interfaccia

1. Vai su **Utenti Admin**
2. Modifica l'utente
3. Seleziona il **Ruolo** (questo crea un permesso con `CHURCH_ID = NULL`)
4. Seleziona le **Chiese Assegnate** (questo crea permessi con `CHURCH_ID` specifico)

**Nota:** L'interfaccia attuale potrebbe non supportare completamente la gestione multi-ruolo. Usa SQL per configurazioni complesse.

## Best Practices

1. **Super Admin hardcoded**: `scarioti@gmail.com` è sempre Super Admin, indipendentemente dai permessi nel database

2. **Ruoli globali**: Usa `CHURCH_ID = NULL` per ruoli che non sono legati a chiese specifiche:
   - `admin`
   - `gestore_nazionale`
   - `gestore_regionale`

3. **Chiese specifiche**: Usa `PERMISSION = 'gestore_chiesa'` con `CHURCH_ID` specifico per assegnare chiese

4. **Permessi attivi**: Solo permessi con `ACTIVE = true` vengono considerati

5. **Duplicati**: Evita di creare permessi duplicati (stesso USER_ID + CHURCH_ID + PERMISSION)

## Troubleshooting

### Utente non vede tutte le chiese che dovrebbe

**Verifica:**
```sql
SELECT * FROM user_permissions WHERE USER_ID = 'uuid-utente';
```

**Soluzione:**
- Controlla che `ACTIVE = true`
- Verifica che il ruolo sia corretto
- Controlla i filtri nella UI

### Utente ha accesso a troppe chiese

**Verifica:**
```sql
SELECT role, isNational FROM auth_store;
```

**Causa:** Potrebbe essere Gestore Nazionale/Admin e quindi può gestire TUTTE le chiese.

### Dashboard mostra ruoli sbagliati

**Verifica in console (F12):**
```javascript
authStore.role
authStore.allRoles
authStore.managedChurches
```

## Migrazione Dati Esistenti

Se hai già utenti con permessi, assicurati che:

```sql
-- Tutti gli admin hanno is_admin = true
UPDATE profiles
SET is_admin = true
WHERE id IN (SELECT DISTINCT USER_ID FROM user_permissions WHERE ACTIVE = true);

-- I Super Admin specifici sono marcati correttamente
-- (scarioti@gmail.com è gestito via codice, non serve aggiornare)
```

---

**Versione:** 1.0.0
**Ultimo aggiornamento:** 2024
