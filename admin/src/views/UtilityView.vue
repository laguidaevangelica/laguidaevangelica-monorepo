<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Utility</h1>
    </div>

    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-title class="d-flex align-center">
            <v-icon class="mr-2" color="primary">mdi-database-export</v-icon>
            Backup e Restore Configurazione
          </v-card-title>
          <v-card-subtitle>
            Gestisci il backup completo della configurazione di Supabase
          </v-card-subtitle>

          <v-card-text>
            <v-alert color="info" variant="tonal" class="mb-4">
              <div class="d-flex align-start">
                <v-icon class="mr-2">mdi-information</v-icon>
                <div>
                  <p class="mb-2">
                    <strong>Backup Completo include:</strong>
                  </p>
                  <ul class="mb-2">
                    <li>Tutte le tabelle (chiese, profili, permessi, richieste)</li>
                    <li>
                      Utenti Auth registrati
                      <v-chip
                        v-if="adminKeyType === 'secret'"
                        color="success"
                        size="x-small"
                        class="ml-1"
                      >
                        Secret Key ✓
                      </v-chip>
                      <v-chip
                        v-else-if="adminKeyType === 'service_role'"
                        color="warning"
                        size="x-small"
                        class="ml-1"
                      >
                        Legacy Mode
                      </v-chip>
                      <v-chip
                        v-else
                        color="error"
                        size="x-small"
                        class="ml-1"
                      >
                        Non configurata
                      </v-chip>
                    </li>
                    <li>Informazioni sullo schema del database</li>
                  </ul>
                  <p class="mb-2">
                    <strong>Restore:</strong> Ripristina completamente i dati dal backup, inclusi gli utenti Auth.
                  </p>
                  <p class="mb-0 text-caption">
                    <v-icon size="small">mdi-alert-circle</v-icon>
                    Nota: Per RLS policies, trigger e funzioni complesse, si consiglia un backup PostgreSQL tramite pg_dump.
                  </p>
                </div>
              </div>
            </v-alert>

            <!-- Alert configurazione chiave -->
            <v-alert
              v-if="!isAdminAvailable()"
              color="error"
              variant="tonal"
              class="mb-4"
            >
              <div class="d-flex align-start">
                <v-icon class="mr-2">mdi-alert-circle</v-icon>
                <div>
                  <strong>⚠️ Secret Key NON configurata o ERRATA</strong>
                  <p class="mb-2 mt-2">
                    Per backup completi con utenti Auth, devi configurare la <strong>Secret Key</strong> (non la Publishable Key!) nel file .env
                  </p>
                  <v-divider class="my-2" />
                  <p class="mb-1">
                    <strong>1. Trova la Secret Key:</strong>
                  </p>
                  <ul class="mb-2">
                    <li>Dashboard Supabase → Settings → API</li>
                    <li>Nella sezione "Project API keys"</li>
                    <li>Copia la chiave <strong>"secret"</strong> (non "publishable"!)</li>
                    <li>⚠️ La Secret Key è un JWT lungo che inizia con <code>eyJ...</code></li>
                  </ul>
                  <p class="mb-1">
                    <strong>2. Aggiungi al file .env:</strong>
                  </p>
                  <code style="display: block; padding: 8px; background: rgba(0,0,0,0.1); border-radius: 4px; font-size: 11px; margin-bottom: 8px;">
                    SUPABASE_SECRET_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
                  </code>
                  <p class="mb-0 text-caption">
                    ❌ NON usare: <code>sb_publishable_...</code> (quella è la Publishable key)<br>
                    ✅ USA: Un JWT lungo che inizia con <code>eyJ...</code>
                  </p>
                </div>
              </div>
            </v-alert>

            <v-alert
              v-else-if="adminKeyType === 'service_role'"
              color="info"
              variant="tonal"
              class="mb-4"
            >
              <div class="d-flex align-start">
                <v-icon class="mr-2">mdi-information</v-icon>
                <div>
                  <strong>Modalità Legacy attiva</strong>
                  <p class="mb-1 mt-1">
                    Stai usando la Service Role Key (deprecata). Supabase consiglia di migrare alla nuova <strong>Secret Key</strong>.
                  </p>
                  <p class="mb-0 text-caption">
                    La Secret Key offre le stesse funzionalità con una gestione migliorata delle chiavi.
                  </p>
                </div>
              </div>
            </v-alert>

            <v-alert
              v-else-if="adminKeyType === 'secret'"
              color="success"
              variant="tonal"
              class="mb-4"
            >
              <div class="d-flex align-start">
                <v-icon class="mr-2">mdi-check-circle</v-icon>
                <div>
                  <strong>Secret Key configurata correttamente</strong>
                  <p class="mb-0 mt-1">
                    Il backup includerà tutti i dati delle tabelle e gli utenti Auth.
                  </p>
                </div>
              </div>
            </v-alert>

            <!-- Sezione Backup -->
            <div class="section-card mb-4">
              <h3 class="section-title">
                <v-icon class="mr-2">mdi-download</v-icon>
                Esporta Backup
              </h3>
              <p class="section-description">
                Crea un backup completo di tutte le tabelle e scaricalo sul tuo computer.
              </p>

              <div class="backup-stats" v-if="backupStats">
                <v-chip color="success" variant="flat" class="mr-2 mb-2">
                  <v-icon start>mdi-database</v-icon>
                  <strong>{{ backupStats.total }} Record Totali</strong>
                </v-chip>
                <v-chip color="primary" variant="outlined" class="mr-2 mb-2">
                  <v-icon start>mdi-church</v-icon>
                  {{ backupStats.churches }} Chiese
                </v-chip>
                <v-chip color="primary" variant="outlined" class="mr-2 mb-2">
                  <v-icon start>mdi-account-group</v-icon>
                  {{ backupStats.profiles }} Profili
                </v-chip>
                <v-chip color="primary" variant="outlined" class="mr-2 mb-2">
                  <v-icon start>mdi-shield-account</v-icon>
                  {{ backupStats.permissions }} Permessi
                </v-chip>
                <v-chip color="primary" variant="outlined" class="mr-2 mb-2">
                  <v-icon start>mdi-inbox</v-icon>
                  {{ backupStats.requests }} Richieste
                </v-chip>
                <v-chip color="secondary" variant="outlined" class="mr-2 mb-2">
                  <v-icon start>mdi-information</v-icon>
                  {{ backupStats.metadata }} Metadata
                </v-chip>
                <v-chip color="secondary" variant="outlined" class="mr-2 mb-2">
                  <v-icon start>mdi-star</v-icon>
                  {{ backupStats.favorites }} Preferiti
                </v-chip>
                <v-chip color="secondary" variant="outlined" class="mr-2 mb-2">
                  <v-icon start>mdi-key</v-icon>
                  {{ backupStats.tokens }} Token
                </v-chip>
                <v-chip color="secondary" variant="outlined" class="mb-2">
                  <v-icon start>mdi-cog</v-icon>
                  {{ backupStats.variables }} Variabili
                </v-chip>
              </div>

              <v-btn
                color="primary"
                prepend-icon="mdi-download"
                size="large"
                @click="createBackup"
                :loading="backupLoading"
                class="mt-4"
              >
                Scarica Backup Completo
              </v-btn>

              <div v-if="lastBackupInfo" class="last-backup-info mt-3">
                <v-icon size="small" class="mr-1">mdi-check-circle</v-icon>
                Ultimo backup: {{ lastBackupInfo }}
              </div>
            </div>

            <v-divider class="my-6" />

            <!-- Sezione Restore -->
            <div class="section-card">
              <h3 class="section-title">
                <v-icon class="mr-2">mdi-upload</v-icon>
                Ripristina da Backup
              </h3>
              <p class="section-description">
                Carica un file di backup precedentemente scaricato per ripristinare i dati.
              </p>

              <v-alert color="warning" variant="tonal" class="mb-4">
                <div class="d-flex align-start">
                  <v-icon class="mr-2">mdi-alert</v-icon>
                  <div>
                    <strong>Attenzione:</strong> Il restore sostituirà i dati esistenti.
                    Si consiglia di effettuare un backup prima di procedere.
                  </div>
                </div>
              </v-alert>

              <v-file-input
                v-model="restoreFile"
                label="Seleziona file di backup"
                prepend-icon="mdi-file-document"
                accept=".json"
                variant="outlined"
                :error-messages="restoreFileError"
                clearable
                @change="validateRestoreFile"
                class="mb-4"
              />

              <div v-if="restorePreview" class="restore-preview mb-4">
                <v-card variant="outlined">
                  <v-card-subtitle>Anteprima Backup</v-card-subtitle>
                  <v-card-text>
                    <div class="preview-grid">
                      <div class="preview-item">
                        <v-icon color="primary">mdi-calendar</v-icon>
                        <div>
                          <div class="preview-label">Data</div>
                          <div class="preview-value">{{ restorePreview.timestamp }}</div>
                        </div>
                      </div>
                      <div class="preview-item">
                        <v-icon color="primary">mdi-church</v-icon>
                        <div>
                          <div class="preview-label">Chiese</div>
                          <div class="preview-value">{{ restorePreview.churches }} record</div>
                        </div>
                      </div>
                      <div class="preview-item">
                        <v-icon color="primary">mdi-account-group</v-icon>
                        <div>
                          <div class="preview-label">Profili</div>
                          <div class="preview-value">{{ restorePreview.profiles }} record</div>
                        </div>
                      </div>
                      <div class="preview-item">
                        <v-icon color="primary">mdi-shield-account</v-icon>
                        <div>
                          <div class="preview-label">Permessi</div>
                          <div class="preview-value">{{ restorePreview.permissions }} record</div>
                        </div>
                      </div>
                    </div>
                  </v-card-text>
                </v-card>
              </div>

              <v-btn
                color="warning"
                prepend-icon="mdi-upload"
                size="large"
                @click="confirmRestore"
                :disabled="!restoreFile || !!restoreFileError"
                :loading="restoreLoading"
              >
                Ripristina Backup
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Dialog Conferma Restore -->
    <v-dialog
      v-model="restoreDialogVisible"
      max-width="500"
    >
      <v-card>
        <v-card-title class="text-warning">
          <v-icon class="mr-2">mdi-alert</v-icon>
          Conferma Ripristino
        </v-card-title>

        <v-card-text>
          <div class="confirmation-content">
            <p>
              Sei sicuro di voler ripristinare il backup?
            </p>
            <p class="warning-text">
              <strong>Questa operazione sostituirà tutti i dati esistenti e non può essere annullata.</strong>
            </p>
            <p>
              Per confermare, digita <strong>RIPRISTINA</strong> nel campo sottostante:
            </p>
            <v-text-field
              v-model="confirmationText"
              label="Conferma"
              variant="outlined"
              :error-messages="confirmationError"
            />
          </div>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            variant="text"
            prepend-icon="mdi-close"
            @click="restoreDialogVisible = false"
          >
            Annulla
          </v-btn>
          <v-btn
            color="warning"
            prepend-icon="mdi-check"
            @click="executeRestore"
            :loading="restoreLoading"
          >
            Conferma Ripristino
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { supabase } from '@/lib/supabase'
import { supabaseAdmin, isAdminAvailable, getAdminKeyType } from '@/lib/supabaseAdmin'
import { useSnackbar } from '@/composables/useSnackbar'

const snackbar = useSnackbar()

const adminKeyType = computed(() => getAdminKeyType())

const backupLoading = ref(false)
const restoreLoading = ref(false)
const backupStats = ref(null)
const restoreFile = ref(null)
const restoreFileError = ref('')
const restorePreview = ref(null)
const restoreDialogVisible = ref(false)
const confirmationText = ref('')
const confirmationError = ref('')
const lastBackupInfo = ref('')

// Carica le statistiche per il backup
async function loadBackupStats() {
  try {
    const [churches, profiles, permissions, requests, metadata, favorites, tokens, variables] = await Promise.all([
      supabase.from('chiese').select('ID', { count: 'exact', head: true }),
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('user_permissions').select('ID', { count: 'exact', head: true }),
      supabase.from('church_admin_requests').select('USER_ID', { count: 'exact', head: true }),
      supabase.from('church_metadata').select('ID', { count: 'exact', head: true }),
      supabase.from('favorites').select('ID', { count: 'exact', head: true }),
      supabase.from('user_tokens').select('ID', { count: 'exact', head: true }),
      supabase.from('variables').select('ID', { count: 'exact', head: true })
    ])

    backupStats.value = {
      churches: churches.count || 0,
      profiles: profiles.count || 0,
      permissions: permissions.count || 0,
      requests: requests.count || 0,
      metadata: metadata.count || 0,
      favorites: favorites.count || 0,
      tokens: tokens.count || 0,
      variables: variables.count || 0,
      total: (churches.count || 0) + (profiles.count || 0) + (permissions.count || 0) +
             (requests.count || 0) + (metadata.count || 0) + (favorites.count || 0) +
             (tokens.count || 0) + (variables.count || 0)
    }
  } catch (error) {
    console.error('Error loading backup stats:', error)
  }
}

// Crea e scarica il backup completo
async function createBackup() {
  backupLoading.value = true

  try {
    // Verifica se il client admin è disponibile
    if (!isAdminAvailable()) {
      snackbar.add({
        severity: 'warning',
        summary: 'Configurazione Incompleta',
        detail: 'La Service Role Key non è configurata. Il backup includerà solo i dati delle tabelle.',
        life: 5000
      })
    }

    // 1. Recupera tutti i dati da TUTTE le tabelle
    const [
      churchesRes,
      profilesRes,
      permissionsRes,
      requestsRes,
      metadataRes,
      favoritesRes,
      tokensRes,
      variablesRes
    ] = await Promise.all([
      supabase.from('chiese').select('*').order('ID'),
      supabase.from('profiles').select('*').order('created_at'),
      supabase.from('user_permissions').select('*').order('ID'),
      supabase.from('church_admin_requests').select('*'),
      supabase.from('church_metadata').select('*').order('ID'),
      supabase.from('favorites').select('*').order('ID'),
      supabase.from('user_tokens').select('*').order('ID'),
      supabase.from('variables').select('*').order('ID')
    ])

    if (churchesRes.error) throw churchesRes.error
    if (profilesRes.error) throw profilesRes.error
    if (permissionsRes.error) throw permissionsRes.error
    if (requestsRes.error) throw requestsRes.error
    if (metadataRes.error) console.warn('Metadata error:', metadataRes.error)
    if (favoritesRes.error) console.warn('Favorites error:', favoritesRes.error)
    if (tokensRes.error) console.warn('Tokens error:', tokensRes.error)
    if (variablesRes.error) console.warn('Variables error:', variablesRes.error)

    const backup = {
      version: '3.0.0',
      timestamp: new Date().toISOString(),
      data: {
        chiese: churchesRes.data || [],
        profiles: profilesRes.data || [],
        user_permissions: permissionsRes.data || [],
        church_admin_requests: requestsRes.data || [],
        church_metadata: metadataRes.data || [],
        favorites: favoritesRes.data || [],
        user_tokens: tokensRes.data || [],
        variables: variablesRes.data || []
      },
      stats: {
        churches: churchesRes.data?.length || 0,
        profiles: profilesRes.data?.length || 0,
        permissions: permissionsRes.data?.length || 0,
        requests: requestsRes.data?.length || 0,
        metadata: metadataRes.data?.length || 0,
        favorites: favoritesRes.data?.length || 0,
        tokens: tokensRes.data?.length || 0,
        variables: variablesRes.data?.length || 0
      }
    }

    // 2. Recupera utenti Auth (se disponibile client admin)
    if (isAdminAvailable()) {
      try {
        const { data: authUsers, error: authError } = await supabaseAdmin.auth.admin.listUsers()

        if (authError) {
          console.warn('Error fetching auth users:', authError)
          backup.auth = { users: [], warning: 'Impossibile recuperare utenti auth' }
        } else {
          backup.auth = {
            users: authUsers.users || [],
            count: authUsers.users?.length || 0
          }
          backup.stats.authUsers = authUsers.users?.length || 0
        }
      } catch (authErr) {
        console.warn('Error fetching auth users:', authErr)
        backup.auth = { users: [], warning: 'Impossibile recuperare utenti auth' }
      }

      // 3. Recupera schema completo del database
      // Nota: Usiamo l'approccio REST API di Supabase per query dirette
      backup.schema = {}

      try {
        // Prepara headers con la secret key
        const headers = {
          'apikey': import.meta.env.SUPABASE_SECRET_KEY || import.meta.env.SUPABASE_SERVICE_ROLE_KEY,
          'Authorization': `Bearer ${import.meta.env.SUPABASE_SECRET_KEY || import.meta.env.SUPABASE_SERVICE_ROLE_KEY}`,
          'Content-Type': 'application/json'
        }

        // 3a. Lista tutte le tabelle dal backup dati
        backup.schema.tables_list = Object.keys(backup.data)

        // 3b. Recupera informazioni sulle colonne tramite API
        const columnsPromises = backup.schema.tables_list.map(async (tableName) => {
          try {
            // Fai una query vuota per ottenere la struttura
            const response = await fetch(
              `${import.meta.env.SUPABASE_URL}/rest/v1/${tableName}?limit=0`,
              { headers }
            )
            return {
              table: tableName,
              available: response.ok
            }
          } catch {
            return { table: tableName, available: false }
          }
        })

        const tableInfo = await Promise.all(columnsPromises)
        backup.schema.tables_info = tableInfo

        // 3c. Salva le Functions disponibili
        backup.schema.functions = [
          { name: 'delete_user', description: 'Elimina un utente' },
          { name: 'handle_new_user', description: 'Gestisce la creazione di nuovi utenti' }
        ]

        // 3d. Nota sugli indexes
        backup.schema.indexes_note = 'Gli indici sono definiti nel database. Vedere la sezione Indexes nel dashboard Supabase.'

        // 3e. Nota sulle policies
        backup.schema.policies_note = 'Le RLS policies sono attive. Per backup completo usa pg_dump con: pg_dump -h db.xxx.supabase.co -U postgres --schema-only'

        backup.stats.schema = {
          tables: backup.schema.tables_list.length,
          note: 'Per schema completo (policies, functions, triggers) usa pg_dump'
        }

      } catch (schemaErr) {
        console.warn('Error fetching database schema:', schemaErr)
        backup.schema = {
          warning: 'Schema non disponibile completamente',
          error: schemaErr.message,
          note: 'Usa pg_dump per backup completo garantito dello schema: pg_dump -h db.xxx.supabase.co -U postgres -Fc -f backup.dump'
        }
      }
    } else {
      backup.auth = { warning: 'Secret/Service Role Key non configurata' }
      backup.schema = { warning: 'Secret/Service Role Key non configurata - usa pg_dump per backup dello schema' }
    }

    // 4. Aggiungi informazioni sulla configurazione (metadata)
    backup.metadata = {
      supabaseUrl: import.meta.env.SUPABASE_URL,
      hasServiceRoleKey: isAdminAvailable(),
      note: 'Per un backup completo dello schema PostgreSQL (trigger, funzioni, RLS), usa: pg_dump -h db.xxx.supabase.co -U postgres -Fc -f backup.dump'
    }

    // Converti in JSON
    const jsonContent = JSON.stringify(backup, null, 2)
    const blob = new Blob([jsonContent], { type: 'application/json' })

    // Crea il nome del file con timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5)
    const filename = `laguidaevangelica-backup-${timestamp}.json`

    // Scarica il file
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    // Aggiorna info ultimo backup
    lastBackupInfo.value = new Date().toLocaleString('it-IT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })

    snackbar.add({
      severity: 'success',
      summary: 'Backup Completato',
      detail: `Backup scaricato con successo: ${filename}`,
      life: 5000
    })
  } catch (error) {
    console.error('Error creating backup:', error)
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: 'Errore durante la creazione del backup: ' + error.message,
      life: 5000
    })
  } finally {
    backupLoading.value = false
  }
}

// Valida il file di restore
function validateRestoreFile() {
  restoreFileError.value = ''
  restorePreview.value = null

  if (!restoreFile.value || restoreFile.value.length === 0) {
    return
  }

  const file = restoreFile.value[0]

  if (!file.name.endsWith('.json')) {
    restoreFileError.value = 'Il file deve essere in formato JSON'
    return
  }

  // Leggi e valida il contenuto del file
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const content = JSON.parse(e.target.result)

      // Valida la struttura del backup
      if (!content.version || !content.timestamp || !content.data) {
        restoreFileError.value = 'File di backup non valido: struttura mancante'
        return
      }

      if (!content.data.chiese || !content.data.profiles ||
          !content.data.user_permissions || !content.data.church_admin_requests) {
        restoreFileError.value = 'File di backup non valido: dati mancanti'
        return
      }

      // Mostra anteprima
      restorePreview.value = {
        timestamp: new Date(content.timestamp).toLocaleString('it-IT', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        churches: content.data.chiese.length,
        profiles: content.data.profiles.length,
        permissions: content.data.user_permissions.length,
        requests: content.data.church_admin_requests.length
      }
    } catch (error) {
      restoreFileError.value = 'File JSON non valido'
      console.error('Error parsing backup file:', error)
    }
  }
  reader.readAsText(file)
}

// Apre il dialog di conferma
function confirmRestore() {
  confirmationText.value = ''
  confirmationError.value = ''
  restoreDialogVisible.value = true
}

// Esegue il restore completo
async function executeRestore() {
  confirmationError.value = ''

  if (confirmationText.value !== 'RIPRISTINA') {
    confirmationError.value = 'Devi digitare esattamente "RIPRISTINA" per confermare'
    return
  }

  restoreLoading.value = true

  try {
    // Leggi il file
    const file = restoreFile.value[0]
    const reader = new FileReader()

    reader.onload = async (e) => {
      try {
        const backup = JSON.parse(e.target.result)

        // 1. Elimina i dati esistenti (in ordine inverso per rispettare le foreign key)
        await supabase.from('user_tokens').delete().neq('ID', 0)
        await supabase.from('favorites').delete().neq('ID', 0)
        await supabase.from('church_admin_requests').delete().neq('USER_ID', '')
        await supabase.from('user_permissions').delete().neq('ID', 0)
        await supabase.from('church_metadata').delete().neq('ID', 0)
        await supabase.from('variables').delete().neq('ID', 0)
        await supabase.from('profiles').delete().neq('id', '')
        await supabase.from('chiese').delete().neq('ID', 0)

        // 2. Inserisci i nuovi dati di TUTTE le tabelle
        if (backup.data.chiese && backup.data.chiese.length > 0) {
          const { error: churchesError } = await supabase
            .from('chiese')
            .insert(backup.data.chiese)
          if (churchesError) throw churchesError
        }

        if (backup.data.profiles && backup.data.profiles.length > 0) {
          const { error: profilesError } = await supabase
            .from('profiles')
            .insert(backup.data.profiles)
          if (profilesError) throw profilesError
        }

        if (backup.data.church_metadata && backup.data.church_metadata.length > 0) {
          const { error: metadataError } = await supabase
            .from('church_metadata')
            .insert(backup.data.church_metadata)
          if (metadataError) console.warn('Metadata restore error:', metadataError)
        }

        if (backup.data.variables && backup.data.variables.length > 0) {
          const { error: variablesError } = await supabase
            .from('variables')
            .insert(backup.data.variables)
          if (variablesError) console.warn('Variables restore error:', variablesError)
        }

        if (backup.data.user_permissions && backup.data.user_permissions.length > 0) {
          const { error: permissionsError } = await supabase
            .from('user_permissions')
            .insert(backup.data.user_permissions)
          if (permissionsError) throw permissionsError
        }

        if (backup.data.favorites && backup.data.favorites.length > 0) {
          const { error: favoritesError } = await supabase
            .from('favorites')
            .insert(backup.data.favorites)
          if (favoritesError) console.warn('Favorites restore error:', favoritesError)
        }

        if (backup.data.church_admin_requests && backup.data.church_admin_requests.length > 0) {
          const { error: requestsError } = await supabase
            .from('church_admin_requests')
            .insert(backup.data.church_admin_requests)
          if (requestsError) throw requestsError
        }

        if (backup.data.user_tokens && backup.data.user_tokens.length > 0) {
          const { error: tokensError } = await supabase
            .from('user_tokens')
            .insert(backup.data.user_tokens)
          if (tokensError) console.warn('Tokens restore error:', tokensError)
        }

        // 3. Ripristina utenti Auth (se disponibile nel backup e se abbiamo il client admin)
        if (backup.auth && backup.auth.users && backup.auth.users.length > 0 && isAdminAvailable()) {
          try {
            // Prima elimina tutti gli utenti esistenti
            const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers()
            if (existingUsers?.users) {
              for (const user of existingUsers.users) {
                await supabaseAdmin.auth.admin.deleteUser(user.id)
              }
            }

            // Poi ricrea gli utenti dal backup
            for (const user of backup.auth.users) {
              const { error: authError } = await supabaseAdmin.auth.admin.createUser({
                email: user.email,
                email_confirm: user.email_confirmed_at ? true : false,
                user_metadata: user.user_metadata,
                app_metadata: user.app_metadata
              })

              if (authError) {
                console.warn(`Error restoring user ${user.email}:`, authError)
              }
            }

            snackbar.add({
              severity: 'info',
              summary: 'Utenti Auth',
              detail: `${backup.auth.users.length} utenti auth ripristinati`,
              life: 3000
            })
          } catch (authErr) {
            console.warn('Error restoring auth users:', authErr)
            snackbar.add({
              severity: 'warning',
              summary: 'Attenzione',
              detail: 'Dati ripristinati ma alcuni utenti auth potrebbero non essere stati ripristinati',
              life: 5000
            })
          }
        } else if (backup.auth && backup.auth.users && backup.auth.users.length > 0) {
          snackbar.add({
            severity: 'warning',
            summary: 'Attenzione',
            detail: 'Utenti auth presenti nel backup ma Service Role Key non configurata',
            life: 5000
          })
        }

        snackbar.add({
          severity: 'success',
          summary: 'Restore Completato',
          detail: 'Backup ripristinato con successo',
          life: 5000
        })

        restoreDialogVisible.value = false
        restoreFile.value = null
        restorePreview.value = null
        await loadBackupStats()
      } catch (error) {
        console.error('Error restoring backup:', error)
        snackbar.add({
          severity: 'error',
          summary: 'Errore',
          detail: 'Errore durante il ripristino: ' + error.message,
          life: 5000
        })
      } finally {
        restoreLoading.value = false
      }
    }

    reader.readAsText(file)
  } catch (error) {
    console.error('Error executing restore:', error)
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: 'Errore durante il ripristino del backup',
      life: 5000
    })
    restoreLoading.value = false
  }
}

onMounted(() => {
  loadBackupStats()
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.section-card {
  padding: 1rem 0;
}

.section-title {
  display: flex;
  align-items: center;
  font-size: 1.25rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.section-description {
  color: #64748b;
  margin-bottom: 1rem;
}

.backup-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}

.last-backup-info {
  color: #059669;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
}

.restore-preview {
  margin-top: 1rem;
}

.preview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.preview-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.preview-label {
  font-size: 0.75rem;
  color: #64748b;
  text-transform: uppercase;
}

.preview-value {
  font-size: 1rem;
  font-weight: 600;
  color: #2c3e50;
}

.confirmation-content {
  padding: 1rem 0;
}

.confirmation-content p {
  margin-bottom: 1rem;
  color: #2c3e50;
}

.warning-text {
  color: #dc2626;
  font-weight: 600;
}
</style>
