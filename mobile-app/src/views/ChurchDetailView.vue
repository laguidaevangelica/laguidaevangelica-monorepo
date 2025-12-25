<template>
  <div class="church-detail-view">
    <!-- Close Button -->
    <div class="detail-header">
      <v-btn
        icon="mdi-close"
        variant="text"
        color="white"
        @click="handleClose"
        class="close-btn"
      ></v-btn>
    </div>

    <!-- Action Buttons (outside image) -->
    <div v-if="church" class="action-buttons">
      <v-btn
        :icon="isFavorite ? 'mdi-heart' : 'mdi-heart-outline'"
        :color="isFavorite ? 'error' : 'white'"
        variant="elevated"
        class="fav-btn-outside"
        @click="handleToggleFavorite"
      ></v-btn>
      <v-btn
        v-if="canEdit"
        icon="mdi-pencil"
        color="white"
        variant="elevated"
        class="edit-btn-outside"
        @click="$router.push(`/church/${church.ID}/edit`)"
      ></v-btn>
    </div>

    <div v-if="church" class="detail-content">
      <!-- Church Image -->
      <div class="church-hero">
        <div v-if="!hasChurchImage" class="church-placeholder">
          <Icon icon="material-symbols:church" class="church-placeholder-icon" />
          <div class="hero-overlay">
            <div class="hero-badge">Benvenuti a casa</div>
            <h1 class="hero-title">{{ church.NOME }}</h1>
          </div>
        </div>
        <v-img
          v-else
          :src="churchImage"
          height="280"
          cover
          gradient="to bottom, rgba(0,0,0,.1), rgba(0,0,0,.6)"
        >
          <div class="hero-overlay">
            <div class="hero-badge">Benvenuti a casa</div>
            <h1 class="hero-title">{{ church.NOME }}</h1>
          </div>
        </v-img>
      </div>

      <!-- Location Info -->
      <div class="info-section">
        <div class="location-card">
          <v-icon color="error" size="24" class="location-icon">mdi-map-marker</v-icon>
          <div class="location-details">
            <p class="location-address">{{ church.INDIRIZZO }}</p>
            <p class="location-city">{{ church.CITTA }}, {{ church.PROVINCIA }} - {{ church.REGIONE }}</p>
          </div>
        </div>

        <!-- Maps Button -->
        <v-btn
          color="primary"
          variant="flat"
          size="large"
          rounded="xl"
          block
          class="maps-btn"
          @click="openMaps"
        >
          <v-icon left>mdi-map</v-icon>
          Apri in Google Maps
        </v-btn>

        <!-- Additional Info Section -->
        <div v-if="metadata.length > 0" class="metadata-section">
          <h2 class="section-title">Informazioni Aggiuntive</h2>

          <div class="metadata-cards">
            <div
              v-for="meta in metadata"
              :key="meta.ID"
              class="metadata-card"
            >
              <h3 class="metadata-title">{{ meta.variables.VAR_NAME }}</h3>
              <p class="metadata-value">{{ meta.VAR_VALUE }}</p>
            </div>
          </div>
        </div>

        <!-- Contact Section -->
        <div v-if="hasContactInfo" class="contact-section">
          <h2 class="section-title">Contatti</h2>

          <div v-if="phoneNumber" class="contact-item">
            <h3 class="contact-label">Telefono</h3>
            <a :href="`tel:${phoneNumber}`" class="contact-link">
              <v-icon left size="20">mdi-phone</v-icon>
              {{ phoneNumber }}
            </a>
          </div>

          <div v-if="email" class="contact-item">
            <h3 class="contact-label">Email</h3>
            <a :href="`mailto:${email}`" class="contact-link">
              <v-icon left size="20">mdi-email</v-icon>
              {{ email }}
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-container">
      <v-progress-circular
        indeterminate
        color="primary"
        size="64"
      ></v-progress-circular>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useChurchesStore } from '@/stores/churches'
import { useAuthStore } from '@/stores/auth'
import { useFavoritesStore } from '@/stores/favorites'
import { supabase } from '@/lib/supabase'
import { Icon } from '@iconify/vue'

const route = useRoute()
const churchesStore = useChurchesStore()
const authStore = useAuthStore()
const favoritesStore = useFavoritesStore()

const church = ref(null)
const metadata = ref([])
const loading = ref(false)

const hasChurchImage = computed(() => {
  const imageMeta = metadata.value.find(m => m.VAR_ID === 4)
  return imageMeta && imageMeta.VAR_VALUE && imageMeta.VAR_VALUE.trim() !== ''
})

const churchImage = computed(() => {
  // Check for image in metadata (VAR_ID = 4)
  const imageMeta = metadata.value.find(m => m.VAR_ID === 4)
  if (imageMeta && imageMeta.VAR_VALUE) {
    // Get public URL from Supabase Storage
    const { data } = supabase.storage
      .from('churchimages')
      .getPublicUrl(imageMeta.VAR_VALUE)
    return data.publicUrl
  }
  return ''
})

const canEdit = computed(() => {
  return authStore.canEditChurch(church.value)
})

const phoneNumber = computed(() => {
  const phoneMeta = metadata.value.find(m =>
    m.variables?.VAR_NAME?.toLowerCase().includes('telefono') ||
    m.variables?.VAR_NAME?.toLowerCase().includes('phone')
  )
  return phoneMeta?.VAR_VALUE || null
})

const email = computed(() => {
  const emailMeta = metadata.value.find(m =>
    m.variables?.VAR_NAME?.toLowerCase().includes('email') ||
    m.variables?.VAR_NAME?.toLowerCase().includes('e-mail')
  )
  return emailMeta?.VAR_VALUE || null
})

const hasContactInfo = computed(() => {
  return phoneNumber.value || email.value
})

const isFavorite = computed(() => {
  return church.value ? favoritesStore.isFavorite(church.value.ID) : false
})

onMounted(async () => {
  await loadChurch()
  await favoritesStore.loadFavorites()
})

async function loadChurch() {
  loading.value = true
  try {
    const id = route.params.id
    church.value = await churchesStore.getChurchById(id)
    metadata.value = await churchesStore.getChurchMetadata(id)
  } catch (error) {
    console.error('Error loading church:', error)
  } finally {
    loading.value = false
  }
}

async function handleToggleFavorite() {
  if (!church.value) return
  await favoritesStore.toggleFavorite(church.value)
}

function handleClose() {
  // Go back to previous page, which will maintain the router state
  // This preserves the search results and filters
  window.history.back()
}

function openMaps() {
  if (church.value) {
    const address = encodeURIComponent(
      `${church.value.INDIRIZZO}, ${church.value.CITTA}, ${church.value.PROVINCIA}`
    )
    window.open(`https://www.google.com/maps/search/?api=1&query=${address}`, '_blank')
  }
}
</script>

<style scoped>
.church-detail-view {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f5f7fa;
}

/* Header with Close Button */
.detail-header {
  position: fixed;
  top: 72px;
  right: 16px;
  z-index: 100;
  pointer-events: none;
}

.close-btn {
  background: rgba(0, 0, 0, 0.7) !important;
  backdrop-filter: blur(10px);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.4);
  pointer-events: auto;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: rgba(0, 0, 0, 0.9) !important;
  transform: scale(1.1);
}

/* Action Buttons (outside image) */
.action-buttons {
  position: absolute;
  top: 240px;
  right: 16px;
  z-index: 11;
  display: flex;
  gap: 8px;
}

.fav-btn-outside,
.edit-btn-outside {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

/* Content */
.detail-content {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

/* Church Hero */
.church-hero {
  position: relative;
}

.church-placeholder {
  position: relative;
  height: 280px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.church-placeholder-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 120px;
  color: rgba(255, 255, 255, 0.3);
}

.hero-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  z-index: 1;
}

.hero-badge {
  background: rgba(255, 255, 255, 0.95);
  color: #667eea;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
}

.hero-title {
  color: white;
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  line-height: 1.2;
}

/* Info Section */
.info-section {
  padding: 20px;
}

.location-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-bottom: 16px;
}

.location-icon {
  flex-shrink: 0;
}

.location-details {
  flex: 1;
}

.location-address {
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 4px 0;
}

.location-city {
  font-size: 0.875rem;
  color: #666;
  margin: 0;
}

/* Maps Button */
.maps-btn {
  margin-bottom: 24px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

/* Section Title */
.section-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 16px 0;
}

/* Metadata Section */
.metadata-section {
  margin-bottom: 24px;
}

.metadata-cards {
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.metadata-card {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.metadata-card:last-child {
  border-bottom: none;
}

.metadata-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #666;
  margin: 0 0 4px 0;
}

.metadata-value {
  font-size: 1rem;
  color: #1a1a1a;
  margin: 0;
}

/* Contact Section */
.contact-section {
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 20px;
}

.contact-item {
  margin-bottom: 16px;
}

.contact-item:last-child {
  margin-bottom: 0;
}

.contact-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #666;
  margin: 0 0 8px 0;
}

.contact-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 12px;
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
}

.contact-link:hover {
  background: #667eea;
  color: white;
}

/* Loading */
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}
</style>
