# Istruzioni per Correggere i Bug di Assegnazione Chiese

## Problema 1: "Chiesa non trovata" dopo l'aggiunta

### Causa
La funzione `searchChurches()` in `admin/src/views/UsersView.vue` sovrascrive completamente l'array `allChurches` ad ogni ricerca, eliminando le chiese precedentemente selezionate.

### Soluzione

Sostituire la funzione `searchChurches()` (righe 728-748) con questa versione che preserva le chiese selezionate:

```javascript
async function searchChurches(searchTerm) {
  if (!searchTerm || searchTerm.length < 2) {
    // Se la ricerca è vuota o troppo corta, carica solo le prime 50
    await loadChurches()
    return
  }

  try {
    const { data, error } = await supabase
      .from('chiese')
      .select('ID, NOME, CITTA, REGIONE, PROVINCIA')
      .or(`NOME.ilike.%${searchTerm}%,CITTA.ilike.%${searchTerm}%,REGIONE.ilike.%${searchTerm}%,PROVINCIA.ilike.%${searchTerm}%`)
      .order('NOME')
      .limit(100)

    if (error) throw error

    // CORREZIONE: Preserva le chiese già selezionate nell'array
    const newChurches = data || []
    const selectedChurchIds = [
      ...inviteFormData.value.managed_churches,
      ...editFormData.value.managed_churches
    ]

    // Aggiungi le chiese selezionate che non sono nei nuovi risultati
    const existingSelectedChurches = allChurches.value.filter(
      church => selectedChurchIds.includes(church.ID) &&
                !newChurches.some(nc => nc.ID === church.ID)
    )

    allChurches.value = [...newChurches, ...existingSelectedChurches]
  } catch (error) {
    console.error('Error searching churches:', error)
  }
}
```

### Alternativa: Carica le chiese selezionate quando apri il dialog di edit

Modifica la funzione `editUser()` (intorno alla riga 985) aggiungendo questo codice dopo aver impostato `editFormData`:

```javascript
async function editUser(user) {
  if (!canEditUser(user)) return

  const managedChurches = user.permissions
    .filter(p => p.PERMISSION === ROLES.EDITOR && p.CHURCH_ID)
    .map(p => p.CHURCH_ID)

  const managedRegions = user.permissions
    .filter(p => p.PERMISSION === ROLES.REGIONALE && p.REGION)
    .map(p => p.REGION)

  editFormData.value = {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    avatar_url: user.avatar_url,
    role: user.role,
    is_admin: user.is_admin,
    managed_churches: managedChurches,
    managed_regions: managedRegions
  }

  churchSearchQueryEdit.value = ''

  // CORREZIONE: Carica le chiese già assegnate se non sono nell'array
  if (managedChurches.length > 0) {
    const missingChurchIds = managedChurches.filter(
      id => !allChurches.value.some(c => c.ID === id)
    )

    if (missingChurchIds.length > 0) {
      try {
        const { data, error } = await supabase
          .from('chiese')
          .select('ID, NOME, CITTA, REGIONE, PROVINCIA')
          .in('ID', missingChurchIds)

        if (!error && data) {
          allChurches.value = [...allChurches.value, ...data]
        }
      } catch (error) {
        console.error('Error loading missing churches:', error)
      }
    }
  }

  editDialogVisible.value = true
}
```

---

## Problema 2: L'EDITOR non vede il pulsante di modifica nell'app mobile

### Diagnosi

Il problema potrebbe essere causato da:

1. **Permessi non salvati con REGION**: Quando crei permessi EDITOR, non viene salvato il campo `REGION` della chiesa. Questo potrebbe non essere critico ma è consigliabile salvarlo per coerenza.

2. **Permessi non attivi**: Verifica che i permessi vengano salvati con `ACTIVE = true`

3. **Case mismatch tra ID**: Assicurati che `CHURCH_ID` nel permesso corrisponda esattamente a `church.ID`

### Soluzione 1: Aggiungi il campo REGION ai permessi EDITOR

Modifica la creazione permessi EDITOR in `inviteUser()` (righe 924-943):

```javascript
else if (inviteFormData.value.role === ROLES.EDITOR) {
  // Se ha chiese selezionate, crea un permesso per ognuna
  if (inviteFormData.value.managed_churches.length > 0) {
    inviteFormData.value.managed_churches.forEach(churchId => {
      // CORREZIONE: Trova la chiesa per recuperare la sua REGIONE
      const church = allChurches.value.find(c => c.ID === churchId)

      newPermissions.push({
        USER_ID: selectedUserId,
        PERMISSION: ROLES.EDITOR,
        CHURCH_ID: churchId,
        REGION: church?.REGIONE || null, // Aggiungi la regione
        ACTIVE: true
      })
    })
  } else {
    // Altrimenti crea un permesso generico
    newPermissions.push({
      USER_ID: selectedUserId,
      PERMISSION: ROLES.EDITOR,
      CHURCH_ID: null,
      REGION: null,
      ACTIVE: true
    })
  }
}
```

E fai lo stesso in `saveUser()` (righe 1061-1079):

```javascript
else if (editFormData.value.role === ROLES.EDITOR) {
  if (editFormData.value.managed_churches.length > 0) {
    editFormData.value.managed_churches.forEach(churchId => {
      // CORREZIONE: Trova la chiesa per recuperare la sua REGIONE
      const church = allChurches.value.find(c => c.ID === churchId)

      newPermissions.push({
        USER_ID: editFormData.value.id,
        PERMISSION: ROLES.EDITOR,
        CHURCH_ID: churchId,
        REGION: church?.REGIONE || null, // Aggiungi la regione
        ACTIVE: true
      })
    })
  } else {
    // Se non ha chiese selezionate, crea un permesso generico
    newPermissions.push({
      USER_ID: editFormData.value.id,
      PERMISSION: ROLES.EDITOR,
      CHURCH_ID: null,
      REGION: null,
      ACTIVE: true
    })
  }
}
```

### Soluzione 2: Debug del problema nell'app mobile

Se dopo aver applicato la Soluzione 1 il problema persiste, aggiungi logging per diagnosticare:

1. Apri `mobile-app/src/stores/auth.js`
2. Modifica la funzione `canEditChurch()` (riga 112) per aggiungere console.log:

```javascript
function canEditChurch(church) {
  if (!user.value || !church) {
    console.log('[canEditChurch] No user or church', { user: user.value, church })
    return false
  }

  console.log('[canEditChurch] Checking permissions for church:', church.ID, church.NOME)
  console.log('[canEditChurch] User permissions:', userPermissions.value)

  const result = userPermissions.value.some(permission => {
    console.log('[canEditChurch] Checking permission:', permission)

    if (!permission.ACTIVE) {
      console.log('[canEditChurch] Permission not active')
      return false
    }

    // Super Admin can edit everything
    if (permission.PERMISSION === 'SADMIN') return true

    // Admin can edit everything
    if (permission.PERMISSION === 'ADMIN') return true

    // Nazionale can edit everything
    if (permission.PERMISSION === 'NAZIONALE') return true

    // Editor can edit specific church
    if (permission.PERMISSION === 'EDITOR' && permission.CHURCH_ID === church.ID) {
      console.log('[canEditChurch] EDITOR match found!', {
        permissionChurchId: permission.CHURCH_ID,
        churchId: church.ID,
        match: permission.CHURCH_ID === church.ID
      })
      return true
    }

    // Regionale can edit churches in their region
    if (permission.PERMISSION === 'REGIONALE' && permission.REGION === church.REGIONE) {
      console.log('[canEditChurch] REGIONALE match found!')
      return true
    }

    return false
  })

  console.log('[canEditChurch] Final result:', result)
  return result
}
```

3. Apri l'app mobile con gli strumenti di sviluppo del browser e controlla la console quando visualizzi una chiesa.

### Soluzione 3: Verifica i dati nel database

Esegui questa query Supabase per verificare che i permessi siano stati creati correttamente:

```sql
SELECT
  up.*,
  p.full_name,
  p.email,
  c.NOME as church_name,
  c.REGIONE as church_region
FROM user_permissions up
LEFT JOIN profiles p ON p.id = up.USER_ID
LEFT JOIN chiese c ON c.ID = up.CHURCH_ID
WHERE up.PERMISSION = 'EDITOR'
ORDER BY up.created_at DESC;
```

Verifica che:
- `CHURCH_ID` non sia NULL per i permessi EDITOR specifici
- `ACTIVE` sia `true`
- `CHURCH_ID` corrisponda all'ID della chiesa che l'utente dovrebbe modificare

---

## Come Applicare le Correzioni

1. **Ferma il server di sviluppo** se è in esecuzione (Ctrl+C)
2. **Apri `admin/src/views/UsersView.vue`**
3. **Applica le correzioni** seguendo le istruzioni sopra
4. **Salva il file**
5. **Riavvia il server di sviluppo**
6. **Testa** creando/modificando un utente EDITOR e assegnandogli una chiesa

---

## Test Raccomandati

### Test Problema 1:
1. Vai in Admin → Utenti Admin → Modifica utente EDITOR
2. Cerca una chiesa (es: "Roma")
3. Aggiungi una chiesa dalla lista
4. Cerca un'altra chiesa (es: "Milano")
5. Verifica che la chiesa precedentemente aggiunta mostri ancora il nome corretto e non "Chiesa non trovata"

### Test Problema 2:
1. Crea un nuovo utente con ruolo EDITOR e assegnagli una chiesa specifica
2. Fai logout dall'admin
3. Accedi alla mobile app con l'utente EDITOR appena creato
4. Naviga alla pagina della chiesa assegnata
5. Verifica che compaia il pulsante di modifica (icona matita)

---

## Note Aggiuntive

- Le correzioni sono retrocompatibili e non richiedono migrazione del database
- È consigliabile applicare entrambe le soluzioni per garantire robustezza
- Se il problema persiste, usa il codice di debug nella Soluzione 2 per investigare ulteriormente
