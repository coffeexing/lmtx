import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useDataStore = defineStore('data', () => {
  // Ocean monitoring data
  const oceanStations = ref([])
  const oceanHistory = ref([])
  const oceanThresholds = ref({})

  // Cage data
  const cages = ref([])
  const cageDetails = ref({})

  // Alert data
  const alerts = ref([])
  const alertHistory = ref([])
  const diseaseKnowledge = ref([])

  // Growth data
  const batches = ref([])
  const growthData = ref({})
  const harvestForecast = ref([])

  // Advice data
  const advices = ref([])
  const operationLogs = ref([])

  // Dashboard summary
  const dashboardSummary = ref({
    avgTemp: 0,
    avgDO: 0,
    avgSalinity: 0,
    windLevel: 0,
    activeAlerts: 0,
    todayFeeding: 0,
    todayNetChange: 0,
    workingCages: 0
  })

  // Actions to load data will be implemented with mock services
  function setOceanStations(data) {
    oceanStations.value = data
  }

  function setCages(data) {
    cages.value = data
  }

  function setAlerts(data) {
    alerts.value = data
  }

  function setBatches(data) {
    batches.value = data
  }

  function setDashboardSummary(data) {
    dashboardSummary.value = data
  }

  return {
    oceanStations,
    oceanHistory,
    oceanThresholds,
    cages,
    cageDetails,
    alerts,
    alertHistory,
    diseaseKnowledge,
    batches,
    growthData,
    harvestForecast,
    advices,
    operationLogs,
    dashboardSummary,
    setOceanStations,
    setCages,
    setAlerts,
    setBatches,
    setDashboardSummary
  }
})
