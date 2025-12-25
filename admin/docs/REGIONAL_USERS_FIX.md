# Fix per Gestione Utenti REGIONALI

## Problema Risolto

L'applicazione non gestiva correttamente gli utenti admin con ruolo REGIONALE. Il campo `REGION` era già presente nella tabella `user_permissions`, ma il codice stava ancora usando `CHURCH_ID` per memorizzare i nomi delle regioni, causando un errore di vincolo di chiave esterna.

## Modifiche Implementate

### 1. Database
- ✅ La colonna `REGION` esiste già nella tabella `user_permissions`
- ✅ La colonna `CHURCH_ID` può essere NULL (necessario per permessi non legati a chiese specifiche)

### 2. Backend Logic ([src/stores/auth.js](../src/stores/auth.js))

#### `managedChurches`
- Ora filtra solo i permessi con `PERMISSION = 'EDITOR'` e `CHURCH_ID` presente
- Esclude i permessi regionali dalla lista delle chiese gestite

#### `managedRegions`
- Legge dalla colonna `REGION` invece di `CHURCH_ID`
- Filtra i permessi con `PERMISSION = 'REGIONALE'` e `REGION` presente

#### `canManageChurch(churchId, churchRegion)`
- Controlla se l'utente può gestire una chiesa specifica
- Per utenti REGIONALI, verifica che la regione della chiesa sia nelle regioni assegnate
- Accetta un parametro opzionale `churchRegion` per ottimizzare la verifica

### 3. Frontend - Gestione Utenti ([src/views/UsersView.vue](../src/views/UsersView.vue))

#### Creazione utente REGIONALE (funzione `inviteUser`)
```javascript
// Per ogni regione selezionata, crea un permesso
inviteFormData.value.managed_regions.forEach(region => {
  newPermissions.push({
    USER_ID: selectedUserId,
    PERMISSION: ROLES.REGIONALE,
    REGION: region,        // ✅ Usa REGION
    CHURCH_ID: null,       // ✅ CHURCH_ID è NULL
    ACTIVE: true
  })
})
```

#### Modifica utente REGIONALE (funzione `saveUser`)
- Elimina tutti i permessi esistenti
- Crea nuovi permessi con `REGION` popolata e `CHURCH_ID = NULL`

#### Caricamento utenti (funzione `loadUsers`)
- Aggiunta la colonna `REGION` alla query di selezione
- Estrazione delle regioni dai permessi con `p.REGION` invece di `p.CHURCH_ID`

### 4. Frontend - Visualizzazione Chiese

#### [src/views/ChurchesView.vue](../src/views/ChurchesView.vue)
```javascript
// Utenti REGIONALI vedono solo chiese delle loro regioni
if (authStore.role === ROLES.REGIONALE) {
  if (authStore.managedRegions.length > 0) {
    query = query.in('REGIONE', authStore.managedRegions)
  }
}
```

#### [src/views/DashboardView.vue](../src/views/DashboardView.vue)
- Stessa logica applicata per le chiese recenti nella dashboard

#### [src/views/ChurchEditView.vue](../src/views/ChurchEditView.vue) e [src/views/ChurchDetailView.vue](../src/views/ChurchDetailView.vue)
- Aggiornati per passare `churchRegion` a `canManageChurch()`

### 5. Frontend - Nascondere Gestione Admin ([src/layouts/MainLayout.vue](../src/layouts/MainLayout.vue))

Gli utenti non-ADMIN/SADMIN non vedono più:
- "Utenti Admin" (solo ADMIN/SADMIN)
- "Richieste Admin" (solo ADMIN/SADMIN)
- "Utility" (solo ADMIN/SADMIN)

## Struttura Permessi

### Utente EDITOR
```javascript
{
  USER_ID: "uuid",
  PERMISSION: "EDITOR",
  CHURCH_ID: "id-chiesa",  // ✅ ID della chiesa
  REGION: null,            // NULL
  ACTIVE: true
}
```

### Utente REGIONALE (esempio: Lazio e Lombardia)
```javascript
// Permesso 1
{
  USER_ID: "uuid",
  PERMISSION: "REGIONALE",
  CHURCH_ID: null,         // NULL
  REGION: "Lazio",         // ✅ Nome regione
  ACTIVE: true
}
// Permesso 2
{
  USER_ID: "uuid",
  PERMISSION: "REGIONALE",
  CHURCH_ID: null,         // NULL
  REGION: "Lombardia",     // ✅ Nome regione
  ACTIVE: true
}
```

### Utente NAZIONALE/ADMIN/SADMIN
```javascript
{
  USER_ID: "uuid",
  PERMISSION: "NAZIONALE",  // o "ADMIN" o "SADMIN"
  CHURCH_ID: null,          // NULL
  REGION: null,             // NULL
  ACTIVE: true
}
```

## Regole di Visibilità

| Ruolo | Chiese Visibili | Gestione Utenti | Richieste Admin |
|-------|----------------|-----------------|-----------------|
| EDITOR | Solo chiese assegnate | ❌ | ❌ |
| REGIONALE | Chiese delle regioni assegnate | ❌ | ❌ |
| NAZIONALE | Tutte le chiese | ❌ | ❌ |
| ADMIN | Tutte le chiese | ✅ Solo < ADMIN | ✅ |
| SADMIN | Tutte le chiese | ✅ Tutti | ✅ |

## Test

Per verificare che tutto funzioni correttamente:

1. **Crea un utente REGIONALE**:
   - Vai su "Utenti Admin"
   - Clicca "Invita Utente"
   - Seleziona ruolo "Regionale"
   - Seleziona una o più regioni (es. Lazio, Lombardia)
   - Salva

2. **Verifica database**:
   ```sql
   SELECT * FROM user_permissions
   WHERE PERMISSION = 'REGIONALE'
   ```
   - Dovrebbe mostrare righe con `REGION` popolata e `CHURCH_ID = NULL`

3. **Login come utente REGIONALE**:
   - L'utente dovrebbe vedere solo le chiese delle regioni assegnate
   - Non dovrebbe vedere "Utenti Admin" e "Richieste Admin" nel menu

4. **Modifica una chiesa**:
   - L'utente REGIONALE può modificare solo chiese delle sue regioni
   - Non può modificare chiese di altre regioni

## Migrazione Dati Esistenti

Se ci sono già utenti REGIONALI con dati in `CHURCH_ID`, esegui questo script:

```sql
-- Migra i dati esistenti da CHURCH_ID a REGION
UPDATE user_permissions
SET
  REGION = CHURCH_ID,
  CHURCH_ID = NULL
WHERE
  PERMISSION = 'REGIONALE'
  AND CHURCH_ID IS NOT NULL
  AND CHURCH_ID NOT IN (SELECT ID FROM chiese);
```

## Note Importanti

- ⚠️ La colonna `CHURCH_ID` deve accettare valori NULL
- ⚠️ Per ruoli REGIONALE, `CHURCH_ID` deve essere sempre NULL
- ⚠️ Per ruoli EDITOR, `CHURCH_ID` deve contenere un ID valido dalla tabella `chiese`
- ⚠️ Per ruoli NAZIONALE/ADMIN/SADMIN, sia `CHURCH_ID` che `REGION` devono essere NULL
