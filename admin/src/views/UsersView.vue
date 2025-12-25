<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Gestione Utenti Admin</h1>
      <v-btn
        v-if="authStore.canCreateAdmins()"
        color="primary"
        prepend-icon="mdi-user-plus"
        @click="openInviteDialog"
      >
        Invita Utente
      </v-btn>
    </div>

    <v-card>
      <v-card-text>
        <div class="toolbar">
          <v-text-field
            v-model="filters.search"
            placeholder="Cerca per nome o email..."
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
            @update:model-value="loadUsers"
          />
        </div>

        <v-data-table
          :items="users"
          :headers="[
            { title: 'Avatar', key: 'avatar', sortable: false },
            { title: 'Nome', key: 'full_name', sortable: true },
            { title: 'Email', key: 'email', sortable: true },
            { title: 'Ruolo', key: 'role', sortable: true },
            { title: 'Chiese Gestite', key: 'managed_count', sortable: true },
            { title: 'Registrato', key: 'created_at', sortable: true },
            { title: 'Stato', key: 'is_admin', sortable: false },
            { title: 'Azioni', key: 'actions', sortable: false }
          ]"
          :loading="loading"
          :items-per-page="15"
          :items-per-page-options="[15, 30, 50]"
        >
          <template #[`item.avatar`]="{ item }">
            <v-avatar
              :image="item.avatar_url"
              color="primary"
              size="40"
            >
              <span v-if="!item.avatar_url">{{ getAvatarLabel(item) }}</span>
            </v-avatar>
          </template>

          <template #[`item.role`]="{ item }">
            <v-chip
              :color="getRoleSeverity(item.role)"
              size="small"
            >
              {{ formatRole(item.role) }}
            </v-chip>
          </template>

          <template #[`item.managed_count`]="{ item }">
            <v-badge
              :content="item.managed_count || 0"
              color="primary"
              inline
            />
          </template>

          <template #[`item.created_at`]="{ item }">
            {{ formatDate(item.created_at) }}
          </template>

          <template #[`item.is_admin`]="{ item }">
            <v-chip
              :color="item.is_admin ? 'success' : 'error'"
              size="small"
            >
              {{ item.is_admin ? 'Attivo' : 'Inattivo' }}
            </v-chip>
          </template>

          <template #[`item.actions`]="{ item }">
            <div class="action-buttons">
              <v-btn
                prepend-icon="mdi-pencil"
                color="warning"
                variant="text"
                size="small"
                @click="editUser(item)"
                :disabled="!canEditUser(item)"
              >
                Modifica
              </v-btn>

              <v-btn
                prepend-icon="mdi-delete"
                color="error"
                variant="text"
                size="small"
                @click="confirmDelete(item)"
                :disabled="!canDeleteUser(item)"
              >
                Elimina
              </v-btn>
            </div>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <!-- Dialog Invita Utente -->
    <v-dialog
      v-model="inviteDialogVisible"
      max-width="600"
    >
      <v-card>
        <v-card-title>Crea Nuovo Utente Admin</v-card-title>

        <v-card-text>
          <div class="form-grid">
            <v-alert color="info" variant="tonal">
              Seleziona un utente che ha già effettuato l'accesso con Google OAuth per assegnargli i permessi amministrativi.
            </v-alert>

            <div class="field">
              <v-select
                id="user_select"
                v-model="inviteFormData.user_id"
                :items="availableNonAdminUsers"
                item-title="label"
                item-value="value"
                label="Utente *"
                placeholder="Seleziona un utente"
                :error-messages="inviteErrors.user_id"
              >
                <template #selection="{ item }">
                  <div class="user-dropdown-value">
                    <span class="user-name">{{ getUserDisplayName(item.value) }}</span>
                    <span class="user-email">{{ getUserEmail(item.value) }}</span>
                  </div>
                </template>
                <template #item="{ props, item }">
                  <v-list-item v-bind="props">
                    <div class="user-dropdown-option">
                      <span class="user-name">{{ item.raw.name || item.raw.email }}</span>
                      <span class="user-email">{{ item.raw.email }}</span>
                    </div>
                  </v-list-item>
                </template>
              </v-select>
              <small class="field-hint">
                Solo gli utenti che hanno già effettuato l'accesso sono disponibili
              </small>
            </div>

            <div class="field">
              <v-select
                id="role"
                v-model="inviteFormData.role"
                :items="availableRoles"
                item-title="label"
                item-value="value"
                label="Ruolo *"
                placeholder="Seleziona ruolo"
                :error-messages="inviteErrors.role"
              />
            </div>

            <div class="field" v-if="inviteFormData.role === ROLES.REGIONALE">
              <v-select
                v-model="inviteFormData.managed_regions"
                :items="ITALIAN_REGIONS"
                label="Regioni Assegnate *"
                placeholder="Seleziona regioni"
                multiple
                chips
                :error-messages="inviteErrors.managed_regions"
              />
              <small class="field-hint">
                Seleziona una o più regioni da gestire
              </small>
            </div>

            <div class="field" v-if="inviteFormData.role === ROLES.EDITOR">
              <v-autocomplete
                v-model="selectedChurchToAdd"
                v-model:search="churchSearchQuery"
                :items="allChurches"
                item-title="NOME"
                item-value="ID"
                label="Aggiungi Chiesa"
                placeholder="Cerca una chiesa da aggiungere"
                clearable
                @update:model-value="addChurchToList"
                @update:search="handleChurchSearch"
              >
                <template #item="{ props, item }">
                  <v-list-item v-bind="props">
                    <div class="church-option">
                      <span class="church-name">{{ item.raw.NOME }}</span>
                      <span class="church-location">{{ item.raw.CITTA }} - {{ item.raw.REGIONE }}</span>
                    </div>
                  </v-list-item>
                </template>
              </v-autocomplete>

              <!-- Lista chiese selezionate -->
              <div v-if="inviteFormData.managed_churches.length > 0" class="churches-list">
                <div class="churches-list-header">
                  <span>Chiese assegnate ({{ inviteFormData.managed_churches.length }})</span>
                </div>
                <v-list density="compact">
                  <v-list-item
                    v-for="churchId in inviteFormData.managed_churches"
                    :key="churchId"
                    class="church-list-item"
                  >
                    <template #prepend>
                      <v-icon icon="mdi-church" size="small" color="primary" />
                    </template>
                    <v-list-item-title>{{ getChurchName(churchId) }}</v-list-item-title>
                    <v-list-item-subtitle>{{ getChurchLocation(churchId) }}</v-list-item-subtitle>
                    <template #append>
                      <v-btn
                        icon="mdi-delete"
                        size="small"
                        variant="text"
                        color="error"
                        @click="removeChurchFromInviteList(churchId)"
                      />
                    </template>
                  </v-list-item>
                </v-list>
              </div>

              <small class="field-hint">
                Opzionale: cerca e aggiungi le chiese da gestire
              </small>
            </div>
          </div>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            variant="text"
            prepend-icon="mdi-close"
            @click="inviteDialogVisible = false"
          >
            Annulla
          </v-btn>
          <v-btn
            color="primary"
            prepend-icon="mdi-user-plus"
            @click="inviteUser"
            :loading="inviting"
          >
            Crea Utente
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog Modifica Utente -->
    <v-dialog
      v-model="editDialogVisible"
      max-width="600"
    >
      <v-card>
        <v-card-title>Modifica Utente</v-card-title>

        <v-card-text>
          <div class="form-grid">
            <div class="user-info-header">
              <v-avatar
                :image="editFormData.avatar_url"
                color="primary"
                size="64"
              >
                <span v-if="!editFormData.avatar_url">{{ getAvatarLabel(editFormData) }}</span>
              </v-avatar>
              <div>
                <h3>{{ editFormData.full_name }}</h3>
                <p>{{ editFormData.email }}</p>
              </div>
            </div>

            <v-divider />

            <div class="field">
              <v-text-field
                id="edit_full_name"
                v-model="editFormData.full_name"
                label="Nome Completo"
              />
            </div>

            <div class="field">
              <v-select
                id="edit_role"
                v-model="editFormData.role"
                :items="availableRoles"
                item-title="label"
                item-value="value"
                label="Ruolo"
                :disabled="!canChangeRole(editFormData)"
              />
            </div>

            <div class="field">
              <div class="checkbox-field">
                <v-checkbox
                  id="is_admin"
                  v-model="editFormData.is_admin"
                  label="Amministratore Attivo"
                  :disabled="!canToggleAdminStatus(editFormData)"
                />
              </div>
            </div>

            <div class="field" v-if="editFormData.role === ROLES.REGIONALE">
              <v-select
                v-model="editFormData.managed_regions"
                :items="ITALIAN_REGIONS"
                label="Regioni Assegnate"
                placeholder="Seleziona regioni"
                multiple
                chips
              />
              <small class="field-hint">
                Seleziona una o più regioni da gestire
              </small>
            </div>

            <div class="field" v-if="editFormData.role === ROLES.EDITOR">
              <v-autocomplete
                v-model="selectedChurchToAddEdit"
                v-model:search="churchSearchQueryEdit"
                :items="allChurches"
                item-title="NOME"
                item-value="ID"
                label="Aggiungi Chiesa"
                placeholder="Cerca una chiesa da aggiungere"
                clearable
                @update:model-value="addChurchToEditList"
                @update:search="handleChurchSearchEdit"
              >
                <template #item="{ props, item }">
                  <v-list-item v-bind="props">
                    <div class="church-option">
                      <span class="church-name">{{ item.raw.NOME }}</span>
                      <span class="church-location">{{ item.raw.CITTA }} - {{ item.raw.REGIONE }}</span>
                    </div>
                  </v-list-item>
                </template>
              </v-autocomplete>

              <!-- Lista chiese selezionate -->
              <div v-if="editFormData.managed_churches.length > 0" class="churches-list">
                <div class="churches-list-header">
                  <span>Chiese assegnate ({{ editFormData.managed_churches.length }})</span>
                </div>
                <v-list density="compact">
                  <v-list-item
                    v-for="churchId in editFormData.managed_churches"
                    :key="churchId"
                    class="church-list-item"
                  >
                    <template #prepend>
                      <v-icon icon="mdi-church" size="small" color="primary" />
                    </template>
                    <v-list-item-title>{{ getChurchName(churchId) }}</v-list-item-title>
                    <v-list-item-subtitle>{{ getChurchLocation(churchId) }}</v-list-item-subtitle>
                    <template #append>
                      <v-btn
                        icon="mdi-delete"
                        size="small"
                        variant="text"
                        color="error"
                        @click="removeChurchFromEditList(churchId)"
                      />
                    </template>
                  </v-list-item>
                </v-list>
              </div>

              <small class="field-hint">
                Cerca e aggiungi le chiese da gestire
              </small>
            </div>
          </div>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            variant="text"
            prepend-icon="mdi-close"
            @click="editDialogVisible = false"
          >
            Annulla
          </v-btn>
          <v-btn
            color="primary"
            prepend-icon="mdi-check"
            @click="saveUser"
            :loading="saving"
          >
            Salva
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
              Sei sicuro di voler revocare i permessi admin per
              <strong>{{ userToDelete?.full_name || userToDelete?.email }}</strong>?
            </p>
            <p class="warning-text">
              L'utente non potrà più accedere al pannello admin.
            </p>
          </div>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            variant="text"
            prepend-icon="mdi-close"
            @click="deleteDialogVisible = false"
          >
            Annulla
          </v-btn>
          <v-btn
            color="error"
            prepend-icon="mdi-trash"
            @click="deleteUser"
            :loading="deleting"
          >
            Revoca Permessi
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore, ROLES } from '@/stores/auth'
import { supabase } from '@/lib/supabase'
import { useSnackbar } from '@/composables/useSnackbar'

const authStore = useAuthStore()
const snackbar = useSnackbar()

const loading = ref(false)
const inviting = ref(false)
const saving = ref(false)
const deleting = ref(false)

const users = ref([])
const allChurches = ref([])
const availableNonAdminUsers = ref([])
const churchSearchQuery = ref('')
const churchSearchQueryEdit = ref('')
const selectedChurchToAdd = ref(null)
const selectedChurchToAddEdit = ref(null)

// Lista delle regioni italiane (estratta dal database)
const ITALIAN_REGIONS = [
  'Abruzzo',
  'Basilicata',
  'Calabria',
  'Campania',
  'Emilia Romagna',
  'Friuli Venezia Giulia',
  'Lazio',
  'Liguria',
  'Lombardia',
  'Marche',
  'Molise',
  'Piemonte',
  'Puglia',
  'Sardegna',
  'Sicilia',
  'Toscana',
  'Trentino Alto Adige',
  'Trentino Alto Adige/Südtirol',
  'Umbria',
  "Valle d'Aosta",
  'Veneto'
].sort()

const filters = ref({
  search: '',
  role: null
})

const inviteDialogVisible = ref(false)
const editDialogVisible = ref(false)
const deleteDialogVisible = ref(false)
const userToDelete = ref(null)

const inviteFormData = ref({
  user_id: null,
  role: ROLES.EDITOR,
  managed_regions: [],
  managed_churches: []
})

const editFormData = ref({
  id: null,
  email: '',
  full_name: '',
  avatar_url: '',
  role: null,
  is_admin: true,
  managed_churches: [],
  managed_regions: []
})

const inviteErrors = ref({})

const roleFilterOptions = [
  { label: 'Tutti', value: null },
  { label: 'Editor', value: ROLES.EDITOR },
  { label: 'Regionale', value: ROLES.REGIONALE },
  { label: 'Nazionale', value: ROLES.NAZIONALE },
  { label: 'Admin', value: ROLES.ADMIN },
  { label: 'Super Admin', value: ROLES.SADMIN }
]

const availableRoles = computed(() => {
  const roles = [
    { label: 'Editor', value: ROLES.EDITOR },
    { label: 'Regionale', value: ROLES.REGIONALE },
    { label: 'Nazionale', value: ROLES.NAZIONALE }
  ]

  if (authStore.isAdmin) {
    roles.push({ label: 'Admin', value: ROLES.ADMIN })
  }

  if (authStore.isSuper) {
    roles.push({ label: 'Super Admin', value: ROLES.SADMIN })
  }

  return roles
})

function formatRole(role) {
  const labels = {
    [ROLES.EDITOR]: 'Editor',
    [ROLES.REGIONALE]: 'Regionale',
    [ROLES.NAZIONALE]: 'Nazionale',
    [ROLES.ADMIN]: 'Admin',
    [ROLES.SADMIN]: 'Super Admin'
  }
  return labels[role] || 'N/A'
}

function getRoleSeverity(role) {
  const severities = {
    [ROLES.EDITOR]: 'info',
    [ROLES.REGIONALE]: 'warning',
    [ROLES.NAZIONALE]: 'success',
    [ROLES.ADMIN]: 'error',
    [ROLES.SADMIN]: 'error'
  }
  return severities[role] || 'info'
}

function getAvatarLabel(user) {
  if (!user.full_name) return user.email?.[0]?.toUpperCase() || 'U'
  return user.full_name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

function canEditUser(user) {
  if (authStore.isSuper) return true
  if (user.email === 'scarioti@gmail.com') return false
  if (authStore.isAdmin && user.role !== ROLES.ADMIN) return true
  return false
}

function canDeleteUser(user) {
  return canEditUser(user)
}

function canChangeRole(user) {
  if (authStore.isSuper) return true
  if (user.role === ROLES.SADMIN) return false
  return authStore.isAdmin
}

function canToggleAdminStatus(user) {
  return canEditUser(user)
}

async function loadUsers() {
  loading.value = true

  try {
    let query = supabase
      .from('profiles')
      .select(`
        *,
        user_permissions!user_permissions_user_id_fkey (
          ID,
          PERMISSION,
          CHURCH_ID,
          REGION,
          ACTIVE
        )
      `)
      .eq('is_admin', true)
      .order('created_at', { ascending: false })

    const { data, error } = await query

    if (error) throw error

    users.value = (data || []).map(user => {
      const permissions = user.user_permissions || []
      const activePermissions = permissions.filter(p => p.ACTIVE)

      // Determina il ruolo più alto
      let role = ROLES.EDITOR
      if (user.email === 'scarioti@gmail.com') {
        role = ROLES.SADMIN
      } else if (permissions.some(p => p.PERMISSION === ROLES.ADMIN)) {
        role = ROLES.ADMIN
      } else if (permissions.some(p => p.PERMISSION === ROLES.NAZIONALE)) {
        role = ROLES.NAZIONALE
      } else if (permissions.some(p => p.PERMISSION === ROLES.REGIONALE)) {
        role = ROLES.REGIONALE
      }

      return {
        ...user,
        full_name: user.full_name && user.full_name.trim() !== '' ? user.full_name : user.email,
        role,
        managed_count: activePermissions.length,
        permissions: activePermissions
      }
    })

    // Applica filtri
    if (filters.value.role) {
      users.value = users.value.filter(u => u.role === filters.value.role)
    }

    if (filters.value.search) {
      const search = filters.value.search.toLowerCase()
      users.value = users.value.filter(u =>
        u.full_name?.toLowerCase().includes(search) ||
        u.email?.toLowerCase().includes(search)
      )
    }
  } catch (error) {
    console.error('Error loading users:', error)
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: 'Errore nel caricamento degli utenti',
      life: 3000
    })
  } finally {
    loading.value = false
  }
}

async function loadChurches() {
  try {
    const { data, error } = await supabase
      .from('chiese')
      .select('ID, NOME, CITTA, REGIONE, PROVINCIA')
      .order('NOME')
      .limit(50)

    if (error) throw error
    allChurches.value = data || []
  } catch (error) {
    console.error('Error loading churches:', error)
  }
}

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

    // Preserva le chiese già selezionate nell'array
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

async function loadAvailableNonAdminUsers() {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name')
      .eq('is_admin', false)
      .order('full_name')

    if (error) throw error

    availableNonAdminUsers.value = (data || []).map(user => ({
      label: user.full_name && user.full_name.trim() !== ''
        ? `${user.full_name} - ${user.email}`
        : user.email,
      value: user.id,
      name: user.full_name && user.full_name.trim() !== '' ? user.full_name : null,
      email: user.email
    })).sort((a, b) => {
      // Ordina per nome, mettendo gli utenti senza nome alla fine
      if (!a.name && b.name) return 1
      if (a.name && !b.name) return -1
      if (!a.name && !b.name) return a.email.localeCompare(b.email)
      return a.name.localeCompare(b.name)
    })
  } catch (error) {
    console.error('Error loading non-admin users:', error)
  }
}

function handleSearch() {
  clearTimeout(window.userSearchTimeout)
  window.userSearchTimeout = setTimeout(() => {
    loadUsers()
  }, 500)
}

function handleChurchSearch(value) {
  churchSearchQuery.value = value

  // Debounce della ricerca
  clearTimeout(window.churchSearchTimeout)
  window.churchSearchTimeout = setTimeout(() => {
    searchChurches(value)
  }, 300)
}

function handleChurchSearchEdit(value) {
  churchSearchQueryEdit.value = value

  // Debounce della ricerca
  clearTimeout(window.churchSearchEditTimeout)
  window.churchSearchEditTimeout = setTimeout(() => {
    searchChurches(value)
  }, 300)
}

function getUserDisplayName(userId) {
  const user = availableNonAdminUsers.value.find(u => u.value === userId)
  return user?.name || user?.email || ''
}

function getUserEmail(userId) {
  const user = availableNonAdminUsers.value.find(u => u.value === userId)
  return user?.email || ''
}

function getChurchName(churchId) {
  const church = allChurches.value.find(c => c.ID === churchId)
  return church?.NOME || 'Chiesa non trovata'
}

function getChurchLocation(churchId) {
  const church = allChurches.value.find(c => c.ID === churchId)
  return church ? `${church.CITTA} - ${church.REGIONE}` : ''
}

function addChurchToList(churchId) {
  if (churchId && !inviteFormData.value.managed_churches.includes(churchId)) {
    inviteFormData.value.managed_churches.push(churchId)
  }
  selectedChurchToAdd.value = null
}

function removeChurchFromInviteList(churchId) {
  const index = inviteFormData.value.managed_churches.indexOf(churchId)
  if (index > -1) {
    inviteFormData.value.managed_churches.splice(index, 1)
  }
}

function addChurchToEditList(churchId) {
  if (churchId && !editFormData.value.managed_churches.includes(churchId)) {
    editFormData.value.managed_churches.push(churchId)
  }
  selectedChurchToAddEdit.value = null
}

function removeChurchFromEditList(churchId) {
  const index = editFormData.value.managed_churches.indexOf(churchId)
  if (index > -1) {
    editFormData.value.managed_churches.splice(index, 1)
  }
}

async function openInviteDialog() {
  inviteFormData.value = {
    user_id: null,
    role: ROLES.EDITOR,
    managed_regions: [],
    managed_churches: []
  }
  inviteErrors.value = {}
  churchSearchQuery.value = ''
  await loadAvailableNonAdminUsers()
  inviteDialogVisible.value = true
}

function validateInviteForm() {
  inviteErrors.value = {}
  let isValid = true

  if (!inviteFormData.value.user_id) {
    inviteErrors.value.user_id = 'Seleziona un utente'
    isValid = false
  }

  if (!inviteFormData.value.role) {
    inviteErrors.value.role = 'Ruolo obbligatorio'
    isValid = false
  }

  // Validazione regioni per ruolo REGIONALE
  if (inviteFormData.value.role === ROLES.REGIONALE) {
    if (!inviteFormData.value.managed_regions || inviteFormData.value.managed_regions.length === 0) {
      inviteErrors.value.managed_regions = 'Seleziona almeno una regione'
      isValid = false
    }
  }

  return isValid
}

async function inviteUser() {
  if (!validateInviteForm()) return

  inviting.value = true

  try {
    const selectedUserId = inviteFormData.value.user_id

    // Aggiorna il profilo per renderlo admin
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        is_admin: true
      })
      .eq('id', selectedUserId)

    if (profileError) throw profileError

    // Crea i permessi in base al ruolo
    const newPermissions = []

    if (inviteFormData.value.role === ROLES.REGIONALE) {
      // Per ogni regione selezionata, crea un permesso
      inviteFormData.value.managed_regions.forEach(region => {
        newPermissions.push({
          USER_ID: selectedUserId,
          PERMISSION: ROLES.REGIONALE,
          REGION: region, // Il nome della regione va in REGION
          CHURCH_ID: null,
          ACTIVE: true
        })
      })
    } else if (inviteFormData.value.role === ROLES.EDITOR) {
      // Se ha chiese selezionate, crea un permesso per ognuna
      if (inviteFormData.value.managed_churches.length > 0) {
        inviteFormData.value.managed_churches.forEach(churchId => {
          // Trova la chiesa per recuperare la sua REGIONE
          const church = allChurches.value.find(c => c.ID === churchId)

          newPermissions.push({
            USER_ID: selectedUserId,
            PERMISSION: ROLES.EDITOR,
            CHURCH_ID: churchId,
            REGION: church?.REGIONE || null,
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
    } else {
      // Per gli altri ruoli (NAZIONALE, ADMIN, SADMIN), crea un permesso globale
      newPermissions.push({
        USER_ID: selectedUserId,
        PERMISSION: inviteFormData.value.role,
        CHURCH_ID: null,
        ACTIVE: true
      })
    }

    // Inserisci i permessi
    if (newPermissions.length > 0) {
      const { error: permissionsError } = await supabase
        .from('user_permissions')
        .insert(newPermissions)

      if (permissionsError) throw permissionsError
    }

    snackbar.add({
      severity: 'success',
      summary: 'Successo',
      detail: 'Permessi admin assegnati con successo all\'utente.',
      life: 3000
    })

    inviteDialogVisible.value = false
    await loadUsers()
  } catch (error) {
    console.error('Error creating user:', error)
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: error.message || 'Errore nella creazione dell\'utente',
      life: 3000
    })
  } finally {
    inviting.value = false
  }
}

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

  // Carica le chiese già assegnate se non sono nell'array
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

async function saveUser() {
  saving.value = true

  try {
    // Aggiorna profilo
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        full_name: editFormData.value.full_name,
        is_admin: editFormData.value.is_admin
      })
      .eq('id', editFormData.value.id)

    if (profileError) throw profileError

    // Elimina tutti i permessi esistenti per questo utente
    const { error: deleteError } = await supabase
      .from('user_permissions')
      .delete()
      .eq('USER_ID', editFormData.value.id)

    if (deleteError) throw deleteError

    // Crea nuovi permessi in base al ruolo
    const newPermissions = []

    // REGIONALE: crea un permesso per ogni regione selezionata
    if (editFormData.value.role === ROLES.REGIONALE) {
      if (editFormData.value.managed_regions.length > 0) {
        editFormData.value.managed_regions.forEach(region => {
          newPermissions.push({
            USER_ID: editFormData.value.id,
            PERMISSION: ROLES.REGIONALE,
            REGION: region, // Il nome della regione va in REGION
            CHURCH_ID: null,
            ACTIVE: true
          })
        })
      } else {
        // Se non ha regioni selezionate, crea un permesso generico
        newPermissions.push({
          USER_ID: editFormData.value.id,
          PERMISSION: ROLES.REGIONALE,
          REGION: null,
          CHURCH_ID: null,
          ACTIVE: true
        })
      }
    }
    // EDITOR: crea un permesso per ogni chiesa selezionata
    else if (editFormData.value.role === ROLES.EDITOR) {
      if (editFormData.value.managed_churches.length > 0) {
        editFormData.value.managed_churches.forEach(churchId => {
          // Trova la chiesa per recuperare la sua REGIONE
          const church = allChurches.value.find(c => c.ID === churchId)

          newPermissions.push({
            USER_ID: editFormData.value.id,
            PERMISSION: ROLES.EDITOR,
            CHURCH_ID: churchId,
            REGION: church?.REGIONE || null,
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
    // Altri ruoli (NAZIONALE, ADMIN, SADMIN): un solo permesso globale con CHURCH_ID = NULL
    else if (editFormData.value.role) {
      newPermissions.push({
        USER_ID: editFormData.value.id,
        PERMISSION: editFormData.value.role,
        CHURCH_ID: null,
        ACTIVE: true
      })
    }

    // Inserisci i nuovi permessi
    if (newPermissions.length > 0) {
      const { error: insertError } = await supabase
        .from('user_permissions')
        .insert(newPermissions)

      if (insertError) throw insertError
    }

    snackbar.add({
      severity: 'success',
      summary: 'Successo',
      detail: 'Utente aggiornato con successo',
      life: 3000
    })

    editDialogVisible.value = false
    await loadUsers()
  } catch (error) {
    console.error('Error saving user:', error)
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: error.message || 'Errore nel salvataggio dell\'utente',
      life: 3000
    })
  } finally {
    saving.value = false
  }
}

function confirmDelete(user) {
  if (!canDeleteUser(user)) return

  userToDelete.value = user
  deleteDialogVisible.value = true
}

async function deleteUser() {
  deleting.value = true

  try {
    const { error } = await supabase
      .from('profiles')
      .update({ is_admin: false })
      .eq('id', userToDelete.value.id)

    if (error) throw error

    snackbar.add({
      severity: 'success',
      summary: 'Successo',
      detail: 'Permessi admin revocati con successo',
      life: 3000
    })

    deleteDialogVisible.value = false
    await loadUsers()
  } catch (error) {
    console.error('Error deleting user:', error)
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: 'Errore nella revoca dei permessi',
      life: 3000
    })
  } finally {
    deleting.value = false
  }
}

onMounted(async () => {
  await Promise.all([loadUsers(), loadChurches()])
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
  gap: 0.5rem;
}

.field label {
  font-weight: 600;
  color: #2c3e50;
}

.field-hint {
  color: #64748b;
  font-size: 0.875rem;
}

.checkbox-field {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0;
}

.user-info-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
}

.user-info-header h3 {
  margin: 0;
  color: #2c3e50;
}

.user-info-header p {
  margin: 0.25rem 0 0;
  color: #64748b;
  font-size: 0.9rem;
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

.user-dropdown-value,
.user-dropdown-option {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.user-name {
  font-weight: 600;
  color: #2c3e50;
}

.user-email {
  font-size: 0.875rem;
  color: #64748b;
}

.church-option {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.church-name {
  font-weight: 600;
  color: #2c3e50;
}

.church-location {
  font-size: 0.875rem;
  color: #64748b;
}

.churches-list {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
  margin-top: 0.5rem;
}

.churches-list-header {
  background: #f8fafc;
  padding: 0.75rem 1rem;
  font-weight: 600;
  color: #2c3e50;
  border-bottom: 1px solid #e2e8f0;
}

.church-list-item {
  border-bottom: 1px solid #f1f5f9;
}

.church-list-item:last-child {
  border-bottom: none;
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
}
</style>
