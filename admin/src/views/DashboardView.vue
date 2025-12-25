<template>
  <div class="page-container">
    <div class="welcome-section">
      <h1 class="page-title">
        Benvenuto, {{ authStore.profile?.full_name || 'Admin' }}!
      </h1>
      <p class="subtitle">Panoramica del sistema La Guida Evangelica</p>
    </div>

    <div class="stats-grid">
      <v-card class="stat-card">
        <v-card-text>
          <div class="stat-content">
            <div class="stat-icon churches">
              <v-icon color="white" size="large">mdi-office-building-outline</v-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalChurches }}</div>
              <div class="stat-label">Chiese Totali</div>
            </div>
          </div>
        </v-card-text>
      </v-card>

      <v-card class="stat-card">
        <v-card-text>
          <div class="stat-content">
            <div class="stat-icon users">
              <v-icon color="white" size="large">mdi-account-group-outline</v-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalAdmins }}</div>
              <div class="stat-label">Amministratori</div>
            </div>
          </div>
        </v-card-text>
      </v-card>

      <v-card class="stat-card">
        <v-card-text>
          <div class="stat-content">
            <div class="stat-icon requests">
              <v-icon color="white" size="large">mdi-inbox-outline</v-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.pendingRequests }}</div>
              <div class="stat-label">Richieste in Sospeso</div>
            </div>
          </div>
        </v-card-text>
      </v-card>

      <v-card class="stat-card clickable" @click="navigateToStrangeNames">
        <v-card-text>
          <div class="stat-content">
            <div class="stat-icon strange-names">
              <v-icon color="white" size="large">mdi-alert</v-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.strangeNames }}</div>
              <div class="stat-label">Da Verificare</div>
            </div>
          </div>
        </v-card-text>
      </v-card>
    </div>

    <div class="dashboard-grid">
      <v-card class="recent-card">
        <div class="card-header">
          <h3>Chiese Recenti</h3>
          <v-btn variant="text" @click="$router.push('/churches')">
            Vedi tutte
          </v-btn>
        </div>
        <v-card-text>
          <div v-if="loading" class="loading-container">
            <v-progress-circular indeterminate />
          </div>
          <v-data-table
            v-else
            :items="recentChurches"
            :headers="[
              { title: 'Nome', key: 'NOME' },
              { title: 'Città', key: 'CITTA' },
              { title: 'Regione', key: 'REGIONE' },
              { title: 'Azioni', key: 'actions', sortable: false }
            ]"
            :items-per-page="5"
            hide-default-footer
          >
            <template #[`item.actions`]="{ item }">
              <v-btn
                icon="mdi-eye-outline"
                variant="text"
                size="small"
                @click="$router.push(`/churches/${item.ID}`)"
              />
            </template>
          </v-data-table>
        </v-card-text>
      </v-card>

      <v-card class="recent-card">
        <div class="card-header">
          <h3>Richieste Recenti</h3>
          <v-btn variant="text" @click="$router.push('/requests')">
            Vedi tutte
          </v-btn>
        </div>
        <v-card-text>
          <div v-if="loading" class="loading-container">
            <v-progress-circular indeterminate />
          </div>
          <v-data-table
            v-else
            :items="recentRequests"
            :headers="[
              { title: 'Utente', key: 'user' },
              { title: 'Ruolo', key: 'RUOLO' },
              { title: 'Data', key: 'CREATED_AT' },
              { title: 'Azioni', key: 'actions', sortable: false }
            ]"
            :items-per-page="5"
            hide-default-footer
          >
            <template #[`item.user`]="{ item }">
              <div>
                <div style="font-weight: 600;">{{ item.user_name || 'N/A' }}</div>
                <div style="font-size: 0.875rem; color: #64748b;">{{ item.user_email }}</div>
              </div>
            </template>
            <template #[`item.CREATED_AT`]="{ item }">
              {{ formatDate(item.CREATED_AT) }}
            </template>
            <template #[`item.actions`]="{ item }">
              <v-btn
                icon="mdi-check"
                color="success"
                variant="text"
                size="small"
                @click="handleApproveRequest(item.ID)"
              />
            </template>
          </v-data-table>
        </v-card-text>
      </v-card>
    </div>

    <v-card class="info-card">
      <div class="card-header">
        <h3>I Tuoi Ruoli e Permessi</h3>
      </div>
      <v-card-text>
        <div class="role-info">
          <!-- Ruolo Principale -->
          <div class="primary-role">
            <h4>Ruolo Principale: {{ roleLabel }}</h4>

            <div v-if="authStore.isSuper" class="role-description">
              <p><strong>Super Admin</strong> - Hai accesso completo a tutte le funzionalità:</p>
              <ul>
                <li>Gestione completa di tutte le chiese</li>
                <li>Creazione e gestione di tutti gli amministratori</li>
                <li>Approvazione richieste admin</li>
                <li>Accesso a tutte le statistiche</li>
              </ul>
            </div>
            <div v-else-if="authStore.isAdmin" class="role-description">
              <p><strong>Admin</strong> - Puoi gestire:</p>
              <ul>
                <li>Tutte le chiese del sistema</li>
                <li>Creazione di gestori (Chiesa, Regionale, Nazionale)</li>
                <li>Approvazione richieste admin</li>
              </ul>
            </div>
            <div v-else-if="authStore.isNational" class="role-description">
              <p><strong>Nazionale</strong> - Puoi gestire:</p>
              <ul>
                <li>Tutte le chiese italiane</li>
                <li>Visualizzazione statistiche nazionali</li>
              </ul>
            </div>
            <div v-else-if="authStore.isRegional" class="role-description">
              <p><strong>Regionale</strong> - Puoi gestire:</p>
              <ul>
                <li>Chiese della tua regione: {{ authStore.managedRegions.join(', ') }}</li>
                <li>Visualizzazione statistiche regionali</li>
              </ul>
            </div>
            <div v-else class="role-description">
              <p><strong>Editor</strong> - Puoi gestire:</p>
              <ul>
                <li>Le chiese assegnate a te</li>
              </ul>
            </div>
          </div>

          <!-- Chiese Gestite -->
          <div v-if="authStore.managedChurches.length > 0" class="managed-churches-section">
            <v-divider class="my-4" />
            <h4>Le Tue Chiese</h4>
            <p class="info-text">
              <v-icon color="primary">mdi-office-building-outline</v-icon>
              Hai {{ authStore.managedChurches.length }}
              {{ authStore.managedChurches.length === 1 ? 'chiesa assegnata' : 'chiese assegnate' }}
            </p>
            <p class="hint-text" v-if="authStore.isNational">
              Nota: Come {{ roleLabel }}, puoi gestire tutte le chiese, non solo quelle assegnate.
            </p>
          </div>

          <!-- Tutti i ruoli -->
          <div v-if="authStore.allRoles.length > 1" class="all-roles-section">
            <v-divider class="my-4" />
            <h4>Ruoli Aggiuntivi</h4>
            <div class="roles-badges">
              <v-chip
                v-for="r in authStore.allRoles"
                :key="r"
                :color="getRoleSeverity(r)"
                size="small"
                class="role-tag"
              >
                {{ formatRoleTag(r) }}
              </v-chip>
            </div>
          </div>
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore, ROLES } from '@/stores/auth'
import { supabase } from '@/lib/supabase'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const stats = ref({
  totalChurches: 0,
  totalAdmins: 0,
  pendingRequests: 0,
  strangeNames: 0
})
const recentChurches = ref([])
const recentRequests = ref([])

const roleLabel = computed(() => {
  const labels = {
    [ROLES.EDITOR]: 'Editor',
    [ROLES.REGIONALE]: 'Regionale',
    [ROLES.NAZIONALE]: 'Nazionale',
    [ROLES.ADMIN]: 'Admin',
    [ROLES.SADMIN]: 'Super Admin'
  }
  return labels[authStore.role] || 'Utente'
})

function formatDate(date) {
  return new Date(date).toLocaleDateString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

function formatRoleTag(role) {
  const labels = {
    [ROLES.EDITOR]: 'Editor',
    [ROLES.REGIONALE]: 'Regionale',
    [ROLES.NAZIONALE]: 'Nazionale',
    [ROLES.ADMIN]: 'Admin',
    [ROLES.SADMIN]: 'Super Admin'
  }
  return labels[role] || role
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

async function loadStats() {
  try {
    const [churchesRes, adminsRes, requestsData, allChurchesRes] = await Promise.all([
      supabase.from('chiese').select('*', { count: 'exact', head: true }),
      supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('is_admin', true),
      supabase.from('church_admin_requests').select('USER_ID, CHURCH_ID'),
      supabase.from('chiese').select('*').order('NOME', { nullsFirst: true })
    ])

    stats.value.totalChurches = churchesRes.count || 0
    stats.value.totalAdmins = adminsRes.count || 0

    // Filtra le richieste che non hanno già un permesso attivo
    if (requestsData.data && requestsData.data.length > 0) {
      let pendingCount = 0
      for (const req of requestsData.data) {
        const { data: existingPermission } = await supabase
          .from('user_permissions')
          .select('ID')
          .eq('USER_ID', req.USER_ID)
          .eq('CHURCH_ID', req.CHURCH_ID)
          .eq('ACTIVE', true)
          .maybeSingle()

        if (!existingPermission) {
          pendingCount++
        }
      }
      stats.value.pendingRequests = pendingCount
    } else {
      stats.value.pendingRequests = 0
    }

    // Conta chiese con nomi da verificare - STESSA LOGICA del filtro in ChurchesView
    const churchesToVerify = allChurchesRes.data?.filter(church => {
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
    }) || []
    stats.value.strangeNames = churchesToVerify.length
  } catch (error) {
    console.error('Error loading stats:', error)
  }
}

async function loadRecentChurches() {
  try {
    let query = supabase
      .from('chiese')
      .select('*')
      .order('NOME')
      .limit(5)

    // Filtra per permessi se non è nazionale
    if (!authStore.isNational) {
      if (authStore.role === ROLES.EDITOR) {
        // Editor: solo chiese assegnate
        if (authStore.managedChurches.length > 0) {
          query = query.in('ID', authStore.managedChurches)
        } else {
          // Se non ha chiese assegnate, non mostrare nulla
          recentChurches.value = []
          return
        }
      } else if (authStore.role === ROLES.REGIONALE) {
        // Regionale: solo chiese delle regioni assegnate
        if (authStore.managedRegions.length > 0) {
          query = query.in('REGIONE', authStore.managedRegions)
        } else {
          // Se non ha regioni assegnate, non mostrare nulla
          recentChurches.value = []
          return
        }
      }
    }

    const { data, error } = await query

    if (error) throw error
    recentChurches.value = data || []
  } catch (error) {
    console.error('Error loading recent churches:', error)
  }
}

async function loadRecentRequests() {
  try {
    const { data, error } = await supabase
      .from('church_admin_requests')
      .select(`
        *,
        profiles!church_admin_requests_USER_ID_fkey (email, full_name)
      `)
      .order('CREATED_AT', { ascending: false })

    if (error) throw error

    // Filtra le richieste che non hanno già un permesso attivo
    const requestsWithData = (data || []).map(req => ({
      ...req,
      user_name: req.profiles?.full_name,
      user_email: req.profiles?.email || 'N/A'
    }))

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

    // Prendi solo le prime 5
    recentRequests.value = filteredRequests.slice(0, 5)
  } catch (error) {
    console.error('Error loading recent requests:', error)
  }
}

async function handleApproveRequest(requestId) {
  // Questa funzione verrà implementata nella sezione richieste
  console.log('Approve request:', requestId)
}

function navigateToStrangeNames() {
  router.push('/churches?filter=strange-names')
}

onMounted(async () => {
  loading.value = true
  await Promise.all([
    loadStats(),
    loadRecentChurches(),
    loadRecentRequests()
  ])
  loading.value = false
})
</script>

<style scoped>
.welcome-section {
  margin-bottom: 2rem;
}

.subtitle {
  color: #64748b;
  font-size: 1.1rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-4px);
}

.stat-card.clickable {
  cursor: pointer;
}

.stat-card.clickable:hover {
  transform: translateY(-6px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.75rem;
  color: white;
}

.stat-icon.churches {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.users {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.requests {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.strange-names {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #2c3e50;
  line-height: 1;
  margin-bottom: 0.25rem;
}

.stat-label {
  color: #64748b;
  font-size: 0.9rem;
  font-weight: 500;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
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

.recent-card,
.info-card {
  height: fit-content;
}

.role-info ul {
  margin: 1rem 0 0;
  padding-left: 1.5rem;
  color: #64748b;
  line-height: 1.8;
}

.role-info p {
  color: #2c3e50;
  margin: 0;
}

.role-info strong {
  color: #3b82f6;
}

.primary-role h4 {
  color: #2c3e50;
  margin: 0 0 1rem;
  font-size: 1.1rem;
}

.role-description {
  margin-top: 0.5rem;
}

.managed-churches-section {
  margin-top: 1.5rem;
}

.managed-churches-section h4 {
  color: #2c3e50;
  margin: 0 0 0.75rem;
  font-size: 1rem;
}

.info-text {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #2c3e50;
  font-weight: 500;
  margin: 0 0 0.5rem;
}

.hint-text {
  color: #64748b;
  font-size: 0.875rem;
  margin: 0.5rem 0 0;
  font-style: italic;
}

.all-roles-section {
  margin-top: 1.5rem;
}

.all-roles-section h4 {
  color: #2c3e50;
  margin: 0 0 0.75rem;
  font-size: 1rem;
}

.roles-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.role-tag {
  font-size: 0.875rem;
}

@media (max-width: 1024px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
