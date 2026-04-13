<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import { ArrowLeft, TrendingUp, Thermometer, Target, Calendar } from 'lucide-vue-next'
import * as echarts from 'echarts'

const route = useRoute()
const router = useRouter()
const dataStore = useDataStore()

const batch = ref(null)
const cage = ref(null)
let growthChart = null
let sgrChart = null

const batchId = computed(() => route.params.batchId)

function findBatch() {
  batch.value = dataStore.batches.find(b => b.id === batchId.value)
  if (batch.value) {
    cage.value = dataStore.cages.find(c => c.id === batch.value.cageId)
  }
}

function initGrowthChart() {
  if (!batch.value) return

  const chartDom = document.getElementById('growth-chart')
  if (!chartDom) return

  growthChart = echarts.init(chartDom)

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' }
    },
    legend: {
      data: ['体重 (g)', '水温 (℃)'],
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
      data: batch.value.growthData.map(d => d.date.slice(0, 7))
    },
    yAxis: [
      {
        type: 'value',
        name: '体重 (g)',
        position: 'left',
        axisLine: { show: true, lineStyle: { color: '#0ea5e9' } },
        splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' } }
      },
      {
        type: 'value',
        name: '水温 (℃)',
        position: 'right',
        axisLine: { show: true, lineStyle: { color: '#f59e0b' } },
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: '体重 (g)',
        type: 'line',
        smooth: true,
        data: batch.value.growthData.map(d => d.weight),
        itemStyle: { color: '#0ea5e9' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(14, 165, 233, 0.3)' },
            { offset: 1, color: 'rgba(14, 165, 233, 0.05)' }
          ])
        }
      },
      {
        name: '水温 (℃)',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: batch.value.growthData.map(d => d.temp),
        itemStyle: { color: '#f59e0b' }
      }
    ]
  }

  growthChart.setOption(option)
}

function initSGRChart() {
  if (!batch.value) return

  const chartDom = document.getElementById('sgr-chart')
  if (!chartDom) return

  sgrChart = echarts.init(chartDom)

  // Calculate SGR for each period
  const sgrData = []
  const growthData = batch.value.growthData
  for (let i = 1; i < growthData.length; i++) {
    const prev = growthData[i - 1]
    const curr = growthData[i]
    const days = 30 // Approximate days between samples
    const sgr = ((Math.log(curr.weight) - Math.log(prev.weight)) / days) * 100
    sgrData.push({
      month: curr.date.slice(0, 7),
      sgr: sgr.toFixed(2),
      temp: curr.temp
    })
  }

  const option = {
    tooltip: { trigger: 'axis' },
    legend: {
      data: ['SGR (%/天)', '水温 (℃)'],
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
      data: sgrData.map(d => d.month)
    },
    yAxis: [
      {
        type: 'value',
        name: 'SGR (%/天)',
        position: 'left',
        axisLine: { show: true, lineStyle: { color: '#10b981' } },
        splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' } }
      },
      {
        type: 'value',
        name: '水温 (℃)',
        position: 'right',
        axisLine: { show: true, lineStyle: { color: '#f59e0b' } },
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: 'SGR (%/天)',
        type: 'bar',
        data: sgrData.map(d => d.sgr),
        itemStyle: { color: '#10b981' }
      },
      {
        name: '水温 (℃)',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: sgrData.map(d => d.temp),
        itemStyle: { color: '#f59e0b' }
      }
    ]
  }

  sgrChart.setOption(option)
}

function handleResize() {
  growthChart?.resize()
  sgrChart?.resize()
}

onMounted(() => {
  findBatch()
  setTimeout(() => {
    initGrowthChart()
    initSGRChart()
  }, 100)
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  growthChart?.dispose()
  sgrChart?.dispose()
})

const speciesInfo = computed(() => {
  if (!batch.value) return null
  return appStore.speciesConfig[batch.value.species]
})

import { useAppStore } from '@/stores/app'
const appStore = useAppStore()
</script>

<template>
  <div class="batch-growth-chart" v-if="batch">
    <!-- Back Button -->
    <div class="back-bar">
      <el-button @click="router.back()" icon="ArrowLeft">返回生长概览</el-button>
      <h2 class="page-title">{{ batch.cageName }} - {{ batch.speciesName }} 生长曲线</h2>
    </div>

    <!-- Batch Info -->
    <div class="info-bar">
      <div class="info-item">
        <Calendar :size="18" />
        <span class="label">入苗日期：</span>
        <span class="value">{{ batch.stockDate }}</span>
      </div>
      <div class="info-item">
        <Target :size="18" />
        <span class="label">目标规格：</span>
        <span class="value">{{ batch.targetWeight }}g</span>
      </div>
      <div class="info-item">
        <TrendingUp :size="18" />
        <span class="label">当前均重：</span>
        <span class="value highlight">{{ batch.avgWeight }}g</span>
      </div>
      <div class="info-item">
        <Thermometer :size="18" />
        <span class="label">适温范围：</span>
        <span class="value" v-if="speciesInfo">{{ speciesInfo.optimalTemp[0] }}~{{ speciesInfo.optimalTemp[1] }}℃</span>
      </div>
    </div>

    <!-- Growth Chart -->
    <div class="chart-card">
      <div class="card-header">
        <h3 class="card-title">体重增长与水温关联曲线</h3>
      </div>
      <div id="growth-chart" class="chart-container"></div>
      <p class="chart-note">
        注：图表展示了体重增长与水温的关系。可见在春秋适温期（{{ speciesInfo?.optimalTemp[0] }}~{{ speciesInfo?.optimalTemp[1] }}℃）生长较快，
        夏季高温和冬季低温时生长放缓。
      </p>
    </div>

    <!-- SGR Chart -->
    <div class="chart-card">
      <div class="card-header">
        <h3 class="card-title">特定增长率 (SGR) 趋势</h3>
      </div>
      <div id="sgr-chart" class="chart-container"></div>
      <p class="chart-note">
        注：SGR = (ln W₂ − ln W₁) / (t₂ − t₁) × 100，表示每日体重增长率百分比。
      </p>
    </div>

    <!-- Growth Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">当前规格完成率</div>
        <div class="stat-value">{{ batch.progress }}%</div>
        <el-progress :percentage="batch.progress" :stroke-width="6" :show-text="false" />
      </div>
      <div class="stat-card">
        <div class="stat-label">特定增长率 (SGR)</div>
        <div class="stat-value">{{ batch.sgr }}%/天</div>
        <div class="stat-desc">过去 30 天平均</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">饵料系数 (FCR)</div>
        <div class="stat-value">{{ batch.fcr }}</div>
        <div class="stat-desc">累计投料量 / 净增生物量</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">成活率</div>
        <div class="stat-value">{{ batch.survivalRate }}%</div>
        <div class="stat-desc">({{ batch.currentCount }}/{{ batch.initialCount }})</div>
      </div>
    </div>
  </div>

  <el-empty v-else description="未找到批次数据" />
</template>

<style scoped>
.batch-growth-chart {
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

.info-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  background: var(--surface);
  padding: 20px;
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

.info-item .value.highlight {
  color: #0ea5e9;
  font-weight: 600;
}

.chart-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.card-header {
  margin-bottom: 16px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.chart-container {
  height: 350px;
  width: 100%;
}

.chart-note {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 16px 0 0 0;
  padding: 12px;
  background: #f8fafc;
  border-radius: var(--radius-sm);
  line-height: 1.6;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat-card {
  background: var(--surface);
  padding: 20px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.stat-label {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.stat-desc {
  font-size: 12px;
  color: var(--text-disabled);
}

@media (max-width: 768px) {
  .info-bar {
    flex-direction: column;
    gap: 12px;
  }
}
</style>
