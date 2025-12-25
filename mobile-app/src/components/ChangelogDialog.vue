<template>
  <v-dialog
    v-model="isOpen"
    max-width="600"
    scrollable
  >
    <v-card>
      <v-card-title class="text-h6 bg-primary text-white d-flex align-center">
        <v-icon class="mr-2">mdi-history</v-icon>
        Novità & Modifiche
        <v-spacer></v-spacer>
        <v-btn
          icon="mdi-close"
          variant="text"
          size="small"
          color="white"
          @click="close"
        ></v-btn>
      </v-card-title>

      <v-divider></v-divider>

      <v-card-text class="pa-0" style="max-height: 500px;">
        <v-list v-if="!loading && changelog.length > 0">
          <template v-for="(version, index) in changelog" :key="version.version">
            <v-list-item class="pa-4">
              <div class="version-section">
                <!-- Header versione -->
                <div class="d-flex align-center mb-3">
                  <v-chip
                    color="primary"
                    variant="elevated"
                    size="small"
                    prepend-icon="mdi-tag"
                  >
                    v{{ version.version }}
                  </v-chip>
                  <span class="text-caption text-medium-emphasis ml-2">
                    {{ formatDate(version.date) }}
                  </span>
                </div>

                <!-- Features -->
                <div v-if="version.features && version.features.length > 0" class="mb-3">
                  <div class="d-flex align-center mb-2">
                    <v-icon size="small" color="success" class="mr-1">mdi-new-box</v-icon>
                    <span class="text-subtitle-2 font-weight-bold text-success">Nuove Funzionalità</span>
                  </div>
                  <ul class="changelog-list">
                    <li v-for="(feature, fIndex) in version.features" :key="fIndex" class="text-body-2 mb-1">
                      {{ feature }}
                    </li>
                  </ul>
                </div>

                <!-- Bugfixes -->
                <div v-if="version.bugfixes && version.bugfixes.length > 0">
                  <div class="d-flex align-center mb-2">
                    <v-icon size="small" color="info" class="mr-1">mdi-bug-check</v-icon>
                    <span class="text-subtitle-2 font-weight-bold text-info">Correzioni</span>
                  </div>
                  <ul class="changelog-list">
                    <li v-for="(bugfix, bIndex) in version.bugfixes" :key="bIndex" class="text-body-2 mb-1">
                      {{ bugfix }}
                    </li>
                  </ul>
                </div>
              </div>
            </v-list-item>

            <v-divider v-if="index < changelog.length - 1"></v-divider>
          </template>
        </v-list>

        <!-- Loading state -->
        <div v-else-if="loading" class="pa-8 text-center">
          <v-progress-circular
            indeterminate
            color="primary"
          ></v-progress-circular>
          <p class="text-caption text-medium-emphasis mt-3">Caricamento changelog...</p>
        </div>

        <!-- Error state -->
        <div v-else-if="error" class="pa-8 text-center">
          <v-icon size="48" color="error">mdi-alert-circle</v-icon>
          <p class="text-body-2 text-medium-emphasis mt-3">{{ error }}</p>
        </div>

        <!-- Empty state -->
        <div v-else class="pa-8 text-center">
          <v-icon size="48" color="grey">mdi-information-outline</v-icon>
          <p class="text-body-2 text-medium-emphasis mt-3">Nessuna modifica disponibile</p>
        </div>
      </v-card-text>

      <v-divider></v-divider>

      <v-card-actions class="pa-4">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          variant="text"
          @click="close"
        >
          Chiudi
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

const isOpen = ref(props.modelValue)
const changelog = ref([])
const loading = ref(false)
const error = ref(null)

// Watch per sincronizzare con v-model
watch(() => props.modelValue, (newValue) => {
  isOpen.value = newValue
  if (newValue) {
    loadChangelog()
  }
})

watch(isOpen, (newValue) => {
  emit('update:modelValue', newValue)
})

async function loadChangelog() {
  loading.value = true
  error.value = null

  try {
    const response = await fetch('/changelog.json')
    if (!response.ok) {
      throw new Error('Impossibile caricare il changelog')
    }

    const data = await response.json()
    changelog.value = data.versions || []
  } catch (err) {
    console.error('Error loading changelog:', err)
    error.value = 'Impossibile caricare le informazioni sulle modifiche'
  } finally {
    loading.value = false
  }
}

function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString('it-IT', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

function close() {
  isOpen.value = false
}
</script>

<style scoped>
.version-section {
  width: 100%;
}

.changelog-list {
  margin-left: 20px;
  padding-left: 0;
}

.changelog-list li {
  margin-bottom: 4px;
  color: rgba(0, 0, 0, 0.7);
}

.changelog-list li::marker {
  color: rgba(0, 0, 0, 0.4);
}
</style>
