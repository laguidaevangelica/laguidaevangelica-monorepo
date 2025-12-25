// PATCH PER FIX "EDITOR non vede bottone modifica"
// File: admin/src/views/UsersView.vue
//
// Modifica 1: Nella funzione inviteUser() (righe ~924-943)
// Sostituisci il blocco EDITOR con:

else if (inviteFormData.value.role === ROLES.EDITOR) {
  // Se ha chiese selezionate, crea un permesso per ognuna
  if (inviteFormData.value.managed_churches.length > 0) {
    inviteFormData.value.managed_churches.forEach(churchId => {
      // FIX: Trova la chiesa per recuperare la sua REGIONE
      const church = allChurches.value.find(c => c.ID === churchId)

      newPermissions.push({
        USER_ID: selectedUserId,
        PERMISSION: ROLES.EDITOR,
        CHURCH_ID: churchId,
        REGION: church?.REGIONE || null, // FIX: Aggiungi la regione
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

// ==============================================
// Modifica 2: Nella funzione saveUser() (righe ~1061-1079)
// Sostituisci il blocco EDITOR con:

else if (editFormData.value.role === ROLES.EDITOR) {
  if (editFormData.value.managed_churches.length > 0) {
    editFormData.value.managed_churches.forEach(churchId => {
      // FIX: Trova la chiesa per recuperare la sua REGIONE
      const church = allChurches.value.find(c => c.ID === churchId)

      newPermissions.push({
        USER_ID: editFormData.value.id,
        PERMISSION: ROLES.EDITOR,
        CHURCH_ID: churchId,
        REGION: church?.REGIONE || null, // FIX: Aggiungi la regione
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
