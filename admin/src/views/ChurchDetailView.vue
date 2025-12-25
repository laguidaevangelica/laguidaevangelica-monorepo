<template>
  <div class="page-container">
    <div v-if="loading" class="loading-container">
      <v-progress-circular indeterminate />
    </div>

    <div v-else-if="church">
      <div class="page-header">
        <div>
          <v-btn
            icon="mdi-arrow-left"
            variant="text"
            @click="$router.push('/churches')"
            class="back-button"
          />
          <h1 class="page-title">{{ church.NOME }}</h1>
        </div>
        <v-btn
          color="primary"
          prepend-icon="mdi-pencil-outline"
          @click="$router.push(`/churches/${church.ID}/edit`)"
          :disabled="!canManage"
        >
          Modifica
        </v-btn>
      </div>

      <div class="detail-grid">
        <v-card>
          <div class="card-header">
            <h3>Informazioni Chiesa</h3>
          </div>
          <v-card-text>
            <div class="info-grid">
              <div class="info-item">
                <label>Nome</label>
                <div class="info-value">{{ church.NOME }}</div>
              </div>

              <div class="info-item">
                <label>Indirizzo</label>
                <div class="info-value">{{ church.INDIRIZZO || 'N/A' }}</div>
              </div>

              <div class="info-item">
                <label>CAP</label>
                <div class="info-value">{{ church.CAP || 'N/A' }}</div>
              </div>

              <div class="info-item">
                <label>Città</label>
                <div class="info-value">{{ church.CITTA }}</div>
              </div>

              <div class="info-item">
                <label>Provincia</label>
                <div class="info-value">{{ church.PROVINCIA || 'N/A' }}</div>
              </div>

              <div class="info-item">
                <label>Regione</label>
                <div class="info-value">{{ church.REGIONE }}</div>
              </div>
            </div>
          </v-card-text>
        </v-card>

        <v-card>
          <div class="card-header">
            <h3>Amministratori Chiesa</h3>
            <v-btn
              color="primary"
              prepend-icon="mdi-plus"
              size="small"
              @click="openAddAdminDialog"
              :disabled="!canManage"
            >
              Aggiungi
            </v-btn>
          </div>
          <v-card-text>
            <div v-if="loadingAdmins" class="loading-container">
              <v-progress-circular indeterminate />
            </div>

            <v-data-table
              v-else
              :items="admins"
              :headers="[
                { title: 'Nome', key: 'full_name' },
                { title: 'Email', key: 'email' },
                { title: 'Ruolo', key: 'PERMISSION' },
                { title: 'Stato', key: 'ACTIVE' },
                { title: 'Azioni', key: 'actions', sortable: false }
              ]"
              hide-default-footer
            >
              <template #no-data>
                <div class="empty-state">
                  <v-icon size="64" color="grey-lighten-1">mdi-account-group-outline</v-icon>
                  <p>Nessun amministratore assegnato</p>
                </div>
              </template>

              <template #[`item.PERMISSION`]="{ item }">
                <v-chip :color="getRoleSeverity(item.PERMISSION)" size="small">
                  {{ formatRole(item.PERMISSION) }}
                </v-chip>
              </template>

              <template #[`item.ACTIVE`]="{ item }">
                <v-chip :color="item.ACTIVE ? 'success' : 'error'" size="small">
                  {{ item.ACTIVE ? 'Attivo' : 'Inattivo' }}
                </v-chip>
              </template>

              <template #[`item.actions`]="{ item }">
                <v-btn
                  icon="mdi-delete-outline"
                  color="error"
                  variant="text"
                  size="small"
                  @click="confirmRemoveAdmin(item)"
                  :disabled="!canManage"
                />
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>

        <v-card>
          <div class="card-header">
            <h3>Metadata Chiesa</h3>
            <v-btn
              color="primary"
              prepend-icon="mdi-plus"
              size="small"
              @click="openAddMetadataDialog"
              :disabled="!canManage"
            >
              Aggiungi
            </v-btn>
          </div>
          <v-card-text>
            <div v-if="loadingMetadata" class="loading-container">
              <v-progress-circular indeterminate />
            </div>

            <v-data-table
              v-else
              :items="metadata"
              :headers="[
                { title: 'Campo', key: 'var_name' },
                { title: 'Valore', key: 'VAR_VALUE' },
                { title: 'Creato', key: 'CREATED_AT' },
                { title: 'Azioni', key: 'actions', sortable: false }
              ]"
              hide-default-footer
            >
              <template #no-data>
                <div class="empty-state">
                  <v-icon size="64" color="grey-lighten-1">mdi-database</v-icon>
                  <p>Nessun metadato disponibile</p>
                </div>
              </template>

              <template #[`item.VAR_VALUE`]="{ item }">
                <span v-if="item.var_type === 'gps'">
                  <v-icon size="small">mdi-map-marker</v-icon>
                  {{ formatGpsValue(item.VAR_VALUE) }}
                </span>
                <span v-else>{{ item.VAR_VALUE }}</span>
              </template>

              <template #[`item.CREATED_AT`]="{ item }">
                {{ formatDate(item.CREATED_AT) }}
              </template>

              <template #[`item.actions`]="{ item }">
                <v-btn
                  icon="mdi-pencil"
                  color="warning"
                  variant="text"
                  size="small"
                  @click="editMetadata(item)"
                  :disabled="!canManage"
                />
                <v-btn
                  icon="mdi-delete-outline"
                  color="error"
                  variant="text"
                  size="small"
                  @click="confirmDeleteMetadata(item)"
                  :disabled="!canManage"
                />
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </div>

      <!-- Dialog Aggiungi Admin -->
      <v-dialog v-model="addAdminDialogVisible" max-width="500">
        <v-card>
          <v-card-title>Aggiungi Amministratore</v-card-title>

          <v-card-text>
            <div class="form-grid">
              <v-select
                v-model="adminFormData.USER_ID"
                :items="availableUsers"
                label="Utente *"
                placeholder="Seleziona utente"
                :error-messages="adminErrors.USER_ID"
              />

              <v-select
                v-model="adminFormData.PERMISSION"
                :items="roleOptions"
                label="Ruolo *"
                placeholder="Seleziona ruolo"
                :error-messages="adminErrors.PERMISSION"
              />

              <v-checkbox
                v-model="adminFormData.ACTIVE"
                label="Attivo"
              />
            </div>
          </v-card-text>

          <v-card-actions>
            <v-spacer />
            <v-btn variant="text" @click="addAdminDialogVisible = false">
              Annulla
            </v-btn>
            <v-btn color="primary" :loading="savingAdmin" @click="addAdmin">
              Aggiungi
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- Dialog Aggiungi/Modifica Metadata -->
      <v-dialog v-model="metadataDialogVisible" max-width="700">
        <v-card>
          <v-card-title class="d-flex justify-space-between align-center">
            <span>{{ isEditingMetadata ? 'Modifica Metadata' : 'Aggiungi Metadata' }}</span>
            <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              @click="metadataDialogVisible = false"
            />
          </v-card-title>

          <v-card-text>
            <div class="form-grid">
              <v-select
                v-model="metadataFormData.VAR_ID"
                :items="availableMetadataTypes"
                item-title="VAR_NAME"
                item-value="ID"
                label="Tipo di Metadata *"
                placeholder="Seleziona il tipo"
                :disabled="isEditingMetadata"
                @update:model-value="onMetadataTypeChange"
              />

              <div v-if="selectedMetadataType">
                <!-- Campo Text -->
                <v-text-field
                  v-if="selectedMetadataType.TYPE === 'text'"
                  v-model="metadataFormData.VAR_VALUE"
                  label="Valore *"
                  placeholder="Inserisci il valore"
                />

                <!-- Campo Number -->
                <v-text-field
                  v-else-if="selectedMetadataType.TYPE === 'number'"
                  v-model="metadataFormData.VAR_VALUE"
                  type="number"
                  label="Valore *"
                  placeholder="Inserisci il valore numerico"
                />

                <!-- Campo Date -->
                <v-text-field
                  v-else-if="selectedMetadataType.TYPE === 'date'"
                  v-model="metadataFormData.VAR_VALUE"
                  type="date"
                  label="Valore *"
                />

                <!-- Campo Boolean -->
                <v-select
                  v-else-if="selectedMetadataType.TYPE === 'boolean'"
                  v-model="metadataFormData.VAR_VALUE"
                  :items="[{label: 'Sì', value: 'true'}, {label: 'No', value: 'false'}]"
                  item-title="label"
                  item-value="value"
                  label="Valore *"
                />

                <!-- Campo GPS con Mappa -->
                <div v-else-if="selectedMetadataType.TYPE === 'gps'" class="gps-field">
                  <v-text-field
                    v-model="gpsDisplayValue"
                    label="Coordinate GPS *"
                    placeholder="Clicca sulla mappa per selezionare"
                    readonly
                  />
                  <div class="map-container" id="metadata-map"></div>
                  <small class="field-hint">
                    Clicca sulla mappa per impostare le coordinate GPS
                  </small>
                </div>

                <!-- Campo Textarea per JSON o campi lunghi -->
                <v-textarea
                  v-else
                  v-model="metadataFormData.VAR_VALUE"
                  label="Valore *"
                  placeholder="Inserisci il valore"
                  rows="3"
                />
              </div>
            </div>
          </v-card-text>

          <v-card-actions>
            <v-spacer />
            <v-btn variant="text" prepend-icon="mdi-close" @click="metadataDialogVisible = false">
              Annulla
            </v-btn>
            <v-btn
              color="primary"
              prepend-icon="mdi-check"
              :loading="savingMetadata"
              @click="saveMetadata"
            >
              {{ isEditingMetadata ? 'Salva' : 'Aggiungi' }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- Dialog Conferma Eliminazione Metadata -->
      <v-dialog v-model="deleteMetadataDialogVisible" max-width="450">
        <v-card>
          <v-card-title class="d-flex justify-space-between align-center">
            <span>Conferma Eliminazione</span>
            <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              @click="deleteMetadataDialogVisible = false"
            />
          </v-card-title>

          <v-card-text>
            <div class="confirmation-content">
              <v-icon size="64" color="warning">mdi-alert</v-icon>
              <p>
                Sei sicuro di voler eliminare questo metadata?
              </p>
            </div>
          </v-card-text>

          <v-card-actions>
            <v-spacer />
            <v-btn variant="text" prepend-icon="mdi-close" @click="deleteMetadataDialogVisible = false">
              Annulla
            </v-btn>
            <v-btn color="error" prepend-icon="mdi-delete" :loading="deletingMetadata" @click="deleteMetadata">
              Elimina
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- Dialog Rimozione Admin -->
      <v-dialog v-model="removeAdminDialogVisible" max-width="450">
        <v-card>
          <v-card-title class="d-flex justify-space-between align-center">
            <span>Conferma Rimozione</span>
            <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              @click="removeAdminDialogVisible = false"
            />
          </v-card-title>

          <v-card-text>
            <div class="confirmation-content">
              <v-icon size="64" color="warning">mdi-alert</v-icon>
              <p>
                Sei sicuro di voler rimuovere <strong>{{ adminToRemove?.full_name }}</strong>
                come amministratore di questa chiesa?
              </p>
            </div>
          </v-card-text>

          <v-card-actions>
            <v-spacer />
            <v-btn variant="text" prepend-icon="mdi-close" @click="removeAdminDialogVisible = false">
              Annulla
            </v-btn>
            <v-btn color="error" prepend-icon="mdi-delete" :loading="removingAdmin" @click="removeAdmin">
              Rimuovi
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>

    <div v-else class="error-state">
      <v-icon size="80" color="error">mdi-alert-circle</v-icon>
      <h2>Chiesa non trovata</h2>
      <v-btn prepend-icon="mdi-arrow-left" @click="$router.push('/churches')">
        Torna alle chiese
      </v-btn>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { supabase } from '@/lib/supabase'
import { ROLES } from '@/stores/auth'
import { useSnackbar } from '@/composables/useSnackbar'

const route = useRoute()
const authStore = useAuthStore()
const snackbar = useSnackbar()

const loading = ref(true)
const loadingAdmins = ref(true)
const loadingMetadata = ref(true)
const savingAdmin = ref(false)
const removingAdmin = ref(false)
const savingMetadata = ref(false)
const deletingMetadata = ref(false)

const church = ref(null)
const admins = ref([])
const metadata = ref([])
const availableUsers = ref([])
const availableMetadataTypes = ref([])

const addAdminDialogVisible = ref(false)
const removeAdminDialogVisible = ref(false)
const metadataDialogVisible = ref(false)
const deleteMetadataDialogVisible = ref(false)
const adminToRemove = ref(null)
const metadataToDelete = ref(null)
const isEditingMetadata = ref(false)

let mapInstance = null
let mapMarker = null

const adminFormData = ref({
  USER_ID: null,
  PERMISSION: ROLES.CHURCH_MANAGER,
  ACTIVE: true
})

const metadataFormData = ref({
  ID: null,
  VAR_ID: null,
  VAR_VALUE: '',
  CHURCH_ID: null
})

const gpsDisplayValue = ref('')

const adminErrors = ref({})

const selectedMetadataType = computed(() => {
  if (!metadataFormData.value.VAR_ID) return null
  return availableMetadataTypes.value.find(t => t.ID === metadataFormData.value.VAR_ID)
})

const roleOptions = [
  { title: 'Gestore Chiesa', value: ROLES.CHURCH_MANAGER },
  { title: 'Gestore Regionale', value: ROLES.REGIONAL_MANAGER },
  { title: 'Gestore Nazionale', value: ROLES.NATIONAL_MANAGER },
  { title: 'Admin', value: ROLES.ADMIN }
]

const canManage = computed(() => {
  if (!church.value) return false
  return authStore.canManageChurch(church.value.ID, church.value.REGIONE)
})

function formatRole(role) {
  const labels = {
    [ROLES.CHURCH_MANAGER]: 'Gestore Chiesa',
    [ROLES.REGIONAL_MANAGER]: 'Gestore Regionale',
    [ROLES.NATIONAL_MANAGER]: 'Gestore Nazionale',
    [ROLES.ADMIN]: 'Admin',
    [ROLES.SUPER_ADMIN]: 'Super Admin'
  }
  return labels[role] || role
}

function getRoleSeverity(role) {
  const severities = {
    [ROLES.CHURCH_MANAGER]: 'info',
    [ROLES.REGIONAL_MANAGER]: 'warning',
    [ROLES.NATIONAL_MANAGER]: 'success',
    [ROLES.ADMIN]: 'error',
    [ROLES.SUPER_ADMIN]: 'error'
  }
  return severities[role] || 'info'
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

async function loadChurch() {
  loading.value = true

  try {
    const { data, error } = await supabase
      .from('chiese')
      .select('*')
      .eq('ID', route.params.id)
      .single()

    if (error) throw error
    church.value = data
  } catch (error) {
    console.error('Error loading church:', error)
    snackbar.add({
      severity: 'error',
      detail: 'Errore nel caricamento della chiesa'
    })
  } finally {
    loading.value = false
  }
}

async function loadAdmins() {
  loadingAdmins.value = true

  try {
    const { data, error } = await supabase
      .from('user_permissions')
      .select(`
        *,
        profiles!user_permissions_user_id_fkey (
          id,
          full_name,
          email,
          avatar_url
        )
      `)
      .eq('CHURCH_ID', route.params.id)

    if (error) throw error

    admins.value = (data || []).map(perm => ({
      ...perm,
      full_name: perm.profiles?.full_name || 'N/A',
      email: perm.profiles?.email || 'N/A'
    }))
  } catch (error) {
    console.error('Error loading admins:', error)
    snackbar.add({
      severity: 'error',
      detail: 'Errore nel caricamento degli amministratori'
    })
  } finally {
    loadingAdmins.value = false
  }
}

async function loadMetadata() {
  loadingMetadata.value = true

  try {
    const { data, error } = await supabase
      .from('church_metadata')
      .select(`
        *,
        variables!church_metadata_VAR_ID_fkey (
          VAR_NAME,
          TYPE
        )
      `)
      .eq('CHURCH_ID', route.params.id)

    if (error) throw error

    metadata.value = (data || []).map(meta => ({
      ...meta,
      var_name: meta.variables?.VAR_NAME || 'N/A',
      var_type: meta.variables?.TYPE || 'text'
    }))
  } catch (error) {
    console.error('Error loading metadata:', error)
  } finally {
    loadingMetadata.value = false
  }
}

async function loadAvailableMetadataTypes() {
  try {
    const { data, error } = await supabase
      .from('variables')
      .select('*')
      .eq('CONTEXT', 'church_metadata')
      .eq('SHOW_IN_GUI', true)
      .order('ORDER')

    if (error) throw error
    availableMetadataTypes.value = data || []
  } catch (error) {
    console.error('Error loading metadata types:', error)
  }
}

async function loadAvailableUsers() {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .eq('is_admin', true)

    if (error) throw error

    availableUsers.value = (data || []).map(user => ({
      title: `${user.full_name || user.email} (${user.email})`,
      value: user.id
    }))
  } catch (error) {
    console.error('Error loading users:', error)
  }
}

function openAddAdminDialog() {
  adminFormData.value = {
    USER_ID: null,
    PERMISSION: ROLES.CHURCH_MANAGER,
    ACTIVE: true
  }
  adminErrors.value = {}
  addAdminDialogVisible.value = true
}

function validateAdminForm() {
  adminErrors.value = {}
  let isValid = true

  if (!adminFormData.value.USER_ID) {
    adminErrors.value.USER_ID = 'Seleziona un utente'
    isValid = false
  }

  if (!adminFormData.value.PERMISSION) {
    adminErrors.value.PERMISSION = 'Seleziona un ruolo'
    isValid = false
  }

  return isValid
}

async function addAdmin() {
  if (!validateAdminForm()) return

  savingAdmin.value = true

  try {
    const { error } = await supabase
      .from('user_permissions')
      .insert({
        USER_ID: adminFormData.value.USER_ID,
        CHURCH_ID: route.params.id,
        PERMISSION: adminFormData.value.PERMISSION,
        ACTIVE: adminFormData.value.ACTIVE
      })

    if (error) throw error

    snackbar.add({
      severity: 'success',
      detail: 'Amministratore aggiunto con successo'
    })

    addAdminDialogVisible.value = false
    await loadAdmins()
  } catch (error) {
    console.error('Error adding admin:', error)
    snackbar.add({
      severity: 'error',
      detail: 'Errore nell\'aggiunta dell\'amministratore'
    })
  } finally {
    savingAdmin.value = false
  }
}

function confirmRemoveAdmin(admin) {
  adminToRemove.value = admin
  removeAdminDialogVisible.value = true
}

async function removeAdmin() {
  if (!adminToRemove.value || !adminToRemove.value.ID) {
    console.error('No admin selected for removal')
    snackbar.add({
      severity: 'error',
      detail: 'Errore: nessun amministratore selezionato'
    })
    return
  }

  removingAdmin.value = true

  try {
    console.log('Removing admin with ID:', adminToRemove.value.ID)

    const { data, error } = await supabase
      .from('user_permissions')
      .delete()
      .eq('ID', adminToRemove.value.ID)
      .select()

    if (error) {
      console.error('Supabase error:', error)
      throw error
    }

    console.log('Delete result:', data)

    snackbar.add({
      severity: 'success',
      detail: 'Amministratore rimosso con successo'
    })

    removeAdminDialogVisible.value = false
    adminToRemove.value = null
    await loadAdmins()
  } catch (error) {
    console.error('Error removing admin:', error)
    snackbar.add({
      severity: 'error',
      detail: error.message || 'Errore nella rimozione dell\'amministratore'
    })
  } finally {
    removingAdmin.value = false
  }
}

function formatGpsValue(value) {
  try {
    const coords = JSON.parse(value)
    return `${coords.latitude}, ${coords.longitude}`
  } catch {
    return value
  }
}

function openAddMetadataDialog() {
  isEditingMetadata.value = false
  metadataFormData.value = {
    ID: null,
    VAR_ID: null,
    VAR_VALUE: '',
    CHURCH_ID: route.params.id
  }
  gpsDisplayValue.value = ''
  metadataDialogVisible.value = true
}

function editMetadata(meta) {
  isEditingMetadata.value = true
  metadataFormData.value = {
    ID: meta.ID,
    VAR_ID: meta.VAR_ID,
    VAR_VALUE: meta.VAR_VALUE,
    CHURCH_ID: route.params.id
  }

  if (meta.var_type === 'gps') {
    try {
      const coords = JSON.parse(meta.VAR_VALUE)
      gpsDisplayValue.value = `${coords.latitude}, ${coords.longitude}`
    } catch {
      gpsDisplayValue.value = ''
    }
  }

  metadataDialogVisible.value = true
}

function onMetadataTypeChange() {
  metadataFormData.value.VAR_VALUE = ''
  gpsDisplayValue.value = ''

  // Se il tipo è GPS, inizializza la mappa dopo un breve ritardo
  if (selectedMetadataType.value?.TYPE === 'gps') {
    setTimeout(() => {
      initMap()
    }, 100)
  }
}

function initMap() {
  // Verifica se Leaflet è disponibile
  if (typeof L === 'undefined') {
    console.error('Leaflet non è caricato')
    return
  }

  const mapElement = document.getElementById('metadata-map')
  if (!mapElement) {
    console.error('Elemento mappa non trovato')
    return
  }

  // Rimuovi mappa esistente se presente
  if (mapInstance) {
    mapInstance.remove()
    mapInstance = null
    mapMarker = null
  }

  // Coordinate di default (Italia centrale)
  let defaultLat = 41.9028
  let defaultLng = 12.4964
  let defaultZoom = 6

  // Se stiamo modificando un valore GPS esistente, usa quelle coordinate
  if (isEditingMetadata.value && metadataFormData.value.VAR_VALUE) {
    try {
      const coords = JSON.parse(metadataFormData.value.VAR_VALUE)
      defaultLat = coords.latitude
      defaultLng = coords.longitude
      defaultZoom = 13
    } catch (e) {
      console.error('Errore parsing GPS:', e)
    }
  }

  // Inizializza la mappa
  mapInstance = L.map('metadata-map').setView([defaultLat, defaultLng], defaultZoom)

  // Aggiungi tile layer
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(mapInstance)

  // Se c'è un valore esistente, aggiungi il marker
  if (isEditingMetadata.value && metadataFormData.value.VAR_VALUE) {
    try {
      const coords = JSON.parse(metadataFormData.value.VAR_VALUE)
      mapMarker = L.marker([coords.latitude, coords.longitude]).addTo(mapInstance)
    } catch (e) {
      console.error('Errore adding marker:', e)
    }
  }

  // Gestisci click sulla mappa
  mapInstance.on('click', (e) => {
    const { lat, lng } = e.latlng

    // Rimuovi marker esistente
    if (mapMarker) {
      mapInstance.removeLayer(mapMarker)
    }

    // Aggiungi nuovo marker
    mapMarker = L.marker([lat, lng]).addTo(mapInstance)

    // Aggiorna i valori
    metadataFormData.value.VAR_VALUE = JSON.stringify({
      latitude: lat,
      longitude: lng
    })
    gpsDisplayValue.value = `${lat.toFixed(6)}, ${lng.toFixed(6)}`
  })
}

async function saveMetadata() {
  if (!metadataFormData.value.VAR_ID || !metadataFormData.value.VAR_VALUE) {
    snackbar.add({
      severity: 'error',
      detail: 'Compila tutti i campi obbligatori'
    })
    return
  }

  savingMetadata.value = true

  try {
    const userId = authStore.user?.id || authStore.user?.email

    if (isEditingMetadata.value) {
      // Aggiorna metadata esistente
      const { error } = await supabase
        .from('church_metadata')
        .update({
          VAR_VALUE: metadataFormData.value.VAR_VALUE,
          UPDATED_AT: new Date().toISOString(),
          UPDATED_BY: userId
        })
        .eq('ID', metadataFormData.value.ID)

      if (error) throw error

      snackbar.add({
        severity: 'success',
        detail: 'Metadata aggiornato con successo'
      })
    } else {
      // Crea nuovo metadata
      const { error } = await supabase
        .from('church_metadata')
        .insert({
          VAR_ID: metadataFormData.value.VAR_ID,
          VAR_VALUE: metadataFormData.value.VAR_VALUE,
          CHURCH_ID: metadataFormData.value.CHURCH_ID,
          CREATED_BY: userId
        })

      if (error) throw error

      snackbar.add({
        severity: 'success',
        detail: 'Metadata aggiunto con successo'
      })
    }

    metadataDialogVisible.value = false
    await loadMetadata()
  } catch (error) {
    console.error('Error saving metadata:', error)
    snackbar.add({
      severity: 'error',
      detail: error.message || 'Errore nel salvataggio del metadata'
    })
  } finally {
    savingMetadata.value = false
  }
}

function confirmDeleteMetadata(meta) {
  metadataToDelete.value = meta
  deleteMetadataDialogVisible.value = true
}

async function deleteMetadata() {
  if (!metadataToDelete.value || !metadataToDelete.value.ID) {
    console.error('No metadata selected for deletion')
    return
  }

  deletingMetadata.value = true

  try {
    const { error } = await supabase
      .from('church_metadata')
      .delete()
      .eq('ID', metadataToDelete.value.ID)

    if (error) throw error

    snackbar.add({
      severity: 'success',
      detail: 'Metadata eliminato con successo'
    })

    deleteMetadataDialogVisible.value = false
    metadataToDelete.value = null
    await loadMetadata()
  } catch (error) {
    console.error('Error deleting metadata:', error)
    snackbar.add({
      severity: 'error',
      detail: error.message || 'Errore nell\'eliminazione del metadata'
    })
  } finally {
    deletingMetadata.value = false
  }
}

onMounted(async () => {
  await Promise.all([
    loadChurch(),
    loadAdmins(),
    loadMetadata(),
    loadAvailableUsers(),
    loadAvailableMetadataTypes()
  ])
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
}

.page-header > div {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.back-button {
  margin-left: -0.5rem;
}

.detail-grid {
  display: grid;
  gap: 1.5rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 1.5rem 0;
}

.card-header h3 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.25rem;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.info-item label {
  font-size: 0.875rem;
  color: #64748b;
  font-weight: 600;
}

.info-value {
  font-size: 1rem;
  color: #2c3e50;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 3rem 1rem;
  color: #94a3b8;
}

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  padding: 4rem 1rem;
  text-align: center;
}

.error-state h2 {
  color: #2c3e50;
}

.form-grid {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem 0;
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

.field-hint {
  color: #64748b;
  font-size: 0.875rem;
}

.gps-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.map-container {
  width: 100%;
  height: 400px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}
</style>
