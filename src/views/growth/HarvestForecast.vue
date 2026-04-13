<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import { Target, Calendar, TrendingUp, Fish } from 'lucide-vue-next'

const router = useRouter()
const dataStore = useDataStore()

const batches = computed(() => {
  return dataStore.batches.map(batch => {
    const cage = dataStore.cages.find(c => c.id === batch.cageId)
    // Estimate days to target based on current SGR
    const remainingWeight = batch.targetWeight - batch.avgWeight
    const dailyGrowth = batch.avgWeight * (batch.sgr / 100)
    const daysToTarget = dailyGrowth > 0 ? Math.ceil(remainingWeight / dailyGrowth) : 999
    const estimatedDate = new Date()
    estimatedDate.setDate(estimatedDate.getDate() + daysToTarget)

    return {
      ...batch,
      cage,
      daysToTarget,
      estimatedDate
    }
  }).sort((a, b) => a.daysToTarget - b.daysToTarget)
})

function formatDate(date) {
  if (date === 999) return '生长停滞'
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN')
}

function getReadyStatus(progress) {
  if (progress >= 100) return { text: '可收获', type: 'success' }
  if (progress >= 90) return { text: '即将达标', type: 'warning' }
  if (progress >= 70) return { text: '正常生长', type: 'primary' }
  return { text: '生长中', type: 'info' }
}

function navigateToBatch(batchId) {
  router.push(`/growth/${batchId}`)
}
</script>

<template>
  <div class="harvest-forecast">
    <!-- Header Summary -->
    <div class="summary-header">
      <div class="summary-card">
        <div class="summary-icon">
          <Target :size="24" />
        </div>
        <div class="summary-content">
          <div class="summary-label">可收获批次</div>
          <div class="summary-value">
            {{ batches.filter(b => b.progress >= 100).length }}
          </div>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-icon">
          <Calendar :size="24" />
        </div>
        <div class="summary-content">
          <div class="summary-label">30 天内可收获</div>
          <div class="summary-value">
            {{ batches.filter(b => b.daysToTarget <= 30 && b.progress < 100).length }}
          </div>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-icon">
          <Fish :size="24" />
        </div>
        <div class="summary-content">
          <div class="summary-label">预计总收获量</div>
          <div class="summary-value">
            {{ (batches.filter(b => b.progress >= 90).reduce((sum, b) => sum + b.currentCount * b.avgWeight, 0) / 1000000).toFixed(1) }}吨
          </div>
        </div>
      </div>
    </div>

    <!-- Harvest Table -->
    <div class="forecast-card">
      <div class="card-header">
        <h3 class="card-title">收获预测明细</h3>
      </div>
      <el-table :data="batches" style="width: 100%" border>
        <el-table-column prop="cageName" label="网箱" width="120" />
        <el-table-column prop="speciesName" label="品种" width="120" />
        <el-table-column label="当前规格" width="120">
          <template #default="{ row }">
            {{ row.avgWeight }}g
          </template>
        </el-table-column>
        <el-table-column label="目标规格" width="120">
          <template #default="{ row }">
            {{ row.targetWeight }}g
          </template>
        </el-table-column>
        <el-table-column label="完成进度" width="150">
          <template #default="{ row }">
            <div style="display: flex; align-items: center; gap: 8px">
              <el-progress
                :percentage="row.progress"
                :stroke-width="10"
                :show-text="false"
                style="flex: 1"
                :color="row.progress >= 100 ? '#10b981' : row.progress >= 90 ? '#f59e0b' : '#3b82f6'"
              />
              <span style="font-size: 13px; font-weight: 600">{{ row.progress }}%</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="预计达标时间" width="150">
          <template #default="{ row }">
            <div style="display: flex; flex-direction: column; gap: 2px">
              <span>{{ formatDate(row.estimatedDate) }}</span>
              <span style="font-size: 12px; color: var(--text-secondary)">
                约{{ row.daysToTarget }}天
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getReadyStatus(row.progress).type" size="small">
              {{ getReadyStatus(row.progress).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="预计收获量" width="120">
          <template #default="{ row }">
            {{ ((row.currentCount * row.avgWeight) / 1000).toFixed(1) }}kg
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <router-link :to="`/growth/${row.id}`">
              <el-button type="primary" link>详情</el-button>
            </router-link>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- Market Advice -->
    <div class="advice-card">
      <div class="card-header">
        <h3 class="card-title">收获时机建议</h3>
      </div>
      <div class="advice-content">
        <div class="advice-item" v-for="batch in batches.filter(b => b.progress >= 90)" :key="batch.id">
          <div class="advice-icon">
            <Target :size="20" />
          </div>
          <div class="advice-text">
            <strong>{{ batch.cageName }}</strong>
            {{ batch.speciesName }} 当前平均体重 {{ batch.avgWeight }}g，
            {{ batch.progress >= 100 ? '已达到' : '接近' }}目标规格 {{ batch.targetWeight }}g。
            {{ batch.progress >= 100 ? '建议本周安排捕捞上市。' : `预计${formatDate(batch.estimatedDate)}可达标，建议提前联系收购商。` }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.harvest-forecast {
  padding: 0;
}

.summary-header {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--surface);
  padding: 20px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.summary-icon {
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

.summary-content {
  flex: 1;
}

.summary-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.summary-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
}

.forecast-card {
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

.advice-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 24px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.advice-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.advice-item {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: rgba(16, 185, 129, 0.05);
  border-radius: var(--radius-md);
  border-left: 3px solid #10b981;
}

.advice-icon {
  color: #10b981;
  flex-shrink: 0;
  margin-top: 2px;
}

.advice-text {
  font-size: 14px;
  color: var(--text-primary);
  line-height: 1.6;
  margin: 0;
}

.advice-text strong {
  color: #0ea5e9;
}

@media (max-width: 768px) {
  .summary-header {
    grid-template-columns: 1fr;
  }
}
</style>
