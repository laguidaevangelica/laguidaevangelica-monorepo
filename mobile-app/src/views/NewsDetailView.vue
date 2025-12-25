<template>
  <div class="news-detail-view">
    <div v-if="loading" class="loading-container">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <div v-else-if="news" class="news-content">
      <div v-if="news.featured_image" class="news-image">
        <v-img
          :src="getImageUrl(news.featured_image)"
          height="250"
          cover
        />
      </div>

      <div class="news-body">
        <h1 class="news-title">{{ news.title }}</h1>
        <div class="news-meta">
          <Icon icon="mdi:clock-outline" class="meta-icon" />
          <span>{{ formatDate(news.created_at) }}</span>
        </div>
        <div class="news-content-html" v-html="news.content" />
      </div>
    </div>

    <div v-else class="error-container">
      <Icon icon="mdi:alert-circle-outline" class="error-icon" />
      <p>News non trovata</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { supabase } from '@/lib/supabase'
import { Icon } from '@iconify/vue'

const route = useRoute()

const loading = ref(true)
const news = ref(null)

onMounted(async () => {
  await loadNews()
})

async function loadNews() {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('id', route.params.id)
      .eq('published', true)
      .single()

    if (error) throw error
    news.value = data
  } catch (error) {
    console.error('Error loading news:', error)
  } finally {
    loading.value = false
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
    month: 'long',
    year: 'numeric'
  }).format(date)
}
</script>

<style scoped>
.news-detail-view {
  min-height: 100vh;
  background: #f5f7fa;
}

.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 50vh;
  padding: 20px;
}

.error-icon {
  font-size: 64px;
  color: #e0e0e0;
  margin-bottom: 16px;
}

.news-content {
  background: white;
}

.news-image {
  width: 100%;
}

.news-body {
  padding: 20px;
}

.news-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 12px;
  line-height: 1.3;
}

.news-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #666;
  font-size: 0.875rem;
  margin-bottom: 24px;
}

.meta-icon {
  font-size: 16px;
}

.news-content-html {
  font-size: 1rem;
  line-height: 1.7;
  color: #333;
}

.news-content-html :deep(h1) {
  font-size: 1.75rem;
  font-weight: 700;
  margin: 24px 0 16px;
  color: #1a1a1a;
}

.news-content-html :deep(h2) {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 20px 0 12px;
  color: #1a1a1a;
}

.news-content-html :deep(h3) {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 16px 0 12px;
  color: #1a1a1a;
}

.news-content-html :deep(p) {
  margin-bottom: 16px;
}

.news-content-html :deep(ul),
.news-content-html :deep(ol) {
  margin-bottom: 16px;
  padding-left: 24px;
}

.news-content-html :deep(li) {
  margin-bottom: 8px;
}

.news-content-html :deep(strong) {
  font-weight: 700;
}

.news-content-html :deep(em) {
  font-style: italic;
}
</style>
