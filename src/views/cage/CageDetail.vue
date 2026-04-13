<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import {
  Fish,
  Waves,
  Thermometer,
  Eye,
  Zap,
  Droplet,
  Wind,
  ArrowLeft,
  Activity,
  Skull,
  Lightbulb,
  Fan,
  Utensils
} from 'lucide-vue-next'
import * as echarts from 'echarts'

const route = useRoute()
const router = useRouter()
const dataStore = useDataStore()

const cage = ref(null)
const sensorData = ref(null)
let growthChart = null

const cageId = computed(() => route.params.cageId)

function findCage() {
  cage.value = dataStore.cages.find(c => c.id === cageId.value)
  if (cage.value?.sensorId) {
    sensorData.value = dataStore.oceanStations.find(s => s.id === cage.value.sensorId)
  }
}

function initGrowthChart() {
  const batch = dataStore.batches.find(b => b.cageId === cageId.value)
  if (!batch) return

  const chartDom = document.getElementById('growth-chart')
  if (!chartDom) return

  growthChart = echarts.init(chartDom)

  // Cage growth chart - Area style with gradient fill (different from ocean monitor)
  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#10b981',
      textStyle: { color: '#1f2937' }
    },
    legend: {
      data: ['体重增长', '目标生长曲线'],
      bottom: 0,
      itemWidth: 20,
      itemHeight: 10
    },
    grid: {
      left: '5%',
      right: '8%',
      bottom: '18%',
      top: '12%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: batch.growthData.map(d => d.date.slice(0, 7)),
      axisLine: { lineStyle: { color: '#d1d5db' } },
      axisTick: { show: false }
    },
    yAxis: {
      type: 'value',
      name: '体重 (g)',
      nameTextStyle: { color: '#6b7280', padding: [0, 0, 0, 0] },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#f3f4f6', type: 'solid' } }
    },
    series: [
      {
        name: '体重增长',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        data: batch.growthData.map(d => d.weight),
        itemStyle: {
          color: '#10b981',
          shadowColor: 'rgba(16, 185, 129, 0.5)',
          shadowBlur: 10
        },
        lineStyle: {
          width: 4,
          shadowColor: 'rgba(16, 185, 129, 0.3)',
          shadowBlur: 10,
          shadowOffsetY: 5
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(16, 185, 129, 0.5)' },
            { offset: 1, color: 'rgba(16, 185, 129, 0.05)' }
          ])
        }
      },
      {
        name: '目标生长曲线',
        type: 'line',
        smooth: true,
        symbol: 'none',
        data: batch.growthData.map((d, i) => d.weight * (1 + i * 0.02)),
        itemStyle: { color: '#f59e0b' },
        lineStyle: {
          width: 2,
          type: 'dashed'
        }
      }
    ]
  }

  growthChart.setOption(option)
}

onMounted(() => {
  findCage()
  setTimeout(() => {
    initGrowthChart()
  }, 100)
})

function getStatusClass(status) {
  const map = {
    normal: 'normal',
    warning: 'warning',
    alert: 'alert'
  }
  return map[status] || 'normal'
}

function getStatusText(status) {
  const map = {
    normal: '正常',
    warning: '预警',
    alert: '告警'
  }
  return map[status] || '正常'
}

function getNetStatusText(status) {
  const map = {
    normal: '正常',
    clean_needed: '需清洗',
    change_needed: '需更换'
  }
  return map[status] || '正常'
}

const speciesInfo = computed(() => {
  if (!cage.value) return null
  return appStore.speciesConfig[cage.value.species]
})

import { useAppStore } from '@/stores/app'
const appStore = useAppStore()
</script>

<template>
  <div class="cage-detail" v-if="cage">
    <!-- Back Button -->
    <div class="back-bar">
      <el-button @click="router.back()" icon="ArrowLeft">返回网箱列表</el-button>
      <h2 class="page-title">{{ cage.name }} - {{ cage.speciesName }}</h2>
    </div>

    <div class="detail-grid">
      <!-- Basic Info -->
      <div class="detail-card">
        <div class="card-header">
          <h3 class="card-title">基本信息</h3>
          <el-tag :type="cage.status === 'normal' ? 'success' : cage.status === 'warning' ? 'warning' : 'danger'">
            {{ getStatusText(cage.status) }}
          </el-tag>
        </div>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">所在区块</span>
            <span class="value">{{ cage.block }}</span>
          </div>
          <div class="info-item">
            <span class="label">网箱规格</span>
            <span class="value">周长{{ cage.spec?.perimeter }}m</span>
          </div>
          <div class="info-item">
            <span class="label">网箱材质</span>
            <span class="value">{{ cage.spec?.material }}</span>
          </div>
          <div class="info-item">
            <span class="label">网衣目数</span>
            <span class="value">{{ cage.spec?.mesh }}mm</span>
          </div>
          <div class="info-item">
            <span class="label">养殖水深</span>
            <span class="value">{{ cage.waterDepth }}m</span>
          </div>
          <div class="info-item">
            <span class="label">入苗日期</span>
            <span class="value">{{ cage.stockDate }}</span>
          </div>
        </div>
      </div>

      <!-- Stock Info -->
      <div class="detail-card">
        <div class="card-header">
          <h3 class="card-title">养殖信息</h3>
        </div>
        <div class="stock-stats">
          <div class="stock-stat">
            <Fish :size="24" />
            <div>
              <div class="stat-label">当前尾数</div>
              <div class="stat-value">{{ cage.stockCount.toLocaleString() }}尾</div>
            </div>
          </div>
          <div class="stock-stat">
            <Thermometer :size="24" />
            <div>
              <div class="stat-label">当前均重</div>
              <div class="stat-value">{{ cage.avgWeight }}g</div>
            </div>
          </div>
          <div class="stock-stat">
            <Activity :size="24" />
            <div>
              <div class="stat-label">鱼群活跃度</div>
              <div class="stat-value" :class="{ low: cage.fishActivity < 60 }">
                {{ cage.fishActivity }}%
              </div>
            </div>
          </div>
        </div>
        <div class="species-ranges" v-if="speciesInfo">
          <div class="range-item">
            <span class="range-label">最适水温</span>
            <span class="range-value">{{ speciesInfo.optimalTemp[0] }}~{{ speciesInfo.optimalTemp[1] }}℃</span>
          </div>
          <div class="range-item">
            <span class="range-label">适宜盐度</span>
            <span class="range-value">{{ speciesInfo.optimalSalinity[0] }}~{{ speciesInfo.optimalSalinity[1] }}‰</span>
          </div>
          <div class="range-item">
            <span class="range-label">最低 DO</span>
            <span class="range-value">≥{{ speciesInfo.minDO }}mg/L</span>
          </div>
        </div>
      </div>

      <!-- Sensor Data -->
      <div class="detail-card full-width" v-if="sensorData">
        <div class="card-header">
          <h3 class="card-title">关联传感器实时数据</h3>
          <span class="card-subtitle">{{ sensorData.name }}</span>
        </div>
        <div class="sensor-grid">
          <div class="sensor-card">
            <div class="sensor-icon temperature">
              <Thermometer :size="20" />
            </div>
            <div class="sensor-value">
              {{ sensorData.data.temperature?.toFixed(1) }}℃
            </div>
            <div class="sensor-label">水温</div>
          </div>
          <div class="sensor-card">
            <div class="sensor-icon salinity">
              <Droplet :size="20" />
            </div>
            <div class="sensor-value">
              {{ sensorData.data.salinity?.toFixed(1) }}‰
            </div>
            <div class="sensor-label">盐度</div>
          </div>
          <div class="sensor-card">
            <div class="sensor-icon do">
              <Wind :size="20" />
            </div>
            <div class="sensor-value">
              {{ sensorData.data.DO?.toFixed(1) }}mg/L
            </div>
            <div class="sensor-label">溶解氧</div>
          </div>
          <div class="sensor-card">
            <div class="sensor-icon ph">
              <Waves :size="20" />
            </div>
            <div class="sensor-value">
              {{ sensorData.data.pH?.toFixed(2) }}
            </div>
            <div class="sensor-label">pH</div>
          </div>
          <div class="sensor-card">
            <div class="sensor-icon orp">
              <Zap :size="20" />
            </div>
            <div class="sensor-value">
              {{ sensorData.data.ORP }}mV
            </div>
            <div class="sensor-label">ORP</div>
          </div>
          <div class="sensor-card">
            <div class="sensor-icon turbidity">
              <Eye :size="20" />
            </div>
            <div class="sensor-value">
              {{ sensorData.data.turbidity?.toFixed(1) }}NTU
            </div>
            <div class="sensor-label">浊度</div>
          </div>
        </div>
      </div>

      <!-- Growth Chart -->
      <div class="detail-card full-width">
        <div class="card-header">
          <h3 class="card-title">生长趋势与水温关联</h3>
        </div>
        <div id="growth-chart" class="chart-container"></div>
      </div>

      <!-- Equipment Status -->
      <div class="detail-card">
        <div class="card-header">
          <h3 class="card-title">设备状态</h3>
        </div>
        <div class="equipment-list">
          <div class="equipment-item">
            <Lightbulb :size="20" />
            <span>水下灯</span>
            <el-tag :type="cage.equipment?.light ? 'success' : 'info'" size="small">
              {{ cage.equipment?.light ? '运行中' : '未配置' }}
            </el-tag>
          </div>
          <div class="equipment-item">
            <Fan :size="20" />
            <span>增氧设备</span>
            <el-tag :type="cage.equipment?.aerator ? 'success' : 'info'" size="small">
              {{ cage.equipment?.aerator ? '运行中' : '未配置' }}
            </el-tag>
          </div>
          <div class="equipment-item">
            <Utensils :size="20" />
            <span>投料机</span>
            <el-tag :type="cage.equipment?.feeder ? 'success' : 'info'" size="small">
              {{ cage.equipment?.feeder ? '运行中' : '未配置' }}
            </el-tag>
          </div>
        </div>
      </div>

      <!-- Net Status -->
      <div class="detail-card">
        <div class="card-header">
          <h3 class="card-title">网衣状态</h3>
        </div>
        <div class="net-status-display">
          <el-tag
            :type="cage.netStatus === 'normal' ? 'success' : cage.netStatus === 'clean_needed' ? 'warning' : 'danger'"
            size="large"
          >
            {{ getNetStatusText(cage.netStatus) }}
          </el-tag>
          <p class="status-note" v-if="cage.netStatus === 'clean_needed'">
            建议安排高压水枪清洗作业
          </p>
          <p class="status-note" v-if="cage.netStatus === 'change_needed'">
            建议更换大目数网衣
          </p>
        </div>
      </div>

      <!-- Death Records -->
      <div class="detail-card full-width">
        <div class="card-header">
          <h3 class="card-title">死亡记录</h3>
        </div>
        <el-empty v-if="!cage.deathRecords || cage.deathRecords.length === 0" description="无死亡记录" :image-size="80" />
        <el-table v-else :data="cage.deathRecords" style="width: 100%" border>
          <el-table-column prop="date" label="日期" width="150" />
          <el-table-column prop="count" label="数量" width="100">
            <template #default="{ row }">
              {{ row.count }}尾
            </template>
          </el-table-column>
          <el-table-column prop="reason" label="可能原因" />
        </el-table>
      </div>
    </div>
  </div>

  <el-empty v-else description="未找到网箱信息" />
</template>

<style scoped>
.cage-detail {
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

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.detail-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.detail-card.full-width {
  grid-column: span 2;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.card-subtitle {
  font-size: 13px;
  color: var(--text-secondary);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-item .label {
  font-size: 12px;
  color: var(--text-secondary);
}

.info-item .value {
  font-size: 14px;
  color: var(--text-primary);
}

.stock-stats {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 16px;
}

.stock-stat {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f8fafc;
  border-radius: var(--radius-md);
}

.stock-stat .stat-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.stock-stat .stat-value {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.stock-stat .stat-value.low {
  color: #f59e0b;
}

.species-ranges {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.range-item {
  display: flex;
  justify-content: space-between;
}

.range-item .range-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.range-item .range-value {
  font-size: 13px;
  font-weight: 500;
  color: var(--primary);
}

.sensor-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
}

.sensor-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  background: #f8fafc;
  border-radius: var(--radius-md);
}

.sensor-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}

.sensor-icon.temperature {
  background: rgba(14, 165, 233, 0.1);
  color: #0ea5e9;
}

.sensor-icon.salinity {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.sensor-icon.do {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.sensor-icon.ph {
  background: rgba(139, 92, 246, 0.1);
  color: #8b5cf6;
}

.sensor-icon.orp {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.sensor-icon.turbidity {
  background: rgba(148, 163, 184, 0.1);
  color: #64748b;
}

.sensor-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.sensor-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.equipment-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.equipment-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f8fafc;
  border-radius: var(--radius-md);
}

.equipment-item span:nth-child(2) {
  flex: 1;
  font-size: 14px;
  color: var(--text-primary);
}

.net-status-display {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.status-note {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0;
}

.chart-container {
  height: 350px;
  width: 100%;
}

@media (max-width: 1024px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }

  .detail-card.full-width {
    grid-column: span 1;
  }
}
</style>
