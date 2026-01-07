<template>
  <div>
    <v-row class="mb-4">
      <v-col>
        <div class="d-flex align-center justify-space-between">
          <div>
            <h1 class="text-h4 mb-2">Gestione Notifiche Push</h1>
            <p class="text-medium-emphasis">Invia notifiche push agli utenti dell'app mobile</p>
          </div>
          <v-btn
            color="primary"
            prepend-icon="mdi-bell-plus"
            @click="openCreateDialog"
          >
            Nuova Notifica
          </v-btn>
        </div>
      </v-col>
    </v-row>

    <v-card>
      <v-card-text>
        <v-data-table
          :headers="headers"
          :items="notifications"
          :loading="loading"
          :items-per-page="10"
        >
          <template #item.target_audience="{ item }">
            <v-chip
              :color="getAudienceColor(item.target_audience)"
              size="small"
            >
              {{ getAudienceLabel(item.target_audience) }}
            </v-chip>
          </template>

          <template #item.status="{ item }">
            <v-chip
              :color="getStatusColor(item.status)"
              size="small"
            >
              {{ getStatusLabel(item.status) }}
            </v-chip>
          </template>

          <template #item.created_at="{ item }">
            {{ formatDate(item.created_at) }}
          </template>

          <template #item.stats="{ item }">
            <div class="text-caption">
              <div v-if="item.status === 'sent'">
                <v-icon size="x-small" color="success">mdi-check-circle</v-icon>
                {{ item.success_count || 0 }} / {{ item.recipients_count || 0 }}
              </div>
              <div v-else-if="item.status === 'sending'">
                <v-progress-circular
                  :size="16"
                  :width="2"
                  indeterminate
                  color="primary"
                ></v-progress-circular>
                Invio in corso...
              </div>
              <div v-else>-</div>
            </div>
          </template>

          <template #item.actions="{ item }">
            <v-btn
              v-if="item.status === 'draft'"
              icon="mdi-send"
              variant="text"
              size="small"
              color="primary"
              @click="sendNotification(item)"
              title="Invia notifica"
            />
            <v-btn
              icon="mdi-eye"
              variant="text"
              size="small"
              @click="viewNotification(item)"
              title="Visualizza dettagli"
            />
            <v-btn
              v-if="item.status === 'draft'"
              icon="mdi-delete"
              variant="text"
              size="small"
              color="error"
              @click="deleteNotification(item)"
              title="Elimina"
            />
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <!-- Dialog Crea/Modifica Notifica -->
    <v-dialog v-model="createDialog" max-width="800" persistent>
      <v-card>
        <v-card-title>
          <span class="text-h5">Nuova Notifica Push</span>
        </v-card-title>
        <v-card-text>
          <v-form ref="formRef">
            <v-text-field
              v-model="form.title"
              label="Titolo *"
              :rules="[v => !!v || 'Il titolo è obbligatorio']"
              variant="outlined"
              class="mb-4"
              counter="50"
              maxlength="50"
            />

            <v-textarea
              v-model="form.body"
              label="Messaggio *"
              :rules="[v => !!v || 'Il messaggio è obbligatorio']"
              variant="outlined"
              class="mb-4"
              counter="200"
              maxlength="200"
              rows="3"
            />

            <v-text-field
              v-model="form.image_url"
              label="URL Immagine (opzionale)"
              variant="outlined"
              class="mb-4"
              hint="URL completo dell'immagine da mostrare nella notifica"
            />

            <v-text-field
              v-model="form.link_url"
              label="Link di destinazione (opzionale)"
              variant="outlined"
              class="mb-4"
              hint="URL o percorso dell'app da aprire quando l'utente clicca sulla notifica"
            />

            <v-select
              v-model="form.target_audience"
              label="Destinatari *"
              :items="audienceOptions"
              :rules="[v => !!v || 'Seleziona i destinatari']"
              variant="outlined"
              class="mb-4"
            >
              <template #item="{ props, item }">
                <v-list-item v-bind="props">
                  <template #prepend>
                    <v-icon :color="item.raw.color">{{ item.raw.icon }}</v-icon>
                  </template>
                  <v-list-item-title>{{ item.title }}</v-list-item-title>
                  <v-list-item-subtitle>{{ item.raw.description }}</v-list-item-subtitle>
                </v-list-item>
              </template>
            </v-select>

            <v-alert
              type="info"
              variant="tonal"
              class="mb-4"
            >
              <div class="text-caption">
                La notifica verrà inviata a tutti gli utenti {{ getAudienceLabel(form.target_audience).toLowerCase() }}
                che hanno installato l'app e concesso i permessi per le notifiche.
              </div>
            </v-alert>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="closeCreateDialog">Annulla</v-btn>
          <v-btn
            color="primary"
            @click="createNotification"
            :loading="creating"
          >
            Crea Notifica
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog Visualizza Notifica -->
    <v-dialog v-model="viewDialog" max-width="600">
      <v-card v-if="selectedNotification">
        <v-card-title>
          <span class="text-h5">Dettagli Notifica</span>
        </v-card-title>
        <v-card-text>
          <v-list>
            <v-list-item>
              <v-list-item-title class="font-weight-bold">Titolo</v-list-item-title>
              <v-list-item-subtitle>{{ selectedNotification.title }}</v-list-item-subtitle>
            </v-list-item>
            <v-list-item>
              <v-list-item-title class="font-weight-bold">Messaggio</v-list-item-title>
              <v-list-item-subtitle>{{ selectedNotification.body }}</v-list-item-subtitle>
            </v-list-item>
            <v-list-item v-if="selectedNotification.image_url">
              <v-list-item-title class="font-weight-bold">Immagine</v-list-item-title>
              <v-list-item-subtitle>
                <v-img
                  :src="selectedNotification.image_url"
                  max-height="200"
                  class="mt-2"
                />
              </v-list-item-subtitle>
            </v-list-item>
            <v-list-item v-if="selectedNotification.link_url">
              <v-list-item-title class="font-weight-bold">Link</v-list-item-title>
              <v-list-item-subtitle>{{ selectedNotification.link_url }}</v-list-item-subtitle>
            </v-list-item>
            <v-list-item>
              <v-list-item-title class="font-weight-bold">Destinatari</v-list-item-title>
              <v-list-item-subtitle>
                <v-chip :color="getAudienceColor(selectedNotification.target_audience)" size="small">
                  {{ getAudienceLabel(selectedNotification.target_audience) }}
                </v-chip>
              </v-list-item-subtitle>
            </v-list-item>
            <v-list-item>
              <v-list-item-title class="font-weight-bold">Stato</v-list-item-title>
              <v-list-item-subtitle>
                <v-chip :color="getStatusColor(selectedNotification.status)" size="small">
                  {{ getStatusLabel(selectedNotification.status) }}
                </v-chip>
              </v-list-item-subtitle>
            </v-list-item>
            <v-list-item v-if="selectedNotification.status === 'sent'">
              <v-list-item-title class="font-weight-bold">Statistiche Invio</v-list-item-title>
              <v-list-item-subtitle>
                <div class="mt-2">
                  <div>Destinatari totali: {{ selectedNotification.recipients_count || 0 }}</div>
                  <div>Invii riusciti: {{ selectedNotification.success_count || 0 }}</div>
                  <div>Invii falliti: {{ selectedNotification.failure_count || 0 }}</div>
                </div>
              </v-list-item-subtitle>
            </v-list-item>
            <v-list-item>
              <v-list-item-title class="font-weight-bold">Creata il</v-list-item-title>
              <v-list-item-subtitle>{{ formatDate(selectedNotification.created_at) }}</v-list-item-subtitle>
            </v-list-item>
            <v-list-item v-if="selectedNotification.sent_at">
              <v-list-item-title class="font-weight-bold">Inviata il</v-list-item-title>
              <v-list-item-subtitle>{{ formatDate(selectedNotification.sent_at) }}</v-list-item-subtitle>
            </v-list-item>
          </v-list>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="viewDialog = false">Chiudi</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog Conferma Eliminazione -->
    <v-dialog v-model="deleteDialog" max-width="500">
      <v-card>
        <v-card-title>Conferma Eliminazione</v-card-title>
        <v-card-text>
          Sei sicuro di voler eliminare questa notifica? L'operazione non può essere annullata.
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="deleteDialog = false">Annulla</v-btn>
          <v-btn color="error" @click="confirmDelete">Elimina</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog Conferma Invio -->
    <v-dialog v-model="sendDialog" max-width="500">
      <v-card>
        <v-card-title>Conferma Invio</v-card-title>
        <v-card-text>
          Sei sicuro di voler inviare questa notifica a {{ getAudienceLabel(notificationToSend?.target_audience).toLowerCase() }}?
          L'operazione non può essere annullata.
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="sendDialog = false">Annulla</v-btn>
          <v-btn color="primary" @click="confirmSend" :loading="sending">Invia</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="3000"
    >
      {{ snackbar.text }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const loading = ref(false)
const creating = ref(false)
const sending = ref(false)
const notifications = ref([])
const createDialog = ref(false)
const viewDialog = ref(false)
const deleteDialog = ref(false)
const sendDialog = ref(false)
const selectedNotification = ref(null)
const notificationToDelete = ref(null)
const notificationToSend = ref(null)
const formRef = ref(null)
const snackbar = ref({
  show: false,
  text: '',
  color: 'success'
})

const form = ref({
  title: '',
  body: '',
  image_url: '',
  link_url: '',
  target_audience: 'all'
})

const headers = [
  { title: 'Titolo', key: 'title' },
  { title: 'Destinatari', key: 'target_audience' },
  { title: 'Stato', key: 'status' },
  { title: 'Statistiche', key: 'stats', sortable: false },
  { title: 'Data Creazione', key: 'created_at' },
  { title: 'Azioni', key: 'actions', sortable: false, align: 'end' }
]

const audienceOptions = [
  {
    title: 'Tutti gli utenti',
    value: 'all',
    icon: 'mdi-account-group',
    color: 'primary',
    description: 'Invia a tutti gli utenti dell\'app'
  },
  {
    title: 'Editor',
    value: 'editor',
    icon: 'mdi-pencil',
    color: 'info',
    description: 'Invia solo agli utenti con ruolo Editor'
  },
  {
    title: 'Admin',
    value: 'admin',
    icon: 'mdi-shield-account',
    color: 'warning',
    description: 'Invia solo agli Admin'
  },
  {
    title: 'Super Admin',
    value: 'sadmin',
    icon: 'mdi-shield-crown',
    color: 'error',
    description: 'Invia solo ai Super Admin'
  }
]

onMounted(() => {
  loadNotifications()
})

async function loadNotifications() {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    notifications.value = data || []
  } catch (error) {
    console.error('Error loading notifications:', error)
    snackbar.value = {
      show: true,
      text: 'Errore nel caricamento delle notifiche',
      color: 'error'
    }
  } finally {
    loading.value = false
  }
}

function openCreateDialog() {
  form.value = {
    title: '',
    body: '',
    image_url: '',
    link_url: '',
    target_audience: 'all'
  }
  createDialog.value = true
}

function closeCreateDialog() {
  createDialog.value = false
  form.value = {
    title: '',
    body: '',
    image_url: '',
    link_url: '',
    target_audience: 'all'
  }
}

async function createNotification() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  creating.value = true
  try {
    const { error } = await supabase
      .from('notifications')
      .insert({
        title: form.value.title,
        body: form.value.body,
        image_url: form.value.image_url || null,
        link_url: form.value.link_url || null,
        target_audience: form.value.target_audience,
        sent_by: authStore.user.id,
        status: 'draft'
      })

    if (error) throw error

    snackbar.value = {
      show: true,
      text: 'Notifica creata con successo',
      color: 'success'
    }

    closeCreateDialog()
    await loadNotifications()
  } catch (error) {
    console.error('Error creating notification:', error)
    snackbar.value = {
      show: true,
      text: 'Errore nella creazione della notifica',
      color: 'error'
    }
  } finally {
    creating.value = false
  }
}

function viewNotification(notification) {
  selectedNotification.value = notification
  viewDialog.value = true
}

function deleteNotification(notification) {
  notificationToDelete.value = notification
  deleteDialog.value = true
}

async function confirmDelete() {
  if (!notificationToDelete.value) return

  try {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationToDelete.value.id)

    if (error) throw error

    snackbar.value = {
      show: true,
      text: 'Notifica eliminata con successo',
      color: 'success'
    }

    await loadNotifications()
  } catch (error) {
    console.error('Error deleting notification:', error)
    snackbar.value = {
      show: true,
      text: 'Errore nell\'eliminazione della notifica',
      color: 'error'
    }
  } finally {
    deleteDialog.value = false
    notificationToDelete.value = null
  }
}

function sendNotification(notification) {
  notificationToSend.value = notification
  sendDialog.value = true
}

async function confirmSend() {
  if (!notificationToSend.value) return

  sending.value = true
  try {
    // Chiama l'Edge Function per inviare la notifica
    const { data, error } = await supabase.functions.invoke('send-notification', {
      body: {
        notificationId: notificationToSend.value.id
      }
    })

    if (error) throw error

    snackbar.value = {
      show: true,
      text: 'Notifica inviata con successo',
      color: 'success'
    }

    await loadNotifications()
  } catch (error) {
    console.error('Error sending notification:', error)
    snackbar.value = {
      show: true,
      text: 'Errore nell\'invio della notifica: ' + error.message,
      color: 'error'
    }
  } finally {
    sending.value = false
    sendDialog.value = false
    notificationToSend.value = null
  }
}

function getAudienceColor(audience) {
  const colors = {
    all: 'primary',
    editor: 'info',
    admin: 'warning',
    sadmin: 'error'
  }
  return colors[audience] || 'grey'
}

function getAudienceLabel(audience) {
  const labels = {
    all: 'Tutti',
    editor: 'Editor',
    admin: 'Admin',
    sadmin: 'Super Admin'
  }
  return labels[audience] || audience
}

function getStatusColor(status) {
  const colors = {
    draft: 'grey',
    sending: 'info',
    sent: 'success',
    failed: 'error'
  }
  return colors[status] || 'grey'
}

function getStatusLabel(status) {
  const labels = {
    draft: 'Bozza',
    sending: 'In invio',
    sent: 'Inviata',
    failed: 'Fallita'
  }
  return labels[status] || status
}

function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}
</script>
