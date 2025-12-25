// PATCH PER FIX "Chiesa non trovata"
// File: admin/src/views/UsersView.vue
//
// Sostituisci la funzione searchChurches (righe ~728-748) con questa:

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

    // FIX: Preserva le chiese già selezionate nell'array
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
