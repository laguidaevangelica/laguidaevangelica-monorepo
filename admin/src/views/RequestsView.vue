<template>
  <div class="page-container">
    <h1 class="page-title">Richieste Admin</h1>

    <v-card>
      <v-card-text>
        <div class="toolbar">
          <v-text-field
            v-model="filters.search"
            placeholder="Cerca per utente o chiesa..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            clearable
            @input="handleSearch"
            class="search-input"
          />

          <v-select
            v-model="filters.role"
            :items="roleFilterOptions"
            item-title="label"
            item-value="value"
            placeholder="Filtra per ruolo"
            variant="outlined"
            density="compact"
            clearable
            @update:model-value="loadRequests"
          />
        </div>

        <v-data-table
          :items="requests"
          :headers="[
            { title: 'Utente', key: 'user_name', sortable: true },
            { title: 'Chiesa', key: 'church_name', sortable: true },
            { title: 'Ruolo Richiesto', key: 'RUOLO', sortable: true },
            { title: 'Data Richiesta', key: 'CREATED_AT', sortable: true },
            { title: 'Azioni', key: 'actions', sortable: false }
          ]"
          :loading="loading"
          :items-per-page="15"
          :items-per-page-options="[15, 30, 50]"
        >
          <template #no-data>
            <div class="empty-state">
              <v-icon size="64" color="#cbd5e1">mdi-inbox-outline</v-icon>
              <p>Nessuna richiesta trovata</p>
            </div>
          </template>

          <template #[`item.user_name`]="{ item }">
            <div class="user-cell">
              <v-avatar color="primary" size="40">
                <v-img v-if="item.user_avatar" :src="item.user_avatar" />
                <span v-else>{{ getAvatarLabel(item.user_name, item.user_email) }}</span>
              </v-avatar>
              <div>
                <div class="user-name">{{ item.user_name || 'N/A' }}</div>
                <div class="user-email">{{ item.user_email }}</div>
              </div>
            </div>
          </template>

          <template #[`item.RUOLO`]="{ item }">
            <v-chip :color="getRoleSeverity(item.RUOLO)" size="small">
              {{ formatRole(item.RUOLO) }}
            </v-chip>
          </template>

          <template #[`item.CREATED_AT`]="{ item }">
            {{ formatDate(item.CREATED_AT) }}
          </template>

          <template #[`item.actions`]="{ item }">
            <div class="action-buttons">
              <v-tooltip location="top">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-eye"
                    color="info"
                    variant="text"
                    size="small"
                    @click="viewRequest(item)"
                  />
                </template>
                <span>Dettagli</span>
              </v-tooltip>

              <v-tooltip location="top">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-check"
                    color="success"
                    variant="text"
                    size="small"
                    @click="approveRequest(item)"
                  />
                </template>
                <span>Approva</span>
              </v-tooltip>

              <v-tooltip location="top">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-close"
                    color="error"
                    variant="text"
                    size="small"
                    @click="rejectRequest(item)"
                  />
                </template>
                <span>Rifiuta</span>
              </v-tooltip>
            </div>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <!-- Dialog Dettagli Richiesta -->
    <v-dialog
      v-model="detailsDialogVisible"
      max-width="600"
    >
      <v-card>
        <v-card-title>Dettagli Richiesta</v-card-title>

        <v-card-text>
          <div v-if="selectedRequest" class="request-details">
            <div class="detail-section">
              <h3>Informazioni Utente</h3>
              <div class="detail-grid">
                <div class="detail-item">
                  <label>Nome</label>
                  <div>{{ selectedRequest.user_name || 'N/A' }}</div>
                </div>
                <div class="detail-item">
                  <label>Email</label>
                  <div>{{ selectedRequest.user_email }}</div>
                </div>
                <div class="detail-item">
                  <label>Città</label>
                  <div>{{ selectedRequest.user_city || 'N/A' }}</div>
                </div>
              </div>
            </div>

            <v-divider class="my-4" />

            <div class="detail-section">
              <h3>Informazioni Chiesa</h3>
              <div class="detail-grid">
                <div class="detail-item">
                  <label>Chiesa</label>
                  <div>{{ selectedRequest.church_name }}</div>
                </div>
                <div class="detail-item">
                  <label>Città</label>
                  <div>{{ selectedRequest.church_city }}</div>
                </div>
                <div class="detail-item">
                  <label>Regione</label>
                  <div>{{ selectedRequest.church_region }}</div>
                </div>
              </div>
            </div>

            <v-divider class="my-4" />

            <div class="detail-section">
              <h3>Dettagli Richiesta</h3>
              <div class="detail-grid">
                <div class="detail-item">
                  <label>Ruolo Richiesto</label>
                  <v-chip :color="getRoleSeverity(selectedRequest.RUOLO)" size="small">
                    {{ formatRole(selectedRequest.RUOLO) }}
                  </v-chip>
                </div>
                <div class="detail-item">
                  <label>Data Richiesta</label>
                  <div>{{ formatDate(selectedRequest.CREATED_AT) }}</div>
                </div>
              </div>
            </div>
          </div>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            variant="text"
            @click="detailsDialogVisible = false"
          >
            Chiudi
          </v-btn>
          <v-btn
            color="error"
            variant="outlined"
            @click="rejectRequest(selectedRequest)"
          >
            Rifiuta
          </v-btn>
          <v-btn
            color="success"
            @click="approveRequest(selectedRequest)"
          >
            Approva
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog Conferma Approvazione -->
    <v-dialog
      v-model="approveDialogVisible"
      max-width="500"
    >
      <v-card>
        <v-card-title>Conferma Approvazione</v-card-title>

        <v-card-text>
          <div v-if="requestToProcess" class="confirmation-content">
            <v-icon color="success" size="64">mdi-check-circle</v-icon>
            <p>
              Vuoi approvare la richiesta di <strong>{{ requestToProcess.user_name || requestToProcess.user_email }}</strong>
              come <strong>{{ formatRole(requestToProcess.RUOLO) }}</strong> per la chiesa
              <strong>{{ requestToProcess.church_name }}</strong>?
            </p>

            <div class="form-field">
              <label>
                <v-checkbox v-model="setAsActive" hide-details />
                Rendi immediatamente attivo
              </label>
            </div>
          </div>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            variant="text"
            @click="approveDialogVisible = false"
          >
            Annulla
          </v-btn>
          <v-btn
            color="success"
            :loading="processing"
            @click="confirmApprove"
          >
            Approva
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog Conferma Rifiuto -->
    <v-dialog
      v-model="rejectDialogVisible"
      max-width="450"
    >
      <v-card>
        <v-card-title>Conferma Rifiuto</v-card-title>

        <v-card-text>
          <div v-if="requestToProcess" class="confirmation-content">
            <v-icon color="error" size="64">mdi-close-circle</v-icon>
            <p>
              Sei sicuro di voler rifiutare la richiesta di
              <strong>{{ requestToProcess.user_name || requestToProcess.user_email }}</strong>?
            </p>
            <p class="warning-text">
              L'utente non riceverà notifiche automatiche.
            </p>
          </div>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            variant="text"
            @click="rejectDialogVisible = false"
          >
            Annulla
          </v-btn>
          <v-btn
            color="error"
            :loading="processing"
            @click="confirmReject"
          >
            Rifiuta Richiesta
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '@/lib/supabase'
import { ROLES } from '@/stores/auth'
import { useSnackbar } from '@/composables/useSnackbar'

const snackbar = useSnackbar()

const loading = ref(false)
const processing = ref(false)

const requests = ref([])
const selectedRequest = ref(null)
const requestToProcess = ref(null)

const filters = ref({
  search: '',
  role: null
})

const detailsDialogVisible = ref(false)
const approveDialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const setAsActive = ref(true)

const roleFilterOptions = [
  { label: 'Tutti', value: null },
  { label: 'Editor', value: ROLES.EDITOR },
  { label: 'Regionale', value: ROLES.REGIONALE },
  { label: 'Nazionale', value: ROLES.NAZIONALE },
  { label: 'Admin', value: ROLES.ADMIN }
]

function formatRole(role) {
  const labels = {
    [ROLES.EDITOR]: 'Editor',
    [ROLES.REGIONALE]: 'Regionale',
    [ROLES.NAZIONALE]: 'Nazionale',
    [ROLES.ADMIN]: 'Admin',
    'Pastore': 'Pastore',  // Valore legacy dall'app
    'Collaboratore': 'Collaboratore',  // Valore legacy dall'app
    'Editore': 'Editor'  // Valore legacy dall'app
  }
  return labels[role] || role
}

function getRoleSeverity(role) {
  const severities = {
    [ROLES.EDITOR]: 'info',
    [ROLES.REGIONALE]: 'warning',
    [ROLES.NAZIONALE]: 'success',
    [ROLES.ADMIN]: 'error'
  }
  return severities[role] || 'info'
}

function getAvatarLabel(name, email) {
  if (name) {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }
  return email?.[0]?.toUpperCase() || 'U'
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

async function loadRequests() {
  loading.value = true

  try {
    // Prima ottieni tutte le richieste
    let query = supabase
      .from('church_admin_requests')
      .select(`
        *,
        profiles!church_admin_requests_USER_ID_fkey (
          id,
          full_name,
          email,
          city,
          avatar_url
        ),
        chiese!church_admin_requests_CHURCH_ID_fkey (
          ID,
          NOME,
          CITTA,
          REGIONE
        )
      `)
      .order('CREATED_AT', { ascending: false })

    const { data, error } = await query

    if (error) throw error

    // Filtra le richieste che non hanno già un permesso attivo
    const requestsWithData = (data || []).map(req => ({
      ...req,
      user_name: req.profiles?.full_name,
      user_email: req.profiles?.email,
      user_city: req.profiles?.city,
      user_avatar: req.profiles?.avatar_url,
      church_name: req.chiese?.NOME || 'N/A',
      church_city: req.chiese?.CITTA,
      church_region: req.chiese?.REGIONE
    }))

    // Verifica per ogni richiesta se esiste già un permesso attivo
    const filteredRequests = []
    for (const req of requestsWithData) {
      const { data: existingPermission } = await supabase
        .from('user_permissions')
        .select('ID')
        .eq('USER_ID', req.USER_ID)
        .eq('CHURCH_ID', req.CHURCH_ID)
        .eq('ACTIVE', true)
        .maybeSingle()

      // Aggiungi solo se non esiste già un permesso attivo
      if (!existingPermission) {
        filteredRequests.push(req)
      }
    }

    requests.value = filteredRequests

    // Applica filtri
    if (filters.value.role) {
      requests.value = requests.value.filter(r => r.RUOLO === filters.value.role)
    }

    if (filters.value.search) {
      const search = filters.value.search.toLowerCase()
      requests.value = requests.value.filter(r =>
        r.user_name?.toLowerCase().includes(search) ||
        r.user_email?.toLowerCase().includes(search) ||
        r.church_name?.toLowerCase().includes(search)
      )
    }
  } catch (error) {
    console.error('Error loading requests:', error)
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: 'Errore nel caricamento delle richieste',
      life: 3000
    })
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  clearTimeout(window.requestSearchTimeout)
  window.requestSearchTimeout = setTimeout(() => {
    loadRequests()
  }, 500)
}

function viewRequest(request) {
  selectedRequest.value = request
  detailsDialogVisible.value = true
}

function approveRequest(request) {
  requestToProcess.value = request
  setAsActive.value = true
  approveDialogVisible.value = true
  detailsDialogVisible.value = false
}

function rejectRequest(request) {
  requestToProcess.value = request
  rejectDialogVisible.value = true
  detailsDialogVisible.value = false
}

async function confirmApprove() {
  processing.value = true

  try {
    // Crea il permesso per l'utente - usa sempre EDITOR indipendentemente dal ruolo richiesto
    const { error: permissionError } = await supabase
      .from('user_permissions')
      .insert({
        USER_ID: requestToProcess.value.USER_ID,
        CHURCH_ID: requestToProcess.value.CHURCH_ID,
        PERMISSION: ROLES.EDITOR,  // Sempre EDITOR per le richieste da app
        ACTIVE: setAsActive.value
      })

    if (permissionError) throw permissionError

    // Marca l'utente come admin nel profilo
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ is_admin: true })
      .eq('id', requestToProcess.value.USER_ID)

    if (profileError) throw profileError

    // Elimina la richiesta
    const { error: deleteError } = await supabase
      .from('church_admin_requests')
      .delete()
      .eq('ID', requestToProcess.value.ID)

    if (deleteError) throw deleteError

    snackbar.add({
      severity: 'success',
      summary: 'Successo',
      detail: 'Richiesta approvata con successo',
      life: 3000
    })

    approveDialogVisible.value = false
    await loadRequests()
  } catch (error) {
    console.error('Error approving request:', error)
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: 'Errore nell\'approvazione della richiesta',
      life: 3000
    })
  } finally {
    processing.value = false
  }
}

async function confirmReject() {
  processing.value = true

  try {
    const { error } = await supabase
      .from('church_admin_requests')
      .delete()
      .eq('ID', requestToProcess.value.ID)

    if (error) throw error

    snackbar.add({
      severity: 'success',
      summary: 'Successo',
      detail: 'Richiesta rifiutata',
      life: 3000
    })

    rejectDialogVisible.value = false
    await loadRequests()
  } catch (error) {
    console.error('Error rejecting request:', error)
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: 'Errore nel rifiuto della richiesta',
      life: 3000
    })
  } finally {
    processing.value = false
  }
}

onMounted(() => {
  loadRequests()
})
</script>

<style scoped>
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

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 3rem 1rem;
  color: #94a3b8;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.user-name {
  font-weight: 600;
  color: #2c3e50;
}

.user-email {
  font-size: 0.875rem;
  color: #64748b;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.request-details {
  padding: 1rem 0;
}

.detail-section {
  margin-bottom: 1rem;
}

.detail-section h3 {
  margin: 0 0 1rem;
  color: #2c3e50;
  font-size: 1.1rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.detail-item label {
  font-size: 0.875rem;
  color: #64748b;
  font-weight: 600;
}

.detail-item > div {
  color: #2c3e50;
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
  line-height: 1.6;
}

.warning-text {
  color: #f59e0b;
  font-weight: 600;
}

.form-field {
  margin-top: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
}

.form-field label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  font-weight: 500;
}

@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
  }

  .search-input {
    min-width: 100%;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
