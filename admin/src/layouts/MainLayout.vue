<template>
  <v-layout>
    <v-navigation-drawer
      v-model="drawer"
      :rail="sidebarCollapsed"
      permanent
      :width="280"
      :rail-width="80"
      color="white"
      elevation="1"
    >
      <!-- Header -->
      <v-list-item class="sidebar-header">
        <template #prepend>
          <v-sheet
            class="logo-circle"
            rounded="lg"
            color="primary"
            width="45"
            height="45"
          >
            <v-icon color="white" size="28">mdi-book-open-variant</v-icon>
          </v-sheet>
        </template>

        <v-list-item-title v-if="!sidebarCollapsed" class="logo-title">
          La Guida
        </v-list-item-title>
        <v-list-item-subtitle v-if="!sidebarCollapsed">
          Evangelica
        </v-list-item-subtitle>

        <template v-if="!sidebarCollapsed" #append>
          <v-btn
            icon="mdi-chevron-left"
            variant="text"
            size="small"
            @click="toggleSidebar"
          />
        </template>
      </v-list-item>

      <!-- Toggle button for collapsed state -->
      <div v-if="sidebarCollapsed" class="collapsed-toggle">
        <v-btn
          icon="mdi-chevron-right"
          variant="text"
          size="small"
          @click="toggleSidebar"
        />
      </div>

      <!-- Role Tag -->
      <v-sheet v-if="!sidebarCollapsed" class="px-4 py-3">
        <v-chip color="info" size="small">{{ roleLabel }}</v-chip>
      </v-sheet>

      <v-divider />

      <!-- Navigation -->
      <v-list density="comfortable" nav class="px-2">
        <v-tooltip location="right" :disabled="!sidebarCollapsed">
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              to="/"
              prepend-icon="mdi-view-dashboard-outline"
              :title="sidebarCollapsed ? undefined : 'Dashboard'"
              value="dashboard"
              rounded="lg"
            />
          </template>
          <span>Dashboard</span>
        </v-tooltip>

        <v-tooltip location="right" :disabled="!sidebarCollapsed">
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              to="/churches"
              prepend-icon="mdi-office-building-outline"
              :title="sidebarCollapsed ? undefined : 'Chiese'"
              value="churches"
              rounded="lg"
            />
          </template>
          <span>Chiese</span>
        </v-tooltip>

        <v-tooltip location="right" :disabled="!sidebarCollapsed">
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              to="/news"
              prepend-icon="mdi-newspaper-variant-outline"
              :title="sidebarCollapsed ? undefined : 'News'"
              value="news"
              rounded="lg"
            />
          </template>
          <span>News</span>
        </v-tooltip>

        <v-tooltip location="right" :disabled="!sidebarCollapsed">
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              to="/donations"
              prepend-icon="mdi-gift"
              :title="sidebarCollapsed ? undefined : 'Dona'"
              value="donations"
              rounded="lg"
            />
          </template>
          <span>Dona</span>
        </v-tooltip>

        <v-tooltip v-if="authStore.canManageUsers()" location="right" :disabled="!sidebarCollapsed">
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              to="/users"
              prepend-icon="mdi-account-group-outline"
              :title="sidebarCollapsed ? undefined : 'Utenti Admin'"
              value="users"
              rounded="lg"
            />
          </template>
          <span>Utenti Admin</span>
        </v-tooltip>

        <v-tooltip v-if="authStore.canManageUsers()" location="right" :disabled="!sidebarCollapsed">
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              to="/requests"
              :title="sidebarCollapsed ? undefined : 'Richieste Admin'"
              value="requests"
              rounded="lg"
            >
              <template #prepend>
                <v-badge
                  v-if="sidebarCollapsed && pendingRequests > 0"
                  :content="pendingRequests"
                  color="error"
                  offset-x="-8"
                  offset-y="8"
                >
                  <v-icon>mdi-inbox-outline</v-icon>
                </v-badge>
                <v-icon v-else>mdi-inbox-outline</v-icon>
              </template>
              <template v-if="!sidebarCollapsed" #append>
                <v-badge
                  v-if="pendingRequests > 0"
                  :content="pendingRequests"
                  color="error"
                  inline
                />
              </template>
            </v-list-item>
          </template>
          <span>Richieste Admin{{ pendingRequests > 0 ? ` (${pendingRequests})` : '' }}</span>
        </v-tooltip>

        <v-tooltip v-if="authStore.canManageUsers()" location="right" :disabled="!sidebarCollapsed">
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              to="/notifications"
              prepend-icon="mdi-bell-outline"
              :title="sidebarCollapsed ? undefined : 'Notifiche Push'"
              value="notifications"
              rounded="lg"
            />
          </template>
          <span>Notifiche Push</span>
        </v-tooltip>

        <v-tooltip v-if="authStore.canManageUsers()" location="right" :disabled="!sidebarCollapsed">
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              to="/utility"
              prepend-icon="mdi-tools"
              :title="sidebarCollapsed ? undefined : 'Utility'"
              value="utility"
              rounded="lg"
            />
          </template>
          <span>Utility</span>
        </v-tooltip>
      </v-list>

      <template #append>
        <v-divider />

        <!-- User Info -->
        <v-list-item class="my-2">
          <template #prepend>
            <v-avatar size="40" color="primary">
              <v-img
                v-if="authStore.profile?.avatar_url"
                :src="authStore.profile.avatar_url"
              />
              <span v-else class="text-white">{{ avatarLabel }}</span>
            </v-avatar>
          </template>

          <v-list-item-title v-if="!sidebarCollapsed">
            {{ authStore.profile?.full_name || 'Utente' }}
          </v-list-item-title>
          <v-list-item-subtitle v-if="!sidebarCollapsed" class="text-truncate">
            {{ authStore.profile?.email }}
          </v-list-item-subtitle>
        </v-list-item>

        <!-- Logout Button -->
        <v-tooltip location="right" :disabled="!sidebarCollapsed">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              block
              variant="text"
              color="error"
              :prepend-icon="sidebarCollapsed ? undefined : 'mdi-logout'"
              @click="handleSignOut"
              class="mx-2 mb-4"
            >
              <v-icon v-if="sidebarCollapsed">mdi-logout</v-icon>
              <span v-else>Esci</span>
            </v-btn>
          </template>
          <span>Esci</span>
        </v-tooltip>
      </template>
    </v-navigation-drawer>

    <v-main>
      <!-- Top Bar -->
      <v-app-bar flat color="white" elevation="1">
        <v-app-bar-title>{{ currentPageTitle }}</v-app-bar-title>

        <v-spacer />

        <v-chip variant="text" class="mr-2">
          <template #prepend>
            <v-avatar size="32" color="primary">
              <v-img
                v-if="authStore.profile?.avatar_url"
                :src="authStore.profile.avatar_url"
              />
              <span v-else class="text-white text-caption">{{ avatarLabel }}</span>
            </v-avatar>
          </template>
          {{ authStore.profile?.full_name }}
        </v-chip>
      </v-app-bar>

      <!-- Main Content -->
      <v-container fluid class="pa-6">
        <router-view />
      </v-container>
    </v-main>
  </v-layout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore, ROLES } from '@/stores/auth'
import { supabase } from '@/lib/supabase'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const drawer = ref(true)
const sidebarCollapsed = ref(false)
const pendingRequests = ref(0)

function toggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value
  localStorage.setItem('sidebarCollapsed', sidebarCollapsed.value)
}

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

const currentPageTitle = computed(() => {
  const titles = {
    Dashboard: 'Dashboard',
    Churches: 'Gestione Chiese',
    ChurchDetail: 'Dettaglio Chiesa',
    ChurchEdit: 'Modifica Chiesa',
    News: 'Gestione News',
    NewsCreate: 'Nuova News',
    NewsEdit: 'Modifica News',
    Donations: 'Dona',
    Users: 'Utenti Admin',
    Requests: 'Richieste Admin',
    Notifications: 'Notifiche Push',
    Utility: 'Utility'
  }
  return titles[route.name] || 'La Guida Evangelica'
})

const avatarLabel = computed(() => {
  if (!authStore.profile?.full_name) return 'U'
  return authStore.profile.full_name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
})

async function loadPendingRequests() {
  // Solo ADMIN e SADMIN possono vedere le richieste
  if (!authStore.canManageUsers()) {
    pendingRequests.value = 0
    return
  }

  try {
    const { data: requests, error } = await supabase
      .from('church_admin_requests')
      .select('USER_ID, CHURCH_ID')

    if (error) throw error

    if (!requests || requests.length === 0) {
      pendingRequests.value = 0
      return
    }

    let pendingCount = 0
    for (const req of requests) {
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

    pendingRequests.value = pendingCount
  } catch (error) {
    console.error('Error loading pending requests:', error)
    pendingRequests.value = 0
  }
}

async function handleSignOut() {
  try {
    await authStore.signOut()
    router.push('/login')
  } catch (error) {
    console.error('Error signing out:', error)
  }
}

onMounted(() => {
  const saved = localStorage.getItem('sidebarCollapsed')
  if (saved !== null) {
    sidebarCollapsed.value = saved === 'true'
  }

  loadPendingRequests()
})
</script>

<style scoped>
.sidebar-header {
  padding: 16px 12px !important;
  min-height: 80px;
}

.logo-circle {
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-title {
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 1.2;
}

.collapsed-toggle {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 8px;
  margin-top: -8px;
}
</style>
