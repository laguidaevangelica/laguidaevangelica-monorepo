<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Gestione Chiese</h1>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        @click="openCreateDialog"
        :disabled="!canCreate"
      >
        Nuova Chiesa
      </v-btn>
    </div>

    <v-card>
      <v-card-text>
        <div class="toolbar">
          <v-text-field
            v-model="filters.search"
            placeholder="Cerca per nome, città o regione..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            clearable
            @input="handleSearch"
            class="search-input"
          />

          <v-select
            v-if="authStore.isRegional && !authStore.isNational"
            v-model="filters.region"
            :items="availableRegions"
            placeholder="Filtra per regione"
            variant="outlined"
            density="compact"
            clearable
            @update:model-value="loadChurches"
          />

          <v-btn
            v-if="filters.strangeNames"
            prepend-icon="mdi-filter-outline"
            color="warning"
            @click="clearStrangeNamesFilter"
          >
            Filtro: Da Verificare
          </v-btn>
        </div>

        <v-data-table
          :items="churches"
          :headers="[
            { title: 'Nome', key: 'NOME', sortable: true },
            { title: 'Città', key: 'CITTA', sortable: true },
            { title: 'Provincia', key: 'PROVINCIA', sortable: true },
            { title: 'Regione', key: 'REGIONE', sortable: true },
            { title: 'Azioni', key: 'actions', sortable: false }
          ]"
          :loading="loading"
          :items-per-page="10"
          :items-per-page-options="[10, 25, 50]"
        >
          <template #[`item.actions`]="{ item }">
            <div class="action-buttons">
              <v-tooltip location="top">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-eye-outline"
                    color="info"
                    variant="text"
                    size="small"
                    @click="viewChurch(item)"
                  />
                </template>
                <span>Dettagli</span>
              </v-tooltip>

              <v-tooltip location="top">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-pencil-outline"
                    color="warning"
                    variant="text"
                    size="small"
                    @click="editChurch(item)"
                    :disabled="!canManageChurch(item.ID, item.REGIONE)"
                  />
                </template>
                <span>Modifica</span>
              </v-tooltip>

              <v-tooltip location="top">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-delete-outline"
                    color="error"
                    variant="text"
                    size="small"
                    @click="confirmDelete(item)"
                    :disabled="!authStore.isAdmin"
                  />
                </template>
                <span>Elimina</span>
              </v-tooltip>

              <v-tooltip location="top">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    variant="text"
                    size="small"
                    @click="confirmToggleVerified(item)"
                    :disabled="!authStore.isAdmin"
                  >
                    <span
                      class="material-symbols-outlined"
                      :style="{ color: item.VERIFIED ? '#2196F3' : '#F44336' }"
                    >
                      verified
                    </span>
                  </v-btn>
                </template>
                <span>{{ item.VERIFIED ? 'Rimuovi verifica' : 'Verifica chiesa' }}</span>
              </v-tooltip>
            </div>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <!-- Dialog Crea/Modifica Chiesa -->
    <v-dialog
      v-model="dialogVisible"
      max-width="600"
    >
      <v-card>
        <v-card-title>
          {{ editMode ? 'Modifica Chiesa' : 'Nuova Chiesa' }}
        </v-card-title>

        <v-card-text>
          <div class="form-grid">
            <div class="field">
              <v-text-field
                v-model="formData.NOME"
                label="Nome *"
                :error-messages="errors.NOME"
                placeholder="Nome della chiesa"
              />
            </div>

            <div class="field">
              <v-text-field
                v-model="formData.INDIRIZZO"
                label="Indirizzo"
                placeholder="Via, numero civico"
              />
            </div>

            <div class="field-group">
              <v-text-field
                v-model="formData.CAP"
                label="CAP"
                placeholder="00100"
                maxlength="5"
              />

              <v-text-field
                v-model="formData.CITTA"
                label="Città *"
                :error-messages="errors.CITTA"
                placeholder="Nome città"
              />
            </div>

            <div class="field-group">
              <v-text-field
                v-model="formData.PROVINCIA"
                label="Provincia"
                placeholder="RM"
                maxlength="2"
              />

              <v-select
                v-model="formData.REGIONE"
                :items="italianRegions"
                label="Regione *"
                placeholder="Seleziona regione"
                :error-messages="errors.REGIONE"
              />
            </div>
          </div>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            variant="text"
            @click="dialogVisible = false"
          >
            Annulla
          </v-btn>
          <v-btn
            color="primary"
            :loading="saving"
            @click="saveChurch"
          >
            {{ editMode ? 'Salva' : 'Crea' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog Conferma Eliminazione -->
    <v-dialog
      v-model="deleteDialogVisible"
      max-width="450"
    >
      <v-card>
        <v-card-title>Conferma Eliminazione</v-card-title>

        <v-card-text>
          <div class="confirmation-content">
            <v-icon color="warning" size="64">mdi-alert</v-icon>
            <p>
              Sei sicuro di voler eliminare la chiesa
              <strong>{{ churchToDelete?.NOME }}</strong>?
            </p>
            <p class="warning-text">Questa azione non può essere annullata.</p>
          </div>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            variant="text"
            @click="deleteDialogVisible = false"
          >
            Annulla
          </v-btn>
          <v-btn
            color="error"
            :loading="deleting"
            @click="deleteChurch"
          >
            Elimina
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog Conferma Verifica/Rimuovi Verifica -->
    <v-dialog
      v-model="verifyDialogVisible"
      max-width="450"
    >
      <v-card>
        <v-card-title>
          {{ churchToVerify?.VERIFIED ? 'Rimuovi Verifica' : 'Verifica Chiesa' }}
        </v-card-title>

        <v-card-text>
          <div class="confirmation-content">
            <span
              class="material-symbols-outlined"
              :style="{
                color: churchToVerify?.VERIFIED ? '#F44336' : '#2196F3',
                fontSize: '64px'
              }"
            >
              verified
            </span>
            <p v-if="!churchToVerify?.VERIFIED">
              Sei sicuro di voler <strong>verificare</strong> la chiesa
              <strong>{{ churchToVerify?.NOME }}</strong>?
            </p>
            <p v-else>
              Sei sicuro di voler <strong>rimuovere la verifica</strong> dalla chiesa
              <strong>{{ churchToVerify?.NOME }}</strong>?
            </p>
            <p class="info-text">
              {{ churchToVerify?.VERIFIED
                ? 'La chiesa tornerà a comparire nel filtro delle chiese da verificare.'
                : 'La chiesa non comparirà più nel filtro delle chiese da verificare.'
              }}
            </p>
          </div>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            variant="text"
            @click="verifyDialogVisible = false"
          >
            Annulla
          </v-btn>
          <v-btn
            :color="churchToVerify?.VERIFIED ? 'error' : 'primary'"
            :loading="verifying"
            @click="toggleVerified"
          >
            {{ churchToVerify?.VERIFIED ? 'Rimuovi Verifica' : 'Verifica' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore, ROLES } from '@/stores/auth'
import { supabase } from '@/lib/supabase'
import { useSnackbar } from '@/composables/useSnackbar'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const snackbar = useSnackbar()

const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const verifying = ref(false)
const churches = ref([])
const selectedChurch = ref(null)
const dialogVisible = ref(false)
const deleteDialogVisible = ref(false)
const verifyDialogVisible = ref(false)
const editMode = ref(false)
const churchToDelete = ref(null)
const churchToVerify = ref(null)

const filters = ref({
  search: '',
  region: null,
  strangeNames: false
})

const formData = ref({
  ID: null,
  NOME: '',
  INDIRIZZO: '',
  CAP: '',
  CITTA: '',
  PROVINCIA: '',
  REGIONE: '',
  ID_REGIONE: null
})

const errors = ref({})

const italianRegions = [
  'Abruzzo', 'Basilicata', 'Calabria', 'Campania', 'Emilia-Romagna',
  'Friuli-Venezia Giulia', 'Lazio', 'Liguria', 'Lombardia', 'Marche',
  'Molise', 'Piemonte', 'Puglia', 'Sardegna', 'Sicilia', 'Toscana',
  'Trentino-Alto Adige', 'Umbria', 'Valle d\'Aosta', 'Veneto'
]

const availableRegions = computed(() => {
  if (authStore.isNational) return italianRegions
  return authStore.managedRegions
})

const canCreate = computed(() => authStore.isNational)

function canManageChurch(churchId, churchRegion = null) {
  return authStore.canManageChurch(churchId, churchRegion)
}

async function loadChurches() {
  loading.value = true

  try {
    let query = supabase
      .from('chiese')
      .select('*')

    // Applica filtri per permessi
    if (!authStore.isNational) {
      if (authStore.role === ROLES.EDITOR) {
        // Editor: solo chiese assegnate
        if (authStore.managedChurches.length > 0) {
          query = query.in('ID', authStore.managedChurches)
        } else {
          // Se non ha chiese assegnate, non mostrare nulla
          churches.value = []
          loading.value = false
          return
        }
      } else if (authStore.role === ROLES.REGIONALE) {
        // Regionale: solo chiese delle regioni assegnate
        if (authStore.managedRegions.length > 0) {
          query = query.in('REGIONE', authStore.managedRegions)
        } else {
          // Se non ha regioni assegnate, non mostrare nulla
          churches.value = []
          loading.value = false
          return
        }
      }
    }

    // Applica filtro ricerca
    if (filters.value.search) {
      const searchTerm = filters.value.search.trim()
      query = query.or(`NOME.ilike.%${searchTerm}%,CITTA.ilike.%${searchTerm}%,REGIONE.ilike.%${searchTerm}%,PROVINCIA.ilike.%${searchTerm}%`)
    }

    // Applica filtro regione (solo se non c'è ricerca)
    if (filters.value.region && !filters.value.search) {
      query = query.eq('REGIONE', filters.value.region)
    }

    // Aggiungi ordinamento DOPO aver configurato tutti i filtri
    // Includi i NULL all'inizio per assicurarsi che vengano recuperati
    query = query.order('NOME', { nullsFirst: true })

    const { data, error } = await query

    if (error) throw error

    let filteredData = data || []

    // Filtra chiese da verificare se il filtro è attivo
    if (filters.value.strangeNames) {
      filteredData = filteredData.filter(church => {
        // Escludi le chiese già verificate
        if (church.VERIFIED === true) return false

        // Nomi vuoti o null
        if (!church.NOME || church.NOME.trim() === '') return true

        // Caratteri veramente strani - accetta solo:
        // - Lettere A-Z a-z (anche con accenti italiani singoli: àèéìòùÀÈÉÌÒÙ)
        // - Numeri 0-9
        // - Spazi, apostrofi, trattini, punti, virgole
        const strangeCharsRegex = /[^A-Za-z0-9\s'.,-àèéìòùÀÈÉÌÒÙ]/
        if (strangeCharsRegex.test(church.NOME)) return true

        // Accenti ripetuti o consecutivi (minuscoli e maiuscoli)
        // Es: àà, èèèè, ùùùù, òòòò, àùè, ÀÀ, ÈÈ, ecc.
        const repeatedAccentsRegex = /([àèìòùÀÈÌÒÙ])\1|[àèìòùÀÈÌÒÙ]{2,}/
        if (repeatedAccentsRegex.test(church.NOME)) return true

        return false
      })
    }

    churches.value = filteredData
  } catch (error) {
    console.error('Error loading churches:', error)
    snackbar.add({
      severity: 'error',
      detail: 'Errore nel caricamento delle chiese'
    })
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  clearTimeout(window.searchTimeout)
  window.searchTimeout = setTimeout(() => {
    loadChurches()
  }, 500)
}

function openCreateDialog() {
  editMode.value = false
  formData.value = {
    ID: null,
    NOME: '',
    INDIRIZZO: '',
    CAP: '',
    CITTA: '',
    PROVINCIA: '',
    REGIONE: '',
    ID_REGIONE: null
  }
  errors.value = {}
  dialogVisible.value = true
}

function editChurch(church) {
  if (!canManageChurch(church.ID, church.REGIONE)) {
    snackbar.add({
      severity: 'warn',
      detail: 'Non hai i permessi per modificare questa chiesa'
    })
    return
  }

  editMode.value = true
  formData.value = { ...church }
  errors.value = {}
  dialogVisible.value = true
}

function viewChurch(church) {
  router.push(`/churches/${church.ID}`)
}

function validateForm() {
  errors.value = {}
  let isValid = true

  if (!formData.value.NOME?.trim()) {
    errors.value.NOME = 'Il nome è obbligatorio'
    isValid = false
  }

  if (!formData.value.CITTA?.trim()) {
    errors.value.CITTA = 'La città è obbligatoria'
    isValid = false
  }

  if (!formData.value.REGIONE) {
    errors.value.REGIONE = 'La regione è obbligatoria'
    isValid = false
  }

  return isValid
}

async function saveChurch() {
  if (!validateForm()) return

  saving.value = true

  try {
    if (editMode.value) {
      const { data, error } = await supabase
        .from('chiese')
        .update({
          NOME: formData.value.NOME,
          INDIRIZZO: formData.value.INDIRIZZO,
          CAP: formData.value.CAP,
          CITTA: formData.value.CITTA,
          PROVINCIA: formData.value.PROVINCIA,
          REGIONE: formData.value.REGIONE
        })
        .eq('ID', formData.value.ID)
        .select()

      if (error) throw error

      if (!data || data.length === 0) {
        throw new Error('Nessuna chiesa è stata aggiornata. Verifica i permessi o che la chiesa esista ancora.')
      }

      snackbar.add({
        severity: 'success',
        detail: 'Chiesa aggiornata con successo'
      })
    } else {
      const newId = `${Date.now()}`

      const { error } = await supabase
        .from('chiese')
        .insert({
          ID: newId,
          NOME: formData.value.NOME,
          INDIRIZZO: formData.value.INDIRIZZO,
          CAP: formData.value.CAP,
          CITTA: formData.value.CITTA,
          PROVINCIA: formData.value.PROVINCIA,
          REGIONE: formData.value.REGIONE
        })

      if (error) throw error

      snackbar.add({
        severity: 'success',
        detail: 'Chiesa creata con successo'
      })
    }

    dialogVisible.value = false
    await loadChurches()
  } catch (error) {
    console.error('Error saving church:', error)
    snackbar.add({
      severity: 'error',
      detail: 'Errore nel salvataggio della chiesa'
    })
  } finally {
    saving.value = false
  }
}

function confirmDelete(church) {
  if (!authStore.isAdmin) {
    snackbar.add({
      severity: 'warn',
      detail: 'Solo gli admin possono eliminare chiese'
    })
    return
  }

  churchToDelete.value = church
  deleteDialogVisible.value = true
}

async function deleteChurch() {
  deleting.value = true

  try {
    const { error } = await supabase
      .from('chiese')
      .delete()
      .eq('ID', churchToDelete.value.ID)

    if (error) throw error

    snackbar.add({
      severity: 'success',
      detail: 'Chiesa eliminata con successo'
    })

    deleteDialogVisible.value = false
    await loadChurches()
  } catch (error) {
    console.error('Error deleting church:', error)
    snackbar.add({
      severity: 'error',
      detail: 'Errore nell\'eliminazione della chiesa'
    })
  } finally {
    deleting.value = false
  }
}

function confirmToggleVerified(church) {
  if (!authStore.isAdmin) {
    snackbar.add({
      severity: 'warn',
      detail: 'Solo gli admin possono verificare chiese'
    })
    return
  }

  churchToVerify.value = church
  verifyDialogVisible.value = true
}

async function toggleVerified() {
  verifying.value = true

  try {
    const newVerifiedStatus = !churchToVerify.value.VERIFIED

    const { error } = await supabase
      .from('chiese')
      .update({ VERIFIED: newVerifiedStatus })
      .eq('ID', churchToVerify.value.ID)

    if (error) throw error

    snackbar.add({
      severity: 'success',
      detail: newVerifiedStatus
        ? 'Chiesa verificata con successo'
        : 'Verifica rimossa con successo'
    })

    verifyDialogVisible.value = false
    await loadChurches()
  } catch (error) {
    console.error('Error toggling verified status:', error)
    snackbar.add({
      severity: 'error',
      detail: 'Errore nell\'aggiornamento dello stato di verifica'
    })
  } finally {
    verifying.value = false
  }
}

function clearStrangeNamesFilter() {
  filters.value.strangeNames = false
  router.replace({ query: {} })
  loadChurches()
}

onMounted(() => {
  if (route.query.filter === 'strange-names') {
    filters.value.strangeNames = true
  }
  loadChurches()
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.toolbar {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.search-input {
  flex: 1;
  min-width: 300px;
}

.action-buttons {
  display: flex;
  gap: 0.25rem;
}

.form-grid {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem 0;
}

.field {
  display: flex;
  flex-direction: column;
}

.field-group {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 1rem;
}

.confirmation-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  text-align: center;
  padding: 1rem;
}

.confirmation-content p {
  margin: 0;
  color: #2c3e50;
}

.warning-text {
  color: #ef4444;
  font-weight: 600;
}

.info-text {
  color: #64748b;
  font-size: 0.875rem;
}

.material-symbols-outlined {
  font-variation-settings:
    'FILL' 1,
    'wght' 400,
    'GRAD' 0,
    'opsz' 24;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .toolbar {
    flex-direction: column;
  }

  .search-input {
    min-width: 100%;
  }

  .field-group {
    grid-template-columns: 1fr;
  }
}
</style>
