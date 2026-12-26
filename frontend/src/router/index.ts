import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import EquipmentListView from '@/views/EquipmentListView.vue'
import EquipmentDetailView from '@/views/EquipmentDetailView.vue'
import LoanRequestView from '@/views/LoanRequestView.vue'
import MyLoansView from '@/views/MyLoansView.vue'
import AssistantDashboardView from '@/views/AssistantDashboardView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'equipment-list', component: EquipmentListView },
    {
      path: '/equipment/:id',
      name: 'equipment-detail',
      component: EquipmentDetailView,
      props: true,
    },
    {
      path: '/equipment/:id/request',
      name: 'loan-request',
      component: LoanRequestView,
      props: true,
      meta: { requiresAuth: true },
    },
    {
      path: '/my-loans',
      name: 'my-loans',
      component: MyLoansView,
      meta: { requiresAuth: true },
    },
    {
      path: '/assistant',
      name: 'assistant-dashboard',
      component: AssistantDashboardView,
      meta: { requiresAuth: true, requiresStaff: true },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.requiresStaff && !auth.isStaff) {
    return { name: 'equipment-list' }
  }

  if (to.name === 'login' && auth.isAuthenticated) {
    const redirect =
      typeof to.query.redirect === 'string' && to.query.redirect.startsWith('/')
        ? to.query.redirect
        : '/'
    return redirect
  }
})

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    requiresStaff?: boolean
  }
}

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    requiresStaff?: boolean
  }
}

export default router