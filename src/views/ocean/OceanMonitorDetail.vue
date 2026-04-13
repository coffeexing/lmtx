<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useDataStore } from '@/stores/data'
import {
  Thermometer,
  Droplet,
  Wind,
  Waves,
  Zap,
  Eye,
  ArrowLeft,
  TrendingUp
} from 'lucide-vue-next'
import * as echarts from 'echarts'
import { getHistoryData } from '@/services/mockData'

const route = useRoute()
const dataStore = useDataStore()

const station = ref(null)
const historyData = ref([])
const timeRange = ref('24h')
let chartInstance = null

const stationId = computed(() => route.params.stationId)

// Find station by ID
function findStation() {
  station.value = dataStore.oceanStations.find(s => s.id === stationId.value)
  if (station.value) {
    historyData.value = getHistoryData(stationId.value, 24)
  }
}

// Initialize chart
function initChart() {
  const chartDom = document.getElementById('history-chart')
  if (!chartDom) return

  chartInstance = echarts.init(chartDom)

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' }
    },
    legend: {
      data: ['水温', '盐度', '溶解氧', 'pH', '叶绿素 a'],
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
      data: historyData.value.map(d => {
        const time = new Date(d.time)
        return `${time.getHours()}:00`
      })
    },
    yAxis: [
      {
        type: 'value',
        name: '温度 (℃)',
        position: 'left',
        axisLine: { show: true, lineStyle: { color: '#0ea5e9' } },
        splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' } }
      },
      {
        type: 'value',
        name: '其他指标',
        position: 'right',
        axisLine: { show: true },
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: '水温',
        type: 'line',
        smooth: true,
        data: historyData.value.map(d => d.temperature.toFixed(1)),
        itemStyle: { color: '#0ea5e9' }
      },
      {
        name: '盐度',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: historyData.value.map(d => d.salinity.toFixed(1)),
        itemStyle: { color: '#3b82f6' }
      },
      {
        name: '溶解氧',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: historyData.value.map(d => d.DO.toFixed(1)),
        itemStyle: { color: '#10b981' }
      },
      {
        name: 'pH',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: historyData.value.map(d => d.pH.toFixed(2)),
        itemStyle: { color: '#8b5cf6' }
      },
      {
        name: '叶绿素 a',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: historyData.value.map(d => d.chlorophyll.toFixed(1)),
        itemStyle: { color: '#f59e0b' }
      }
    ]
  }

  chartInstance.setOption(option)
}

function handleResize() {
  chartInstance?.resize()
}

onMounted(() => {
  findStation()
  setTimeout(() => {
    initChart()
  }, 100)
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})

function getThresholdStatus(value, min, max) {
  if (value < min || value > max) return 'exceeded'
  if (value < min * 1.05 || value > max * 0.95) return 'warning'
  return 'normal'
}

// Reference ranges for Dalian offshore
const referenceRanges = {
  temperature: { min: 0, max: 26, unit: '℃' },
  salinity: { min: 28, max: 33, unit: '‰' },
  DO: { min: 6.0, max: 12, unit: 'mg/L' },
  pH: { min: 7.8, max: 8.4, unit: '' },
  ORP: { min: 200, max: 450, unit: 'mV' },
  turbidity: { min: 0, max: 5, unit: 'NTU' },
  chlorophyll: { min: 1, max: 10, unit: 'μg/L' }
}
</script>

<template>
  <div class="ocean-monitor-detail" v-if="station">
    <!-- Back Button -->
    <div class="back-bar">
      <el-button @click="$router.back()" icon="ArrowLeft">返回监测列表</el-button>
      <h2 class="page-title">{{ station.name }}</h2>
    </div>

    <!-- Station Info -->
    <div class="station-info-bar">
      <div class="info-item">
        <span class="label">类型：</span>
        <span class="value">{{ station.type }}</span>
      </div>
      <div class="info-item">
        <span class="label">位置：</span>
        <span class="value">{{ station.location }}</span>
      </div>
      <div class="info-item">
        <span class="label">坐标：</span>
        <span class="value">{{ station.lat }}°N, {{ station.lng }}°E</span>
      </div>
      <div class="info-item">
        <span class="label">状态：</span>
        <el-tag :type="station.status === 'normal' ? 'success' : station.status === 'warning' ? 'warning' : 'danger'">
          {{ station.status === 'normal' ? '正常' : station.status === 'warning' ? '预警' : '告警' }}
        </el-tag>
      </div>
      <div class="info-item">
        <span class="label">更新时间：</span>
        <span class="value">{{ new Date(station.updateTime).toLocaleString('zh-CN') }}</span>
      </div>
    </div>

    <!-- Real-time Data Cards -->
    <div class="data-cards-grid">
      <div class="data-card">
        <div class="card-icon temperature">
          <Thermometer :size="24" />
        </div>
        <div class="card-content">
          <div class="card-label">水温</div>
          <div class="card-value">
            {{ station.data.temperature?.toFixed(1) }}
            <span class="unit">℃</span>
          </div>
          <div class="card-range">
            参考：{{ referenceRanges.temperature.min }}~{{ referenceRanges.temperature.max }}℃
          </div>
        </div>
      </div>

      <div class="data-card">
        <div class="card-icon salinity">
          <Droplet :size="24" />
        </div>
        <div class="card-content">
          <div class="card-label">盐度</div>
          <div class="card-value">
            {{ station.data.salinity?.toFixed(1) }}
            <span class="unit">‰</span>
          </div>
          <div class="card-range">
            参考：{{ referenceRanges.salinity.min }}~{{ referenceRanges.salinity.max }}‰
          </div>
        </div>
      </div>

      <div class="data-card">
        <div class="card-icon do">
          <Wind :size="24" />
        </div>
        <div class="card-content">
          <div class="card-label">溶解氧</div>
          <div class="card-value">
            {{ station.data.DO?.toFixed(1) }}
            <span class="unit">mg/L</span>
          </div>
          <div class="card-range">
            参考：≥{{ referenceRanges.DO.min }}mg/L
          </div>
        </div>
      </div>

      <div class="data-card">
        <div class="card-icon ph">
          <Waves :size="24" />
        </div>
        <div class="card-content">
          <div class="card-label">pH</div>
          <div class="card-value">
            {{ station.data.pH?.toFixed(2) }}
          </div>
          <div class="card-range">
            参考：{{ referenceRanges.pH.min }}~{{ referenceRanges.pH.max }}
          </div>
        </div>
      </div>

      <div class="data-card">
        <div class="card-icon orp">
          <Zap :size="24" />
        </div>
        <div class="card-content">
          <div class="card-label">ORP</div>
          <div class="card-value">
            {{ station.data.ORP }}
            <span class="unit">mV</span>
          </div>
          <div class="card-range">
            参考：{{ referenceRanges.ORP.min }}~{{ referenceRanges.ORP.max }}mV
          </div>
        </div>
      </div>

      <div class="data-card">
        <div class="card-icon turbidity">
          <Eye :size="24" />
        </div>
        <div class="card-content">
          <div class="card-label">浊度</div>
          <div class="card-value">
            {{ station.data.turbidity?.toFixed(1) }}
            <span class="unit">NTU</span>
          </div>
          <div class="card-range">
            参考：≤{{ referenceRanges.turbidity.max }}NTU
          </div>
        </div>
      </div>

      <div class="data-card">
        <div class="card-icon chlorophyll">
          <TrendingUp :size="24" />
        </div>
        <div class="card-content">
          <div class="card-label">叶绿素 a</div>
          <div class="card-value">
            {{ station.data.chlorophyll?.toFixed(1) }}
            <span class="unit">μg/L</span>
          </div>
          <div class="card-range">
            参考：{{ referenceRanges.chlorophyll.min }}~{{ referenceRanges.chlorophyll.max }}μg/L
          </div>
        </div>
      </div>

      <div class="data-card" v-if="station.data.flowSpeed">
        <div class="card-icon flow">
          <Waves :size="24" />
        </div>
        <div class="card-content">
          <div class="card-label">流速/流向</div>
          <div class="card-value">
            {{ station.data.flowSpeed }}m/s
            <span class="unit" v-if="station.data.flowDirection">{{ station.data.flowDirection }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- History Chart -->
    <div class="chart-section">
      <div class="section-header">
        <h3 class="section-title">历史趋势</h3>
        <el-radio-group v-model="timeRange" size="small">
          <el-radio-button label="6h">6h</el-radio-button>
          <el-radio-button label="24h">24h</el-radio-button>
          <el-radio-button label="7d">7d</el-radio-button>
          <el-radio-button label="30d">30d</el-radio-button>
        </el-radio-group>
      </div>
      <div id="history-chart" class="chart-container"></div>
    </div>
  </div>

  <el-empty v-else description="未找到监测站信息" />
</template>

<style scoped>
.ocean-monitor-detail {
  padding: 0;
}

.back-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.station-info-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  background: var(--surface);
  padding: 16px 20px;
  border-radius: var(--radius-lg);
  margin-bottom: 24px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-item .label {
  font-size: 13px;
  color: var(--text-secondary);
}

.info-item .value {
  font-size: 14px;
  color: var(--text-primary);
}

.data-cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.data-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--surface);
  padding: 20px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.card-icon {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-icon.temperature {
  background: rgba(14, 165, 233, 0.1);
  color: #0ea5e9;
}

.card-icon.salinity {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.card-icon.do {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.card-icon.ph {
  background: rgba(139, 92, 246, 0.1);
  color: #8b5cf6;
}

.card-icon.orp {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.card-icon.turbidity {
  background: rgba(148, 163, 184, 0.1);
  color: #64748b;
}

.card-icon.chlorophyll {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.card-icon.flow {
  background: rgba(14, 165, 233, 0.1);
  color: #0ea5e9;
}

.card-content {
  flex: 1;
}

.card-label {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.card-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.card-value .unit {
  font-size: 12px;
  font-weight: 400;
  color: var(--text-secondary);
  margin-left: 4px;
}

.card-range {
  font-size: 11px;
  color: var(--text-disabled);
}

.chart-section {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.chart-container {
  height: 400px;
  width: 100%;
}

@media (max-width: 768px) {
  .data-cards-grid {
    grid-template-columns: 1fr;
  }

  .station-info-bar {
    flex-direction: column;
    gap: 12px;
  }
}
</style>
