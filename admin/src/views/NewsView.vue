<template>
  <div>
    <v-row class="mb-4">
      <v-col>
        <div class="d-flex align-center justify-space-between">
          <div>
            <h1 class="text-h4 mb-2">Gestione News</h1>
            <p class="text-medium-emphasis">Gestisci le news del blog</p>
          </div>
          <v-btn
            color="primary"
            prepend-icon="mdi-plus"
            @click="createNews"
          >
            Nuova News
          </v-btn>
        </div>
      </v-col>
    </v-row>

    <v-card>
      <v-card-text>
        <v-data-table
          :headers="headers"
          :items="newsList"
          :loading="loading"
          :items-per-page="10"
        >
          <template #item.featured_image="{ item }">
            <v-img
              v-if="item.featured_image"
              :src="getImageUrl(item.featured_image)"
              width="80"
              height="60"
              cover
              class="my-2"
            />
            <v-icon v-else color="grey">mdi-image-off</v-icon>
          </template>

          <template #item.published="{ item }">
            <v-chip
              :color="item.published ? 'success' : 'warning'"
              size="small"
            >
              {{ item.published ? 'Pubblicata' : 'Bozza' }}
            </v-chip>
          </template>

          <template #item.created_at="{ item }">
            {{ formatDate(item.created_at) }}
          </template>

          <template #item.actions="{ item }">
            <v-btn
              icon="mdi-pencil"
              variant="text"
              size="small"
              @click="editNews(item)"
            />
            <v-btn
              icon="mdi-delete"
              variant="text"
              size="small"
              color="error"
              @click="deleteNews(item)"
            />
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <v-dialog v-model="deleteDialog" max-width="500">
      <v-card>
        <v-card-title>Conferma Eliminazione</v-card-title>
        <v-card-text>
          Sei sicuro di voler eliminare questa news? L'operazione non può essere annullata.
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="deleteDialog = false">Annulla</v-btn>
          <v-btn color="error" @click="confirmDelete">Elimina</v-btn>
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
import { useRouter } from 'vue-router'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(false)
const newsList = ref([])
const deleteDialog = ref(false)
const newsToDelete = ref(null)
const snackbar = ref({
  show: false,
  text: '',
  color: 'success'
})

const headers = [
  { title: 'Immagine', key: 'featured_image', sortable: false },
  { title: 'Titolo', key: 'title' },
  { title: 'Stato', key: 'published' },
  { title: 'Data Creazione', key: 'created_at' },
  { title: 'Azioni', key: 'actions', sortable: false, align: 'end' }
]

onMounted(() => {
  loadNews()
})

async function loadNews() {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    newsList.value = data || []
  } catch (error) {
    console.error('Error loading news:', error)
    snackbar.value = {
      show: true,
      text: 'Errore nel caricamento delle news',
      color: 'error'
    }
  } finally {
    loading.value = false
  }
}

function createNews() {
  router.push('/news/new')
}

function editNews(news) {
  router.push(`/news/${news.id}/edit`)
}

function deleteNews(news) {
  newsToDelete.value = news
  deleteDialog.value = true
}

async function confirmDelete() {
  if (!newsToDelete.value) return

  try {
    const newsId = newsToDelete.value.id

    // Delete featured image from storage if exists
    if (newsToDelete.value.featured_image) {
      console.log('Deleting image:', newsToDelete.value.featured_image)
      const { error: imageError } = await supabase.storage
        .from('newsimages')
        .remove([newsToDelete.value.featured_image])

      if (imageError) {
        console.warn('Error deleting image:', imageError)
        // Continue anyway to delete the news record
      } else {
        console.log('Image deleted successfully')
      }
    }

    // Delete news from database
    const { error } = await supabase
      .from('news')
      .delete()
      .eq('id', newsId)

    if (error) throw error

    console.log('News deleted successfully')

    snackbar.value = {
      show: true,
      text: 'News eliminata con successo',
      color: 'success'
    }

    await loadNews()
  } catch (error) {
    console.error('Error deleting news:', error)
    snackbar.value = {
      show: true,
      text: 'Errore nell\'eliminazione della news',
      color: 'error'
    }
  } finally {
    deleteDialog.value = false
    newsToDelete.value = null
  }
}

function getImageUrl(path) {
  if (!path) return ''
  const { data } = supabase.storage
    .from('newsimages')
    .getPublicUrl(path)
  return data.publicUrl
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
