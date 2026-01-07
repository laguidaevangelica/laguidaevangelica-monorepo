<template>
  <div class="home-view">
    <!-- Search Section -->
    <div class="search-header">
      <v-text-field
        v-model="searchQuery"
        placeholder="Cerca chiesa per nome o città..."
        prepend-inner-icon="mdi-magnify"
        variant="solo"
        rounded="pill"
        hide-details
        class="search-input"
        @keyup.enter="performSearch"
        @click="goToSearch"
      ></v-text-field>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions">
      <div class="action-card action-card-large" @click="performSearch">
        <Icon icon="material-symbols:search" class="action-icon-large" />
        <span class="action-label">Cerca</span>
      </div>

      <div class="action-card action-card-small" :class="{ 'loading': loadingLocation }" @click="searchNearMe">
        <v-progress-circular
          v-if="loadingLocation"
          indeterminate
          color="#fb8c00"
          size="32"
        ></v-progress-circular>
        <Icon v-else icon="material-symbols:location-on" class="action-icon-small" />
        <span class="action-label-small">{{ loadingLocation ? 'Caricamento...' : 'Vicino' }}</span>
      </div>

      <div class="action-card action-card-small" @click="goToFavorites">
        <Icon icon="material-symbols:favorite" class="action-icon-small" />
        <span class="action-label-small">Preferiti</span>
      </div>
    </div>

    <!-- Recent Churches Section -->
    <div class="content-section">
      <div class="section-header">
        <h2 class="section-title">Chiese Recenti</h2>
        <Icon v-if="recentChurches.length > 2" icon="mdi:chevron-right" class="chevron-icon" />
      </div>

      <div v-if="recentChurches.length > 0" class="recent-churches-container">
        <div
          v-for="church in recentChurches.slice(0, 5)"
          :key="church.ID"
          class="recent-church-card"
          @click="goToChurch(church.ID)"
        >
          <div class="church-card-image">
            <div v-if="!churchImages[church.ID]" class="church-card-placeholder">
              <Icon icon="material-symbols:church" class="church-card-placeholder-icon" />
              <div class="church-card-overlay">
                <span class="church-card-title marquee-text">
                  <span class="marquee-content">{{ church.NOME }}</span>
                </span>
              </div>
            </div>
            <v-img
              v-else
              :src="getChurchImage(church)"
              height="100"
              cover
              gradient="to bottom, rgba(0,0,0,.1), rgba(0,0,0,.5)"
            >
              <div class="church-card-overlay">
                <span class="church-card-title marquee-text">
                  <span class="marquee-content">{{ church.NOME }}</span>
                </span>
              </div>
            </v-img>
          </div>
        </div>
      </div>

      <div v-else class="empty-recent">
        <Icon icon="material-symbols:church-outline" class="empty-icon" />
        <p class="empty-text">Nessuna chiesa visitata di recente</p>
      </div>
    </div>

    <!-- News Section -->
    <div class="content-section">
      <div class="section-header">
        <h2 class="section-title">News</h2>
      </div>

      <div v-if="newsList.length > 0" class="news-container" @scroll="handleNewsScroll" ref="newsContainer">
        <div
          v-for="newsItem in newsList"
          :key="newsItem.id"
          class="news-card"
          @click="goToNews(newsItem.id)"
        >
          <div class="news-card-image">
            <div v-if="!newsItem.featured_image" class="news-card-placeholder">
              <Icon icon="mdi:newspaper-variant-outline" class="news-card-placeholder-icon" />
              <div class="news-card-overlay">
                <h3 class="news-card-title">{{ newsItem.title }}</h3>
                <div class="news-card-meta">
                  <Icon icon="mdi:clock-outline" class="meta-icon" />
                  <span>{{ formatDate(newsItem.created_at) }}</span>
                </div>
              </div>
            </div>
            <v-img
              v-else
              :src="getNewsImage(newsItem.featured_image)"
              height="140"
              cover
              gradient="to bottom, rgba(0,0,0,.3), rgba(0,0,0,.7)"
            >
              <div class="news-card-overlay">
                <h3 class="news-card-title">{{ newsItem.title }}</h3>
                <div class="news-card-meta">
                  <Icon icon="mdi:clock-outline" class="meta-icon" />
                  <span>{{ formatDate(newsItem.created_at) }}</span>
                </div>
              </div>
            </v-img>
          </div>
        </div>
        <div v-if="loadingMoreNews" class="loading-more">
          <v-progress-circular indeterminate color="#667eea" size="32"></v-progress-circular>
        </div>
      </div>

      <div v-else class="empty-news">
        <Icon icon="mdi:newspaper-variant-outline" class="empty-icon" />
        <p class="empty-text">Nessuna news disponibile</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useChurchesStore } from '@/stores/churches'
import { supabase } from '@/lib/supabase'
import { Icon } from '@iconify/vue'

const router = useRouter()
const churchesStore = useChurchesStore()

const searchQuery = ref('')
const recentChurches = ref([])
const churchImages = ref({})
const newsList = ref([])
const newsContainer = ref(null)
const loadingMoreNews = ref(false)
const loadingLocation = ref(false)
const newsPage = ref(0)
const newsPageSize = ref(5)
const hasMoreNews = ref(true)

onMounted(async () => {
  loadRecentChurches()
  await loadChurchImages()
  await loadNews()
  await nextTick()
  setupMarquee()
})

function setupMarquee() {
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
}

function loadRecentChurches() {
  const recent = localStorage.getItem('recentChurches')
  if (recent) {
    recentChurches.value = JSON.parse(recent).slice(0, 5)
  }
}

async function loadChurchImages() {
  // Load images for recent churches
  for (const church of recentChurches.value) {
    const metadata = await churchesStore.getChurchMetadata(church.ID)
    const imageMeta = metadata.find(m => m.VAR_ID === 4)
    if (imageMeta && imageMeta.VAR_VALUE) {
      churchImages.value[church.ID] = imageMeta.VAR_VALUE
    }
  }
}

function goToSearch() {
  router.push('/search')
}

function performSearch() {
  if (searchQuery.value.trim()) {
    router.push({
      name: 'Search',
      query: { q: searchQuery.value }
    })
  } else {
    router.push('/search')
  }
}

async function searchNearMe() {
  if (loadingLocation.value) return // Prevent multiple clicks

  loadingLocation.value = true
  try {
    await churchesStore.requestUserLocation()
    router.push({
      name: 'Search',
      query: { location: 'current' }
    })
  } catch (error) {
    console.error('Error getting location:', error)
    alert('Impossibile ottenere la posizione. Verifica le impostazioni del browser.')
    loadingLocation.value = false // Reset only on error
  }
}

function goToFavorites() {
  router.push('/favorites')
}

function goToChurch(id) {
  router.push(`/church/${id}`)
}

function goToNews(id) {
  router.push(`/news/${id}`)
}

function getChurchImage(church) {
  // Check if we have loaded image from metadata
  if (churchImages.value[church.ID]) {
    // Get public URL from Supabase Storage
    const { data } = supabase.storage
      .from('churchimages')
      .getPublicUrl(churchImages.value[church.ID])
    return data.publicUrl
  }
  // This should never be reached as we check for churchImages existence in template
  return ''
}

async function loadNews(reset = true) {
  try {
    if (reset) {
      newsPage.value = 0
      newsList.value = []
      hasMoreNews.value = true
    }

    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .range(newsPage.value * newsPageSize.value, (newsPage.value + 1) * newsPageSize.value - 1)

    if (error) throw error

    if (data && data.length > 0) {
      newsList.value = [...newsList.value, ...data]
      newsPage.value++

      // Check if there are more news to load
      if (data.length < newsPageSize.value) {
        hasMoreNews.value = false
      }
    } else {
      hasMoreNews.value = false
    }
  } catch (error) {
    console.error('Error loading news:', error)
    if (reset) {
      newsList.value = []
    }
  }
}

async function handleNewsScroll(event) {
  if (loadingMoreNews.value || !hasMoreNews.value) return

  const container = event.target
  const scrollPosition = container.scrollTop + container.clientHeight
  const scrollHeight = container.scrollHeight

  // Load more when user scrolls to 80% of the content
  if (scrollPosition >= scrollHeight * 0.8) {
    loadingMoreNews.value = true
    await loadNews(false)
    loadingMoreNews.value = false
  }
}

function getNewsImage(path) {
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
    month: 'short',
    year: 'numeric'
  }).format(date)
}
</script>

<style scoped>
.home-view {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background: #f5f7fa;
}

/* Search Header */
.search-header {
  padding: 16px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.search-input {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

/* Quick Actions */
.quick-actions {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  background: white;
}

.action-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.action-card-large {
  flex: 1.5;
  padding: 16px 12px;
}

.action-card-small {
  flex: 1;
  padding: 12px 8px;
}

.action-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.12);
}

.action-card:active {
  transform: scale(0.95);
}

.action-card.loading {
  pointer-events: none;
  opacity: 0.7;
}

.action-icon-large {
  font-size: 40px;
  color: #667eea;
}

.action-icon-small {
  font-size: 32px;
  color: #667eea;
}

.action-card-small:nth-child(2) .action-icon-small {
  color: #fb8c00;
}

.action-card-small:nth-child(3) .action-icon-small {
  color: #f44336;
}

.action-label {
  margin-top: 6px;
  font-size: 0.875rem;
  font-weight: 600;
  color: #1a1a1a;
}

.action-label-small {
  margin-top: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #1a1a1a;
}

/* Content Section */
.content-section {
  flex: 1;
  padding: 16px;
  max-height: 200px;
}

.content-section + .content-section {
  padding-top: 0;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.section-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
}

.chevron-icon {
  font-size: 20px;
  color: #667eea;
}

/* Recent Churches Cards */
.recent-churches-container {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  margin-bottom: 8px;
  padding-bottom: 6px;
  -webkit-overflow-scrolling: touch;
  scroll-snap-type: x mandatory;
}

.recent-churches-container::-webkit-scrollbar {
  height: 3px;
}

.recent-churches-container::-webkit-scrollbar-thumb {
  background: rgba(102, 126, 234, 0.3);
  border-radius: 2px;
}

.recent-church-card {
  flex: 0 0 calc(50% - 5px);
  min-width: 150px;
  cursor: pointer;
  transition: transform 0.3s ease;
  scroll-snap-align: start;
}

.recent-church-card:hover {
  transform: scale(1.03);
}

.church-card-image {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.12);
}

.church-card-placeholder {
  position: relative;
  height: 100px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.church-card-placeholder-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 60px;
  color: rgba(255, 255, 255, 0.3);
}

.church-card-overlay {
  height: 100%;
  display: flex;
  align-items: flex-end;
  padding: 10px;
  position: relative;
  z-index: 1;
}

.church-card-title {
  color: white;
  font-size: 0.875rem;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
  line-height: 1.2;
  display: block;
  width: 100%;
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
    transform: translateX(calc(-100% + var(--container-width, 150px)));
  }
  100% {
    transform: translateX(0%);
  }
}

/* Empty State */
.empty-recent {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 64px;
  color: #e0e0e0;
}

.empty-text {
  margin-top: 12px;
  color: #999;
  font-size: 0.875rem;
}

/* News Section */
.news-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 500px;
  overflow-y: auto;
  padding-right: 4px;
  -webkit-overflow-scrolling: touch;
}

.news-container::-webkit-scrollbar {
  width: 4px;
}

.news-container::-webkit-scrollbar-track {
  background: rgba(102, 126, 234, 0.1);
  border-radius: 2px;
}

.news-container::-webkit-scrollbar-thumb {
  background: rgba(102, 126, 234, 0.4);
  border-radius: 2px;
}

.news-container::-webkit-scrollbar-thumb:hover {
  background: rgba(102, 126, 234, 0.6);
}

.loading-more {
  display: flex;
  justify-content: center;
  padding: 16px;
}

.news-card {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.12);
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.news-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.news-card-image {
  width: 100%;
  height: 140px;
  position: relative;
}

.news-card-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.news-card-placeholder-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 60px;
  color: rgba(255, 255, 255, 0.3);
  z-index: 0;
}

.news-card-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.news-card-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: white;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
  margin: 0;
}

.news-card-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  color: rgba(255, 255, 255, 0.95);
  font-size: 0.875rem;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
}

.meta-icon {
  font-size: 16px;
}

.empty-news {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
}
</style>
