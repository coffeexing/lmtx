<script setup>
import { onMounted } from 'vue'
import { useDataStore } from '@/stores/data'
import MainLayout from '@/components/layout/MainLayout.vue'

const dataStore = useDataStore()

onMounted(async () => {
  // Load mock data on app start
  const { getOceanStations, getCages, getAlerts, getBatches, getAdvices, getDiseaseKnowledge, getOperationLogs } = await import('@/services/mockData')

  dataStore.setOceanStations(getOceanStations())
  dataStore.setCages(getCages())
  dataStore.setAlerts(getAlerts())
  dataStore.setBatches(getBatches())
  dataStore.advices = getAdvices()
  dataStore.diseaseKnowledge = getDiseaseKnowledge()
  dataStore.operationLogs = getOperationLogs()
})
</script>

<template>
  <MainLayout />
</template>
