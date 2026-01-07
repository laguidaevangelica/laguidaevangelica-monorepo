<template>
  <div class="search-view">
    <!-- Back Button (if not from home) -->
    <div v-if="showBackButton" class="search-back-btn">
      <v-btn
        icon="mdi-arrow-left"
        variant="text"
        color="white"
        @click="$router.back()"
      ></v-btn>
    </div>

    <!-- Search Form -->
    <div class="search-section">
      <div class="search-form">
        <v-text-field
          v-model="searchForm.text"
          label="Cerca per nome o località"
          prepend-inner-icon="mdi-magnify"
          variant="solo"
          rounded
          clearable
          hide-details
          class="search-input elevation-2"
          @keyup.enter="search"
        ></v-text-field>

        <v-expand-transition>
          <div v-if="showAdvanced" class="advanced-filters mt-4">
            <v-text-field
              v-model="searchForm.regione"
              label="Regione"
              variant="outlined"
              rounded
              density="compact"
              clearable
              hide-details
              class="mb-2"
            ></v-text-field>

            <v-text-field
              v-model="searchForm.provincia"
              label="Provincia"
              variant="outlined"
              rounded
              density="compact"
              clearable
              hide-details
              class="mb-2"
            ></v-text-field>

            <v-text-field
              v-model="searchForm.citta"
              label="Città"
              variant="outlined"
              rounded
              density="compact"
              clearable
              hide-details
            ></v-text-field>
          </div>
        </v-expand-transition>

        <div class="search-actions mt-3">
          <v-btn
            variant="text"
            size="small"
            @click="showAdvanced = !showAdvanced"
          >
            <v-icon left>{{ showAdvanced ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
            Filtri avanzati
          </v-btn>

          <v-btn
            color="primary"
            variant="elevated"
            rounded
            size="large"
            :loading="churchesStore.loading"
            @click="search"
            class="search-btn"
          >
            <v-icon left>mdi-magnify</v-icon>
            Cerca
          </v-btn>
        </div>
      </div>
    </div>

    <!-- Search Radius Slider (shown only for location search) -->
    <div v-if="isLocationSearch" class="radius-section">
      <div class="radius-control">
        <div class="d-flex align-center justify-space-between mb-2">
          <span class="text-subtitle-2 font-weight-bold">Raggio di ricerca</span>
          <v-chip color="primary" size="small" variant="flat">
            {{ searchRadius }} km
          </v-chip>
        </div>
        <v-slider
          v-model="searchRadius"
          :min="5"
          :max="100"
          :step="5"
          thumb-label
          color="primary"
          @update:model-value="debouncedSearch"
          :disabled="churchesStore.loading"
        >
          <template v-slot:append>
            <v-icon>mdi-map-marker-radius</v-icon>
          </template>
        </v-slider>
        <div v-if="churchesStore.loading" class="text-center mt-2">
          <v-progress-linear indeterminate color="primary"></v-progress-linear>
          <p class="text-caption text-medium-emphasis mt-1">
            Ricerca in corso... (può richiedere fino a 20 secondi)
          </p>
        </div>
      </div>
    </div>

    <!-- Results Section with fixed scrolling -->
    <div v-if="searched" class="results-section">
      <div class="results-header">
        <h2 class="results-title">{{ searchTitle }}</h2>
        <v-chip color="primary" variant="flat" class="results-count">
          {{ results.length }}
        </v-chip>
      </div>

      <div class="results-list-container">
        <v-list v-if="results.length > 0" class="results-list">
          <v-list-item
            v-for="church in results"
            :key="church.ID"
            @click="goToChurch(church)"
            class="church-item"
            rounded="lg"
          >
            <template v-slot:prepend>
              <v-avatar color="primary" size="56" class="church-avatar">
                <v-icon color="white" size="32">mdi-church</v-icon>
              </v-avatar>
            </template>

            <v-list-item-title class="church-name marquee-text">
              <span class="marquee-content">{{ church.NOME }}</span>
            </v-list-item-title>
            <v-list-item-subtitle class="church-address">
              <v-icon size="small" class="mr-1">mdi-map-marker</v-icon>
              {{ church.INDIRIZZO }}
            </v-list-item-subtitle>
            <v-list-item-subtitle class="church-location">
              {{ church.CITTA }}, {{ church.PROVINCIA }} - {{ church.REGIONE }}
            </v-list-item-subtitle>

            <template v-slot:append>
              <v-btn
                icon="mdi-chevron-right"
                variant="text"
                color="primary"
              ></v-btn>
            </template>
          </v-list-item>
        </v-list>

        <div v-else class="empty-state">
          <Icon icon="material-symbols:church-outline" class="empty-state-icon" />
          <h3 class="empty-title">Nessuna chiesa trovata</h3>
          <p class="empty-subtitle">
            {{ isLocationSearch
              ? 'Prova ad aumentare il raggio di ricerca usando lo slider sopra'
              : 'Prova a modificare i criteri di ricerca' }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick, watch, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useChurchesStore } from '@/stores/churches'
import { useSearchCacheStore } from '@/stores/searchCache'
import { Icon } from '@iconify/vue'

const router = useRouter()
const route = useRoute()
const churchesStore = useChurchesStore()
const searchCacheStore = useSearchCacheStore()

const searchForm = ref({
  text: '',
  regione: '',
  provincia: '',
  citta: ''
})

const results = ref([])
const searched = ref(false)
const showAdvanced = ref(false)
const showBackButton = ref(false)
const resultsContainer = ref(null)
const isLocationSearch = ref(false)
const searchRadius = ref(20) // Default radius in km
const debounceTimer = ref(null)

const searchTitle = computed(() => {
  return isLocationSearch.value ? 'Chiese nelle vicinanze' : 'Risultati'
})

// Debounced search function for slider
function debouncedSearch() {
  if (debounceTimer.value) {
    clearTimeout(debounceTimer.value)
  }
  debounceTimer.value = setTimeout(() => {
    if (isLocationSearch.value) {
      searchNearLocation()
    }
  }, 500)
}

onMounted(async () => {
  // Check if we have cached search results
  if (searchCacheStore.hasCachedSearch()) {
    const cache = searchCacheStore.getCache()
    searchForm.value = cache.form
    results.value = cache.results
    searched.value = true

    // Restore scroll position
    nextTick(() => {
      const container = document.querySelector('.results-list-container')
      if (container && cache.scrollPosition) {
        container.scrollTop = cache.scrollPosition
      }
      setupMarquee()
    })
    return
  }

  // Show back button if navigated from another page (not directly accessing search)
  showBackButton.value = window.history.length > 1 && route.query.q

  if (route.query.q) {
    searchForm.value.text = route.query.q
    await search()
  } else if (route.query.location === 'current') {
    // Search by user's current location
    if (churchesStore.userLocation) {
      await searchNearLocation()
    } else {
      // Location not available, go back to home
      alert('Impossibile ottenere la posizione. Verifica le impostazioni del browser.')
      router.push('/')
    }
  }
})

onBeforeUnmount(() => {
  // Save scroll position before leaving
  const container = document.querySelector('.results-list-container')
  if (container && results.value.length > 0) {
    searchCacheStore.saveSearch(searchForm.value, results.value, container.scrollTop)
  }
})

// Watch for text input changes and auto-search when >= 3 characters
watch(() => searchForm.value.text, (newValue) => {
  if (newValue && newValue.trim().length >= 3) {
    search()
  } else if (!newValue || newValue.trim().length === 0) {
    // Clear results if search is cleared
    results.value = []
    searched.value = false
  }
})

function setupMarquee() {
  nextTick(() => {
    const marqueeTexts = document.querySelectorAll('.marquee-text')
    marqueeTexts.forEach(element => {
      const content = element.querySelector('.marquee-content')
      if (content) {
        const containerWidth = element.offsetWidth
        const contentWidth = content.offsetWidth

        // Only animate if content is wider than container
        if (contentWidth > containerWidth) {
          element.style.setProperty('--container-width', `${containerWidth}px`)
        } else {
          // Disable animation if content fits
          content.style.animation = 'none'
        }
      }
    })
  })
}

async function search() {
  try {
    isLocationSearch.value = false
    const data = await churchesStore.searchChurches(searchForm.value)
    results.value = data || []
    searched.value = true

    // Save to cache
    searchCacheStore.saveSearch(searchForm.value, results.value, 0)

    setupMarquee()
  } catch (error) {
    console.error('Error searching:', error)
  }
}

async function searchNearLocation() {
  try {
    isLocationSearch.value = true
    const data = await churchesStore.searchChurches({
      ...searchForm.value,
      nearLocation: true,
      radius: searchRadius.value
    })
    results.value = data || []
    searched.value = true

    // Save to cache
    searchCacheStore.saveSearch(searchForm.value, results.value, 0)

    // Show message if no results found
    if (results.value.length === 0) {
      await nextTick()
      // The empty state will be shown automatically by the template
    }

    setupMarquee()
  } catch (error) {
    console.error('Error searching by location:', error)
    // Reset states on error
    isLocationSearch.value = false
    searched.value = false
    alert('Errore durante la ricerca per posizione. Riprova o aumenta il raggio di ricerca.')
    router.push('/')
  }
}

function goToChurch(church) {
  // Save to recent
  saveToRecent(church)
  router.push(`/church/${church.ID}`)
}

function saveToRecent(church) {
  let recent = []
  const stored = localStorage.getItem('recentChurches')
  if (stored) {
    recent = JSON.parse(stored)
  }

  // Remove if already exists
  recent = recent.filter(c => c.ID !== church.ID)

  // Add to beginning
  recent.unshift(church)

  // Keep only last 5
  recent = recent.slice(0, 5)

  localStorage.setItem('recentChurches', JSON.stringify(recent))
}
</script>

<style scoped>
.search-view {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Back Button */
.search-back-btn {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 20;
}

.search-back-btn .v-btn {
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
}

/* Search Section */
.search-section {
  flex-shrink: 0;
  padding: 20px 16px;
  background: #F8B022;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  position: relative;
}

/* Radius Section */
.radius-section {
  flex-shrink: 0;
  padding: 16px 20px;
  background: white;
  border-bottom: 1px solid #e0e0e0;
}

.radius-control {
  max-width: 600px;
  margin: 0 auto;
}

.search-form {
  max-width: 600px;
  margin: 0 auto;
}

.search-input {
  background: white;
  border-radius: 28px;
}

.advanced-filters {
  background: rgba(255, 255, 255, 0.95);
  padding: 16px;
  border-radius: 16px;
}

.search-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.search-actions .v-btn:first-child {
  color: white;
}

.search-btn {
  flex: 1;
  max-width: 200px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

/* Results Section */
.results-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f5f7fa;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: white;
  border-bottom: 1px solid #e0e0e0;
  flex-shrink: 0;
}

.results-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.results-count {
  font-weight: 600;
  font-size: 0.875rem;
}

/* Results List with controlled scrolling */
.results-list-container {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
}

.results-list {
  background: transparent;
  padding: 8px;
}

/* Church Item Styling */
.church-item {
  background: white;
  margin-bottom: 12px;
  border-radius: 16px !important;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 12px 16px;
}

.church-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.12);
}

.church-item:active {
  transform: scale(0.98);
}

.church-avatar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.church-name {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.church-address,
.church-location {
  font-size: 0.875rem;
  color: #666;
  line-height: 1.4;
}

/* Marquee animation for long text */
.marquee-text {
  overflow: hidden;
  white-space: nowrap;
  display: block;
  position: relative;
}

.marquee-content {
  display: inline-block;
  animation: marquee 6s ease-in-out infinite;
  animation-delay: 1s;
}

@keyframes marquee {
  0%, 15% {
    transform: translateX(0%);
  }
  50%, 65% {
    transform: translateX(calc(-100% + var(--container-width, 200px)));
  }
  100% {
    transform: translateX(0%);
  }
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-state-icon {
  font-size: 80px;
  color: #e0e0e0;
}

.empty-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #666;
  margin: 16px 0 8px;
}

.empty-subtitle {
  font-size: 0.875rem;
  color: #999;
  margin: 0;
}

/* Custom scrollbar styling */
.results-list-container::-webkit-scrollbar {
  width: 6px;
}

.results-list-container::-webkit-scrollbar-track {
  background: transparent;
}

.results-list-container::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}

.results-list-container::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.3);
}
</style>
