import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
  // State
  const sidebarCollapsed = ref(false)
  const currentModule = ref('dashboard')
  const theme = ref('light')

  // Alert levels
  const alertLevels = {
    L1: { name: '紧急', color: 'danger', icon: '!' },
    L2: { name: '高危', color: 'warning', icon: '!!' },
    L3: { name: '预警', color: 'amber', icon: '!' },
    L4: { name: '关注', color: 'info', icon: 'i' }
  }

  // Species configuration
  const speciesConfig = {
    'xushi': { name: '许氏平鲉（黑鲪）', optimalTemp: [12, 20], optimalSalinity: [25, 33], minDO: 6.0, pH: [7.8, 8.4] },
    'yafa': { name: '牙鲆', optimalTemp: [14, 23], optimalSalinity: [20, 32], minDO: 6.0, pH: [7.5, 8.5] },
    'liuxian': { name: '六线鱼（大泷六线鱼）', optimalTemp: [10, 20], optimalSalinity: [25, 33], minDO: 6.0, pH: [7.8, 8.5] },
    'xingban': { name: '星斑川鲽（圆斑星鲽）', optimalTemp: [10, 20], optimalSalinity: [25, 33], minDO: 6.0, pH: [7.8, 8.4] },
    'hedun': { name: '红鳍东方鲀（河豚）', optimalTemp: [15, 25], optimalSalinity: [18, 33], minDO: 5.5, pH: [7.5, 8.5] },
    'hualu': { name: '花鲈（七星鲈）', optimalTemp: [15, 25], optimalSalinity: [18, 32], minDO: 6.0, pH: [7.5, 8.5] }
  }

  // Getters
  const isDarkMode = computed(() => theme.value === 'dark')

  // Actions
  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function setModule(module) {
    currentModule.value = module
  }

  function setTheme(newTheme) {
    theme.value = newTheme
  }

  return {
    sidebarCollapsed,
    currentModule,
    theme,
    alertLevels,
    speciesConfig,
    isDarkMode,
    toggleSidebar,
    setModule,
    setTheme
  }
})
