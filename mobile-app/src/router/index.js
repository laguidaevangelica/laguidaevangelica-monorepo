import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from '@/lib/supabase'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/HomeView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('@/views/SearchView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/church/:id',
    name: 'ChurchDetail',
    component: () => import('@/views/ChurchDetailView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/church/:id/edit',
    name: 'ChurchEdit',
    component: () => import('@/views/ChurchEditView.vue'),
    meta: { requiresAuth: true, requiresEditor: true }
  },
  {
    path: '/my-churches',
    name: 'MyChurches',
    component: () => import('@/views/MyChurchesView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/favorites',
    name: 'Favorites',
    component: () => import('@/views/FavoritesView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/contacts',
    name: 'Contacts',
    component: () => import('@/views/ContactsView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/donate',
    name: 'Donate',
    component: () => import('@/views/DonateView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/links',
    name: 'UsefulLinks',
    component: () => import('@/views/UsefulLinksView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/news/:id',
    name: 'NewsDetail',
    component: () => import('@/views/NewsDetailView.vue'),
    meta: { requiresAuth: false }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// Navigation guard
router.beforeEach(async (to, _from, next) => {
  const { data: { session } } = await supabase.auth.getSession()

  if (to.meta.requiresAuth && !session) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
