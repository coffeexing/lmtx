<script setup>
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { useDataStore } from '@/stores/data'
import { useAppStore } from '@/stores/app'
import {
  Droplet,
  Wind,
  AlertCircle,
  Fish,
  Thermometer,
  Waves,
  Sun,
  CloudRain,
  Anchor
} from 'lucide-vue-next'
import * as echarts from 'echarts'
import {
  getDashboardSummary,
  getWeatherForecast,
  getCages,
  getAlerts,
  getOceanStations,
  getHistoryData
} from '@/services/mockData'

const dataStore = useDataStore()
const appStore = useAppStore()

// Dashboard data
const summary = ref({})
const weather = ref([])
const cages = ref([])
const activeAlerts = ref([])
const oceanStations = ref([])
const timeRange = ref('24h')

// Chart instances
let tempDOChart = null
let cageStatusChart = null

// Initialize data
async function initData() {
  const { getDashboardSummary, getWeatherForecast, getCages, getAlerts, getOceanStations } = await import('@/services/mockData')

  summary.value = getDashboardSummary()
  weather.value = getWeatherForecast()
  cages.value = getCages()
  activeAlerts.value = getAlerts().filter(a => a.status === 'active').slice(0, 5)
  oceanStations.value = getOceanStations()

  // Initialize charts after DOM is ready
  setTimeout(() => {
    initTempDOChart()
    initCageStatusChart()
  }, 100)
}

// Initialize Temperature & DO Chart
function initTempDOChart() {
  const chartDom = document.getElementById('temp-do-chart')
  if (!chartDom) return

  tempDOChart = echarts.init(chartDom)

  const historyData = getHistoryData('station-001', 24)

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' }
    },
    legend: {
      data: ['水温', '溶解氧'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: historyData.map(d => {
        const time = new Date(d.time)
        return `${time.getHours()}:00`
      })
    },
    yAxis: [
      {
        type: 'value',
        name: '水温 (℃)',
        position: 'left',
        axisLine: { show: true, lineStyle: { color: '#0ea5e9' } },
        axisLabel: { formatter: '{value} ℃' },
        splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' } }
      },
      {
        type: 'value',
        name: 'DO (mg/L)',
        position: 'right',
        axisLine: { show: true, lineStyle: { color: '#10b981' } },
        axisLabel: { formatter: '{value} mg/L' },
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: '水温',
        type: 'line',
        smooth: true,
        data: historyData.map(d => d.temperature.toFixed(1)),
        itemStyle: { color: '#0ea5e9' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(14, 165, 233, 0.3)' },
            { offset: 1, color: 'rgba(14, 165, 233, 0.05)' }
          ])
        }
      },
      {
        name: '溶解氧',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: historyData.map(d => d.DO.toFixed(1)),
        itemStyle: { color: '#10b981' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(16, 185, 129, 0.3)' },
            { offset: 1, color: 'rgba(16, 185, 129, 0.05)' }
          ])
        }
      }
    ]
  }

  tempDOChart.setOption(option)
}

// Initialize Cage Status Chart
function initCageStatusChart() {
  const chartDom = document.getElementById('cage-status-chart')
  if (!chartDom) return

  cageStatusChart = echarts.init(chartDom)

  const statusCount = {
    normal: cages.value.filter(c => c.status === 'normal').length,
    warning: cages.value.filter(c => c.status === 'warning').length,
    alert: cages.value.filter(c => c.status === 'alert').length,
    offline: cages.value.filter(c => c.status === 'offline').length
  }

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}个 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center'
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: statusCount.normal, name: '正常', itemStyle: { color: '#10b981' } },
          { value: statusCount.warning, name: '预警', itemStyle: { color: '#f59e0b' } },
          { value: statusCount.alert, name: '告警', itemStyle: { color: '#ef4444' } },
          { value: statusCount.offline, name: '离线', itemStyle: { color: '#94a3b8' } }
        ]
      }
    ]
  }

  cageStatusChart.setOption(option)
}

// Get cage status class
function getCageStatusClass(status) {
  const statusMap = {
    normal: 'status-normal',
    warning: 'status-warning',
    alert: 'status-alert',
    offline: 'status-offline'
  }
  return statusMap[status] || 'status-normal'
}

// Get cage status text
function getCageStatusText(status) {
  const textMap = {
    normal: '正常',
    warning: '预警',
    alert: '告警',
    offline: '离线'
  }
  return textMap[status] || '正常'
}

// Alert level class
function getAlertLevelClass(level) {
  const levelMap = {
    L1: 'alert-l1',
    L2: 'alert-l2',
    L3: 'alert-l3',
    L4: 'alert-l4'
  }
  return levelMap[level] || 'alert-l4'
}

// Handle window resize
function handleResize() {
  tempDOChart?.resize()
  cageStatusChart?.resize()
}

onMounted(() => {
  initData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  tempDOChart?.dispose()
  cageStatusChart?.dispose()
})
</script>

<template>
  <div class="dashboard-container">
    <!-- Top Metrics Cards -->
    <div class="metrics-grid">
      <div class="metric-card temperature">
        <div class="metric-icon">
          <Thermometer :size="24" />
        </div>
        <div class="metric-content">
          <div class="metric-label">平均水温</div>
          <div class="metric-value">
            {{ summary.avgTemp }}
            <span class="metric-unit">℃</span>
          </div>
          <div class="metric-trend normal">
            较适宜养殖
          </div>
        </div>
      </div>

      <div class="metric-card do">
        <div class="metric-icon">
          <Droplet :size="24" />
        </div>
        <div class="metric-content">
          <div class="metric-label">平均溶解氧</div>
          <div class="metric-value">
            {{ summary.avgDO }}
            <span class="metric-unit">mg/L</span>
          </div>
          <div class="metric-trend normal">
            氧含量充足
          </div>
        </div>
      </div>

      <div class="metric-card salinity">
        <div class="metric-icon">
          <Waves :size="24" />
        </div>
        <div class="metric-content">
          <div class="metric-label">平均盐度</div>
          <div class="metric-value">
            {{ summary.avgSalinity }}
            <span class="metric-unit">‰</span>
          </div>
          <div class="metric-trend normal">
            正常范围
          </div>
        </div>
      </div>

      <div class="metric-card wind">
        <div class="metric-icon">
          <Wind :size="24" />
        </div>
        <div class="metric-content">
          <div class="metric-label">风力等级</div>
          <div class="metric-value">
            {{ summary.windLevel }}级
          </div>
          <div class="metric-trend normal">
            适宜作业
          </div>
        </div>
      </div>

      <div class="metric-card alerts">
        <div class="metric-icon">
          <AlertCircle :size="24" />
        </div>
        <div class="metric-content">
          <div class="metric-label">活跃告警</div>
          <div class="metric-value alert-count">
            {{ summary.activeAlerts }}
          </div>
          <div class="metric-trend warning" v-if="summary.activeAlerts > 0">
            需立即处理
          </div>
          <div class="metric-trend normal" v-else>
            无活跃告警
          </div>
        </div>
      </div>

      <div class="metric-card cages">
        <div class="metric-icon">
          <Fish :size="24" />
        </div>
        <div class="metric-content">
          <div class="metric-label">作业网箱</div>
          <div class="metric-value">
            {{ summary.workingCages }}/{{ cages.length }}
          </div>
          <div class="metric-trend normal">
            正常运行
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="dashboard-grid">
      <!-- Cage Distribution Map -->
      <div class="dashboard-card cage-map">
        <div class="card-header">
          <h3 class="card-title">网箱分布</h3>
          <el-tag size="small" type="info">实时更新</el-tag>
        </div>
        <div class="map-container">
          <div class="simplified-map">
            <!-- A 区 -->
            <div class="zone zone-a">
              <div class="zone-label">A 区</div>
              <div
                v-for="cage in cages.filter(c => c.block === 'A 区')"
                :key="cage.id"
                :class="['cage-dot', getCageStatusClass(cage.status)]"
                :title="cage.name + ' - ' + getCageStatusText(cage.status)"
              >
                <span class="cage-label">{{ cage.name.replace('号网箱', '') }}</span>
              </div>
            </div>
            <!-- B 区 -->
            <div class="zone zone-b">
              <div class="zone-label">B 区</div>
              <div
                v-for="cage in cages.filter(c => c.block === 'B 区')"
                :key="cage.id"
                :class="['cage-dot', getCageStatusClass(cage.status)]"
                :title="cage.name + ' - ' + getCageStatusText(cage.status)"
              >
                <span class="cage-label">{{ cage.name.replace('号网箱', '') }}</span>
              </div>
            </div>
          </div>
          <div class="map-legend">
            <span class="legend-item"><span class="legend-dot normal"></span>正常</span>
            <span class="legend-item"><span class="legend-dot warning"></span>预警</span>
            <span class="legend-item"><span class="legend-dot alert"></span>告警</span>
            <span class="legend-item"><span class="legend-dot offline"></span>离线</span>
          </div>
        </div>
      </div>

      <!-- Cage Status Chart -->
      <div class="dashboard-card cage-status">
        <div class="card-header">
          <h3 class="card-title">网箱状态分布</h3>
        </div>
        <div id="cage-status-chart" class="chart-container"></div>
      </div>

      <!-- 24h Temperature & DO Chart -->
      <div class="dashboard-card temp-do-chart full-width">
        <div class="card-header">
          <h3 class="card-title">近 24 小时水温与溶解氧趋势</h3>
          <div class="time-range">
            <el-radio-group v-model="timeRange" size="small">
              <el-radio-button label="6h">6h</el-radio-button>
              <el-radio-button label="12h">12h</el-radio-button>
              <el-radio-button label="24h" selected>24h</el-radio-button>
              <el-radio-button label="7d">7d</el-radio-button>
            </el-radio-group>
          </div>
        </div>
        <div id="temp-do-chart" class="chart-container"></div>
      </div>

      <!-- Weather Forecast -->
      <div class="dashboard-card weather">
        <div class="card-header">
          <h3 class="card-title">天气预报</h3>
          <span class="card-subtitle">大连近海</span>
        </div>
        <div class="weather-list">
          <div v-for="day in weather" :key="day.date" class="weather-item">
            <div class="weather-day">{{ day.day }}</div>
            <div class="weather-icon">
              <Sun v-if="day.condition.includes('晴')" :size="28" color="#f59e0b" />
              <CloudRain v-else-if="day.condition.includes('雨')" :size="28" color="#3b82f6" />
              <CloudRain v-else :size="28" color="#94a3b8" />
            </div>
            <div class="weather-condition">{{ day.condition }}</div>
            <div class="weather-temp">{{ day.low }}℃ ~ {{ day.high }}℃</div>
            <div class="weather-wind">{{ day.wind }}</div>
            <div class="weather-wave">浪高{{ day.waveHeight }}m</div>
          </div>
        </div>
      </div>

      <!-- Active Alerts -->
      <div class="dashboard-card alerts-panel">
        <div class="card-header">
          <h3 class="card-title">最新预警</h3>
          <router-link to="/alert" class="view-all">查看全部</router-link>
        </div>
        <div class="alert-list">
          <div
            v-for="alert in activeAlerts"
            :key="alert.id"
            :class="['alert-item', getAlertLevelClass(alert.level)]"
          >
            <div class="alert-level">
              <span class="level-badge">{{ alert.levelName }}</span>
            </div>
            <div class="alert-content">
              <div class="alert-title">{{ alert.title }}</div>
              <div class="alert-desc">{{ alert.description }}</div>
              <div class="alert-time">{{ new Date(alert.triggeredAt).toLocaleString('zh-CN') }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Today's Summary -->
      <div class="dashboard-card today-summary">
        <div class="card-header">
          <h3 class="card-title">今日摘要</h3>
        </div>
        <div class="summary-list">
          <div class="summary-item">
            <div class="summary-icon feeding">
              <Fish :size="20" />
            </div>
            <div class="summary-content">
              <div class="summary-label">投喂次数</div>
              <div class="summary-value">{{ summary.todayFeeding }}次</div>
            </div>
          </div>
          <div class="summary-item">
            <div class="summary-icon net">
              <Waves :size="20" />
            </div>
            <div class="summary-content">
              <div class="summary-label">换网记录</div>
              <div class="summary-value">{{ summary.todayNetChange }}次</div>
            </div>
          </div>
          <div class="summary-item">
            <div class="summary-icon working">
              <Anchor :size="20" />
            </div>
            <div class="summary-content">
              <div class="summary-label">当前作业</div>
              <div class="summary-value">{{ summary.workingCages }}个网箱</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard-container {
  padding: 0;
}

/* Metrics Grid */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.metric-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  transition: all 0.2s;
}

.metric-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.metric-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.metric-card.temperature .metric-icon {
  background: rgba(14, 165, 233, 0.1);
  color: #0ea5e9;
}

.metric-card.do .metric-icon {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.metric-card.salinity .metric-icon {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.metric-card.wind .metric-icon {
  background: rgba(139, 92, 246, 0.1);
  color: #8b5cf6;
}

.metric-card.alerts .metric-icon {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.metric-card.cages .metric-icon {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.metric-content {
  flex: 1;
}

.metric-label {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.metric-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
}

.metric-value.alert-count {
  color: #ef4444;
}

.metric-unit {
  font-size: 14px;
  font-weight: 400;
  color: var(--text-secondary);
}

.metric-trend {
  font-size: 12px;
  margin-top: 4px;
}

.metric-trend.normal {
  color: #10b981;
}

.metric-trend.warning {
  color: #f59e0b;
}

.metric-trend.danger {
  color: #ef4444;
}

/* Dashboard Grid */
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: auto auto;
  gap: 24px;
}

.dashboard-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.dashboard-card.full-width {
  grid-column: span 4;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.card-subtitle {
  font-size: 12px;
  color: var(--text-secondary);
  margin-left: 8px;
}

.chart-container {
  height: 300px;
  width: 100%;
}

/* Cage Map */
.map-container {
  position: relative;
}

.simplified-map {
  background: linear-gradient(180deg, #e0f2fe 0%, #bae6fd 100%);
  border-radius: var(--radius-md);
  height: 250px;
  position: relative;
  overflow: hidden;
}

.zone {
  position: absolute;
  border: 2px dashed rgba(14, 165, 233, 0.3);
  border-radius: var(--radius-md);
}

.zone-a {
  top: 20px;
  left: 20px;
  width: calc(50% - 30px);
  height: calc(100% - 40px);
  background: rgba(14, 165, 233, 0.05);
}

.zone-b {
  top: 20px;
  right: 20px;
  width: calc(50% - 30px);
  height: calc(100% - 40px);
  background: rgba(20, 184, 166, 0.05);
}

.zone-label {
  position: absolute;
  top: -10px;
  left: 10px;
  background: var(--surface);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
}

.cage-dot {
  position: absolute;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.cage-dot:hover {
  transform: scale(1.2);
}

.cage-dot.status-normal {
  background: rgba(16, 185, 129, 0.2);
  border: 2px solid #10b981;
}

.cage-dot.status-warning {
  background: rgba(245, 158, 11, 0.2);
  border: 2px solid #f59e0b;
}

.cage-dot.status-alert {
  background: rgba(239, 68, 68, 0.2);
  border: 2px solid #ef4444;
}

.cage-dot.status-offline {
  background: rgba(148, 163, 184, 0.2);
  border: 2px solid #94a3b8;
}

.cage-label {
  font-size: 10px;
  font-weight: 600;
  color: var(--text-primary);
}

/* Position cages in A 区 */
.zone-a .cage-dot:nth-child(2) { top: 30px; left: 30px; }
.zone-a .cage-dot:nth-child(3) { top: 30px; right: 30px; }
.zone-a .cage-dot:nth-child(4) { bottom: 30px; left: 30px; }

/* Position cages in B 区 */
.zone-b .cage-dot:nth-child(2) { top: 30px; left: 30px; }
.zone-b .cage-dot:nth-child(3) { top: 30px; right: 30px; }
.zone-b .cage-dot:nth-child(4) { bottom: 30px; left: 30px; }

.map-legend {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 16px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-secondary);
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.legend-dot.normal { background: #10b981; }
.legend-dot.warning { background: #f59e0b; }
.legend-dot.alert { background: #ef4444; }
.legend-dot.offline { background: #94a3b8; }

/* Weather */
.weather-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.weather-item {
  background: #f8fafc;
  border-radius: var(--radius-md);
  padding: 12px;
  text-align: center;
}

.weather-day {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.weather-icon {
  margin-bottom: 8px;
}

.weather-condition {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.weather-temp {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.weather-wind {
  font-size: 11px;
  color: var(--text-secondary);
  margin-bottom: 2px;
}

.weather-wave {
  font-size: 11px;
  color: var(--text-secondary);
}

/* Alerts */
.alert-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.alert-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  border-radius: var(--radius-md);
  background: #f8fafc;
  border-left: 4px solid;
  cursor: pointer;
  transition: all 0.2s;
}

.alert-item:hover {
  background: #f1f5f9;
}

.alert-item.alert-l1 {
  border-left-color: #dc2626;
  background: rgba(239, 68, 68, 0.05);
}

.alert-item.alert-l2 {
  border-left-color: #ea580c;
  background: rgba(249, 115, 22, 0.05);
}

.alert-item.alert-l3 {
  border-left-color: #d97706;
  background: rgba(245, 158, 11, 0.05);
}

.alert-item.alert-l4 {
  border-left-color: #2563eb;
  background: rgba(59, 130, 246, 0.05);
}

.alert-level {
  flex-shrink: 0;
}

.level-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
}

.alert-l1 .level-badge {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.alert-l2 .level-badge {
  background: rgba(249, 115, 22, 0.1);
  color: #ea580c;
}

.alert-l3 .level-badge {
  background: rgba(245, 158, 11, 0.1);
  color: #d97706;
}

.alert-l4 .level-badge {
  background: rgba(59, 130, 246, 0.1);
  color: #2563eb;
}

.alert-content {
  flex: 1;
}

.alert-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.alert-desc {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.alert-time {
  font-size: 11px;
  color: var(--text-disabled);
}

.view-all {
  font-size: 12px;
  color: var(--primary);
  text-decoration: none;
}

.view-all:hover {
  text-decoration: underline;
}

/* Today Summary */
.summary-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.summary-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.summary-icon.feeding {
  background: rgba(14, 165, 233, 0.1);
  color: #0ea5e9;
}

.summary-icon.net {
  background: rgba(20, 184, 166, 0.1);
  color: #14b8a6;
}

.summary-icon.working {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.summary-content {
  flex: 1;
}

.summary-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.summary-value {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

/* Responsive */
@media (max-width: 1400px) {
  .dashboard-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .dashboard-card.full-width {
    grid-column: span 2;
  }
}

@media (max-width: 768px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-card.full-width {
    grid-column: span 1;
  }

  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .weather-list {
    grid-template-columns: 1fr;
  }
}
</style>
