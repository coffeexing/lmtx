import { createRouter, createWebHistory } from 'vue-router'
import DashboardOverview from '@/views/dashboard/DashboardOverview.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: DashboardOverview
    },
    {
      path: '/ocean',
      name: 'ocean-list',
      component: () => import('@/views/ocean/OceanMonitorList.vue')
    },
    {
      path: '/ocean/:stationId',
      name: 'ocean-detail',
      component: () => import('@/views/ocean/OceanMonitorDetail.vue')
    },
    {
      path: '/ocean/history',
      name: 'ocean-history',
      component: () => import('@/views/ocean/HistoryQuery.vue')
    },
    {
      path: '/ocean/threshold',
      name: 'ocean-threshold',
      component: () => import('@/views/ocean/AlarmThresholdView.vue')
    },
    {
      path: '/cage',
      name: 'cage-list',
      component: () => import('@/views/cage/CageListOverview.vue')
    },
    {
      path: '/cage/:cageId',
      name: 'cage-detail',
      component: () => import('@/views/cage/CageDetail.vue')
    },
    {
      path: '/alert',
      name: 'alert-dashboard',
      component: () => import('@/views/alert/AlertDashboard.vue')
    },
    {
      path: '/alert/history',
      name: 'alert-history',
      component: () => import('@/views/alert/AlertHistory.vue')
    },
    {
      path: '/alert/disease-kb',
      name: 'disease-kb',
      component: () => import('@/views/alert/DiseaseKnowledgeBase.vue')
    },
    {
      path: '/alert/:alertId',
      name: 'alert-detail',
      component: () => import('@/views/alert/AlertDetail.vue')
    },
    {
      path: '/growth',
      name: 'growth-overview',
      component: () => import('@/views/growth/GrowthOverview.vue')
    },
    {
      path: '/growth/:batchId',
      name: 'batch-growth',
      component: () => import('@/views/growth/BatchGrowthChart.vue')
    },
    {
      path: '/growth/harvest',
      name: 'harvest-forecast',
      component: () => import('@/views/growth/HarvestForecast.vue')
    },
    {
      path: '/advice',
      name: 'advice-center',
      component: () => import('@/views/advice/AdviceCenter.vue')
    },
    {
      path: '/advice/:adviceId',
      name: 'advice-detail',
      component: () => import('@/views/advice/AdviceDetail.vue')
    },
    {
      path: '/advice/calculator',
      name: 'aqua-calculator',
      component: () => import('@/views/advice/AquaCalculator.vue')
    },
    {
      path: '/advice/logs',
      name: 'operation-logs',
      component: () => import('@/views/advice/OperationLog.vue')
    }
  ]
})

export default router
