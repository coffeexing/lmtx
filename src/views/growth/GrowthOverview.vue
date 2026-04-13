<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import { TrendingUp, Fish, Target, Calendar } from 'lucide-vue-next'

const router = useRouter()
const dataStore = useDataStore()

const filterSpecies = ref('all')
const filterBlock = ref('all')

const batches = computed(() => {
  return dataStore.batches.filter(batch => {
    const matchSpecies = filterSpecies.value === 'all' || batch.species === filterSpecies.value
    const cage = dataStore.cages.find(c => c.id === batch.cageId)
    const matchBlock = filterBlock.value === 'all' || cage?.block === filterBlock.value
    return matchSpecies && matchBlock
  })
})

const cageBlocks = computed(() => {
  const blocks = new Set(dataStore.cages.map(c => c.block))
  return Array.from(blocks)
})

const speciesOptions = computed(() => {
  const species = new Set(dataStore.batches.map(b => b.species))
  return Array.from(species).map(s => ({
    value: s,
    label: dataStore.batches.find(b => b.species === s)?.speciesName || s
  }))
})

function navigateToBatch(batchId) {
  router.push(`/growth/${batchId}`)
}

function getProgressColor(progress) {
  if (progress >= 90) return '#10b981'
  if (progress >= 70) return '#3b82f6'
  if (progress >= 50) return '#f59e0b'
  return '#ef4444'
}

const summary = computed(() => {
  const batches = dataStore.batches
  return {
    total: batches.length,
    avgSurvivalRate: (batches.reduce((sum, b) => sum + b.survivalRate, 0) / batches.length).toFixed(1),
    avgFCR: (batches.reduce((sum, b) => sum + b.fcr, 0) / batches.length).toFixed(2),
    totalStock: batches.reduce((sum, b) => sum + b.currentCount, 0)
  }
})
</script>

<template>
  <div class="growth-overview">
    <!-- Summary Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">
          <Fish :size="24" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ summary.total }}</div>
          <div class="stat-label">养殖批次</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <Target :size="24" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ summary.avgSurvivalRate }}%</div>
          <div class="stat-label">平均成活率</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <TrendingUp :size="24" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ summary.avgFCR }}</div>
          <div class="stat-label">平均饵料系数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <Calendar :size="24" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ (summary.totalStock / 10000).toFixed(1) }}万</div>
          <div class="stat-label">总存栏尾数</div>
        </div>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="filter-left">
        <el-select
          v-model="filterSpecies"
          placeholder="养殖品种"
          clearable
          style="width: 180px"
        >
          <el-option label="全部" value="all" />
          <el-option
            v-for="opt in speciesOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
        <el-select
          v-model="filterBlock"
          placeholder="区块"
          clearable
          style="width: 120px; margin-left: 12px"
        >
          <el-option label="全部" value="all" />
          <el-option v-for="block in cageBlocks" :key="block" :label="block" :value="block" />
        </el-select>
      </div>
      <div class="filter-right">
        <router-link to="/growth/harvest">
          <el-button type="primary">收获预测</el-button>
        </router-link>
      </div>
    </div>

    <!-- Batch Cards -->
    <div class="batch-grid">
      <div
        v-for="batch in batches"
        :key="batch.id"
        class="batch-card"
        @click="navigateToBatch(batch.id)"
      >
        <div class="batch-header">
          <div class="batch-info">
            <h3 class="batch-cage">{{ batch.cageName }}</h3>
            <span class="batch-species">{{ batch.speciesName }}</span>
          </div>
          <el-tag size="small" effect="plain">{{ batch.block }}</el-tag>
        </div>

        <div class="batch-stats">
          <div class="stat-row">
            <span class="stat-label">入苗日期</span>
            <span class="stat-value">{{ batch.stockDate }}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">当前尾数</span>
            <span class="stat-value">{{ batch.currentCount.toLocaleString() }}尾</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">当前均重</span>
            <span class="stat-value highlight">{{ batch.avgWeight }}g</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">成活率</span>
            <span class="stat-value">{{ batch.survivalRate }}%</span>
          </div>
        </div>

        <div class="progress-section">
          <div class="progress-header">
            <span class="progress-label">生长进度</span>
            <span class="progress-value">{{ batch.progress }}%</span>
          </div>
          <el-progress
            :percentage="batch.progress"
            :stroke-width="8"
            :show-text="false"
            :color="getProgressColor(batch.progress)"
          />
          <div class="progress-detail">
            <span>目标：{{ batch.targetWeight }}g</span>
            <span>SGR: {{ batch.sgr }}%/天</span>
            <span>FCR: {{ batch.fcr }}</span>
          </div>
        </div>

        <div class="batch-footer">
          <el-button type="primary" size="small" @click.stop="navigateToBatch(batch.id)">
            查看生长曲线
          </el-button>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <el-empty v-if="batches.length === 0" description="暂无养殖批次数据" />
  </div>
</template>

<style scoped>
.growth-overview {
  padding: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--surface);
  padding: 20px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(14, 165, 233, 0.1);
  color: #0ea5e9;
  flex-shrink: 0;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
}

.stat-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  background: var(--surface);
  padding: 16px 20px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.filter-left {
  display: flex;
  align-items: center;
}

.batch-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.batch-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  cursor: pointer;
  transition: all 0.2s;
}

.batch-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.batch-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.batch-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.batch-cage {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.batch-species {
  font-size: 13px;
  color: var(--text-secondary);
}

.batch-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.stat-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-row .stat-label {
  font-size: 11px;
  color: var(--text-secondary);
}

.stat-row .stat-value {
  font-size: 14px;
  color: var(--text-primary);
}

.stat-row .stat-value.highlight {
  color: #0ea5e9;
  font-weight: 600;
}

.progress-section {
  margin-bottom: 16px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.progress-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.progress-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.progress-detail {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--border);
  font-size: 12px;
  color: var(--text-secondary);
}

.batch-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

@media (max-width: 768px) {
  .batch-grid {
    grid-template-columns: 1fr;
  }

  .filter-bar {
    flex-direction: column;
    gap: 12px;
  }
}
</style>
