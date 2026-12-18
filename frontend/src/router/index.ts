import { createRouter, createWebHistory } from 'vue-router'
import EquipmentListView from '@/views/EquipmentListView.vue'
import EquipmentDetailView from '@/views/EquipmentDetailView.vue'
import LoanRequestView from '@/views/LoanRequestView.vue'
import MyLoansView from '@/views/MyLoansView.vue'
import AssistantDashboardView from '@/views/AssistantDashboardView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'equipment-list', component: EquipmentListView },
    { path: '/equipment/:id', name: 'equipment-detail', component: EquipmentDetailView, props: true },
    { path: '/equipment/:id/request', name: 'loan-request', component: LoanRequestView, props: true },
    { path: '/my-loans', name: 'my-loans', component: MyLoansView },
    { path: '/assistant', name: 'assistant-dashboard', component: AssistantDashboardView },
  ],
})

export default router