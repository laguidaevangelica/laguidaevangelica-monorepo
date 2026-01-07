import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/unauthorized',
    name: 'Unauthorized',
    component: () => import('@/views/UnauthorizedView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('@/views/DashboardView.vue')
      },
      {
        path: 'churches',
        name: 'Churches',
        component: () => import('@/views/ChurchesView.vue')
      },
      {
        path: 'churches/:id',
        name: 'ChurchDetail',
        component: () => import('@/views/ChurchDetailView.vue')
      },
      {
        path: 'churches/:id/edit',
        name: 'ChurchEdit',
        component: () => import('@/views/ChurchEditView.vue')
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/UsersView.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'requests',
        name: 'Requests',
        component: () => import('@/views/RequestsView.vue')
      },
      {
        path: 'utility',
        name: 'Utility',
        component: () => import('@/views/UtilityView.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'news',
        name: 'News',
        component: () => import('@/views/NewsView.vue')
      },
      {
        path: 'news/new',
        name: 'NewsCreate',
        component: () => import('@/views/NewsEditView.vue')
      },
      {
        path: 'news/:id/edit',
        name: 'NewsEdit',
        component: () => import('@/views/NewsEditView.vue')
      },
      {
        path: 'donations',
        name: 'Donations',
        component: () => import('@/views/DonationsView.vue')
      },
      {
        path: 'notifications',
        name: 'Notifications',
        component: () => import('@/views/NotificationsView.vue'),
        meta: { requiresAdmin: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  // Aspetta che l'autenticazione sia inizializzata
  if (authStore.loading) {
    await new Promise(resolve => {
      const unwatch = authStore.$subscribe(() => {
        if (!authStore.loading) {
          unwatch()
          resolve()
        }
      })

      // Timeout di sicurezza
      setTimeout(() => {
        unwatch()
        resolve()
      }, 5000)
    })
  }

  const requiresAuth = to.matched.some(record => record.meta.requiresAuth !== false)
  const requiresAdmin = to.matched.some(record => record.meta.requiresAdmin)

  // Se la route richiede autenticazione
  if (requiresAuth && !authStore.user) {
    next('/login')
  }
  // Se l'utente è autenticato ma non ha nessun ruolo assegnato
  else if (requiresAuth && authStore.user && !authStore.hasAnyRole) {
    // Evita loop infinito se già su /unauthorized
    if (to.path !== '/unauthorized') {
      next('/unauthorized')
    } else {
      next()
    }
  }
  // Se la route richiede permessi admin
  else if (requiresAdmin && !authStore.canManageUsers()) {
    next('/')
  }
  // Se si prova ad accedere al login quando già loggato
  else if (to.path === '/login' && authStore.user) {
    // Se l'utente è autenticato ma senza ruoli, reindirizza a unauthorized
    if (!authStore.hasAnyRole) {
      next('/unauthorized')
    } else {
      next('/')
    }
  }
  else {
    next()
  }
})

// Ricarica il profilo utente dopo ogni navigazione per assicurarsi che i dati siano aggiornati
router.afterEach(async (to, from) => {
  const authStore = useAuthStore()

  // Ricarica i permessi solo se cambiamo rotta e l'utente è autenticato
  if (to.path !== from.path && authStore.user && !authStore.loading) {
    try {
      await authStore.loadUserProfile(authStore.user.id)
    } catch (error) {
      console.error('Error reloading user profile:', error)
    }
  }
})

export default router
