<template>
  <v-app>
    <v-app-bar
      v-if="!hideAppBar"
      elevation="0"
      class="app-bar-gradient"
      height="64"
    >
      <v-app-bar-nav-icon
        color="white"
        @click="drawer = !drawer"
      ></v-app-bar-nav-icon>

      <v-toolbar-title class="app-title">
        La Guida Evangelica
      </v-toolbar-title>

      <v-spacer></v-spacer>

      <v-btn
        v-if="showInstallButton"
        icon="mdi-download"
        color="white"
        @click="installPWA"
        title="Installa App"
      ></v-btn>

      <v-btn
        v-if="!authStore.isAuthenticated"
        icon="mdi-login"
        color="white"
        @click="$router.push('/login')"
      ></v-btn>

      <v-avatar
        v-else
        size="40"
        @click="profileMenu = !profileMenu"
        style="cursor: pointer;"
      >
        <v-img
          v-if="authStore.user?.user_metadata?.avatar_url"
          :src="authStore.user.user_metadata.avatar_url"
          alt="Profile"
        ></v-img>
        <v-icon v-else color="white">mdi-account-circle</v-icon>
      </v-avatar>
    </v-app-bar>

    <v-navigation-drawer
      v-model="drawer"
      temporary
    >
      <v-list density="compact" nav>
        <v-list-item
          prepend-icon="mdi-home"
          title="Home"
          value="home"
          @click="$router.push('/')"
        ></v-list-item>

        <v-list-item
          prepend-icon="mdi-magnify"
          title="Cerca"
          value="search"
          @click="$router.push('/search')"
        ></v-list-item>

        <v-divider v-if="authStore.isAuthenticated" class="my-2"></v-divider>

        <v-list-item
          v-if="authStore.isAuthenticated"
          prepend-icon="mdi-church"
          title="Le mie chiese"
          value="my-churches"
          @click="$router.push('/my-churches')"
        ></v-list-item>

        <v-divider class="my-2"></v-divider>

        <v-list-item
          prepend-icon="mdi-email"
          title="Contatti"
          value="contacts"
          @click="$router.push('/contacts')"
        ></v-list-item>

        <v-list-item
          prepend-icon="mdi-gift"
          title="Dona"
          value="donate"
          @click="$router.push('/donate')"
        ></v-list-item>

        <v-list-item
          prepend-icon="mdi-link-variant"
          title="Link Utili"
          value="links"
          @click="$router.push('/links')"
        ></v-list-item>

        <v-list-item
          prepend-icon="mdi-share-variant"
          title="Condividi App"
          value="share"
          @click="shareApp"
        ></v-list-item>

        <v-divider v-if="authStore.isAuthenticated" class="my-2"></v-divider>

        <v-list-item
          v-if="authStore.isAuthenticated"
          prepend-icon="mdi-logout"
          title="Logout"
          value="logout"
          @click="handleLogout"
        ></v-list-item>
      </v-list>

      <template v-slot:append>
        <div class="pa-4 text-center">
          <div class="d-flex align-center justify-center gap-2">
            <v-chip
              size="small"
              variant="text"
              prepend-icon="mdi-information-outline"
              @click="showChangelog = true"
              style="cursor: pointer;"
              title="Visualizza modifiche"
            >
              v{{ appVersion }}
            </v-chip>
            <v-btn
              icon
              size="x-small"
              variant="text"
              @click="handleVersionCheck"
              :loading="isChecking"
              title="Controlla aggiornamenti"
            >
              <v-icon size="small">mdi-refresh</v-icon>
            </v-btn>
          </div>
        </div>
      </template>
    </v-navigation-drawer>

    <v-main>
      <router-view />
    </v-main>

    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="3000"
    >
      {{ snackbar.text }}
    </v-snackbar>

    <!-- Dialog Aggiornamento -->
    <v-dialog
      v-model="updateDialog"
      max-width="500"
      persistent
      scrollable
    >
      <v-card>
        <v-card-title class="text-h6 bg-primary text-white">
          <v-icon class="mr-2">mdi-update</v-icon>
          Aggiornamento Disponibile
        </v-card-title>
        <v-card-text class="pt-4" style="max-height: 400px;">
          <p class="mb-3">
            È disponibile una nuova versione dell'app!
          </p>
          <div class="mb-3">
            <p class="text-body-2 text-medium-emphasis mb-1">
              Versione attuale: <strong>{{ appVersion }}</strong>
            </p>
            <p class="text-body-2 text-medium-emphasis">
              Nuova versione: <strong>{{ serverVersion }}</strong>
            </p>
          </div>

          <!-- Changelog della nuova versione -->
          <div v-if="versionChangelog" class="mt-4">
            <v-divider class="mb-3"></v-divider>
            <div class="text-subtitle-2 font-weight-bold mb-3">Novità in questa versione:</div>

            <!-- Features -->
            <div v-if="versionChangelog.features && versionChangelog.features.length > 0" class="mb-3">
              <div class="d-flex align-center mb-2">
                <v-icon size="small" color="success" class="mr-1">mdi-new-box</v-icon>
                <span class="text-body-2 font-weight-bold text-success">Nuove Funzionalità</span>
              </div>
              <ul class="changelog-list">
                <li v-for="(feature, index) in versionChangelog.features" :key="index" class="text-body-2 mb-1">
                  {{ feature }}
                </li>
              </ul>
            </div>

            <!-- Bugfixes -->
            <div v-if="versionChangelog.bugfixes && versionChangelog.bugfixes.length > 0">
              <div class="d-flex align-center mb-2">
                <v-icon size="small" color="info" class="mr-1">mdi-bug-check</v-icon>
                <span class="text-body-2 font-weight-bold text-info">Correzioni</span>
              </div>
              <ul class="changelog-list">
                <li v-for="(bugfix, index) in versionChangelog.bugfixes" :key="index" class="text-body-2 mb-1">
                  {{ bugfix }}
                </li>
              </ul>
            </div>
          </div>

          <v-divider class="my-3"></v-divider>

          <p class="text-body-2 text-medium-emphasis">
            L'app verrà aggiornata e ricaricata automaticamente.
          </p>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer></v-spacer>
          <v-btn
            color="primary"
            variant="elevated"
            @click="handleUpdate"
          >
            Aggiorna Ora
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Changelog Dialog -->
    <ChangelogDialog v-model="showChangelog" />
  </v-app>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useFavoritesStore } from '@/stores/favorites'
import { useSearchCacheStore } from '@/stores/searchCache'
import { useVersionCheck } from '@/composables/useVersionCheck'
import { useNotifications } from '@/composables/useNotifications'
import ChangelogDialog from '@/components/ChangelogDialog.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const favoritesStore = useFavoritesStore()
const searchCacheStore = useSearchCacheStore()

const drawer = ref(false)
const profileMenu = ref(false)
const snackbar = ref({
  show: false,
  text: '',
  color: 'success'
})

// PWA Install
let deferredPrompt = null
const showInstallButton = ref(false)
const appVersion = ref(__APP_VERSION__ || '1.0.0')

// Version Check
const {
  updateAvailable,
  serverVersion,
  checkForUpdate,
  applyUpdate,
  isChecking,
  versionChangelog
} = useVersionCheck()

// Dialog per l'aggiornamento
const updateDialog = ref(false)

// Dialog per il changelog
const showChangelog = ref(false)

// Notifications
const {
  hasPermission,
  requestPermission,
  latestNotification,
  isNotificationSupported
} = useNotifications()

// Watch per mostrare il dialog quando è disponibile un aggiornamento
watch(updateAvailable, (available) => {
  if (available) {
    updateDialog.value = true
  }
})

// Watch per mostrare snackbar quando arriva una notifica
watch(latestNotification, (notification) => {
  if (notification && notification.timestamp) {
    snackbar.value = {
      show: true,
      text: `${notification.title}: ${notification.body}`,
      color: 'info'
    }
  }
})

const hideAppBar = computed(() => {
  return route.path === '/login'
})

onMounted(async () => {
  await authStore.initialize()

  // Initialize favorites
  await favoritesStore.loadFavorites()

  // Richiedi permesso per le notifiche se supportate e non già concesse
  if (isNotificationSupported() && !hasPermission.value) {
    // Aspetta un po' prima di chiedere il permesso per non essere troppo invasivi
    setTimeout(() => {
      requestPermission()
    }, 5000)
  }

  // Controlla se l'app è già installata
  if (window.matchMedia('(display-mode: standalone)').matches) {
    showInstallButton.value = false
  } else {
    // Ascolta l'evento beforeinstallprompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault()
      deferredPrompt = e
      showInstallButton.value = true
    })
  }

  // Ascolta l'evento di installazione
  window.addEventListener('appinstalled', () => {
    showInstallButton.value = false
    deferredPrompt = null
    snackbar.value = {
      show: true,
      text: 'App installata con successo!',
      color: 'success'
    }
  })
})

// Watch for auth state changes and migrate favorites when user logs in
watch(() => authStore.isAuthenticated, async (isAuth, wasAuth) => {
  if (isAuth && !wasAuth) {
    // User just logged in - migrate localStorage favorites to Supabase
    await favoritesStore.migrateLocalStorageToSupabase()
  }
})

// Watch for route changes and clear search cache when navigating away from search/church pages
watch(() => route.path, (newPath, oldPath) => {
  // Clear cache only when navigating to pages other than search or church detail
  const isSearchRelated = newPath.startsWith('/search') || newPath.startsWith('/church/')
  const wasSearchRelated = oldPath?.startsWith('/search') || oldPath?.startsWith('/church/')

  // If coming from search-related page to non-search page, clear cache
  if (wasSearchRelated && !isSearchRelated) {
    searchCacheStore.clearCache()
  }
})

async function installPWA() {
  if (!deferredPrompt) {
    snackbar.value = {
      show: true,
      text: 'L\'app è già installata o non può essere installata',
      color: 'info'
    }
    return
  }

  deferredPrompt.prompt()
  const { outcome } = await deferredPrompt.userChoice

  if (outcome === 'accepted') {
    showInstallButton.value = false
  }

  deferredPrompt = null
}

async function handleLogout() {
  try {
    drawer.value = false
    await authStore.signOut(router)
    snackbar.value = {
      show: true,
      text: 'Logout effettuato con successo',
      color: 'success'
    }
  } catch (error) {
    snackbar.value = {
      show: true,
      text: 'Errore durante il logout',
      color: 'error'
    }
  }
}

async function shareApp() {
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'La Guida Evangelica',
        text: 'Trova chiese evangeliche in Italia',
        url: window.location.origin
      })
    } catch (error) {
      console.log('Error sharing:', error)
    }
  } else {
    // Fallback: copy to clipboard
    navigator.clipboard.writeText(window.location.origin)
    snackbar.value = {
      show: true,
      text: 'Link copiato negli appunti',
      color: 'success'
    }
  }
}

// Controllo manuale della versione
async function handleVersionCheck() {
  const hasUpdate = await checkForUpdate()

  if (!hasUpdate) {
    snackbar.value = {
      show: true,
      text: 'Sei già all\'ultima versione disponibile',
      color: 'success'
    }
  }
}

// Applica l'aggiornamento
async function handleUpdate() {
  await applyUpdate()
}
</script>

<style>
@import 'vuetify/styles';

* {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.app-bar-gradient {
  background: #F8B022 !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
}

.app-title {
  color: white !important;
  font-size: 0.95rem !important;
  font-weight: 700 !important;
  letter-spacing: 0.2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  max-width: calc(100vw - 120px);
  padding-right: 8px;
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
