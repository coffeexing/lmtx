<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import { TrendingUp, Fish, Target, Calendar, Waves, Thermometer } from 'lucide-vue-next'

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
    <!-- Ocean-style Hero Section -->
    <div class="growth-hero">
      <div class="hero-bg">
        <div class="wave wave-1"></div>
        <div class="wave wave-2"></div>
        <div class="wave wave-3"></div>
      </div>
      <div class="hero-content">
        <div class="hero-title">
          <TrendingUp :size="48" class="hero-icon" />
          <div>
            <h1>生长趋势分析</h1>
            <p>Growth Trend Analysis System</p>
          </div>
        </div>
        <div class="hero-stats">
          <div class="hero-stat">
            <span class="stat-number">{{ summary.total }}</span>
            <span class="stat-label">养殖批次</span>
          </div>
          <div class="hero-stat success">
            <span class="stat-number">{{ summary.avgSurvivalRate }}%</span>
            <span class="stat-label">平均成活率</span>
          </div>
          <div class="hero-stat info">
            <span class="stat-number">{{ summary.avgFCR }}</span>
            <span class="stat-label">平均饵料系数</span>
          </div>
          <div class="hero-stat">
            <span class="stat-number">{{ (summary.totalStock / 10000).toFixed(1) }}万</span>
            <span class="stat-label">总存栏尾数</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="filter-left">
        <div class="search-box">
          <Search :size="18" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索批次或网箱..."
            class="search-input"
          />
        </div>
        <el-select v-model="filterSpecies" placeholder="养殖品种" clearable class="filter-select">
          <el-option label="全部" value="all" />
          <el-option
            v-for="opt in speciesOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
        <el-select v-model="filterBlock" placeholder="区块" clearable class="filter-select">
          <el-option label="全部" value="all" />
          <el-option v-for="block in cageBlocks" :key="block" :label="block" :value="block" />
        </el-select>
      </div>
      <div class="filter-right">
        <router-link to="/growth/harvest">
          <el-button type="primary" :icon="Fish">收获预测</el-button>
        </router-link>
      </div>
    </div>

    <!-- Growth Dual Panel Layout -->
    <div class="growth-layout">
      <!-- Left: Batch List -->
      <div class="batch-list-panel">
        <div class="panel-header">
          <h3>养殖批次列表</h3>
          <span class="panel-count">{{ batches.length }}个批次</span>
        </div>
        <div class="batches-list">
          <div
            v-for="batch in batches"
            :key="batch.id"
            class="batch-item"
            @click="navigateToBatch(batch.id)"
          >
            <div class="batch-icon">
              <Fish :size="20" />
            </div>
            <div class="batch-info">
              <div class="batch-header-row">
                <h4 class="batch-cage">{{ batch.cageName }}</h4>
                <el-tag size="small" effect="plain">{{ batch.block }}</el-tag>
              </div>
              <div class="batch-species">{{ batch.speciesName }}</div>
              <div class="batch-progress">
                <div class="progress-bar">
                  <div
                    class="progress-fill"
                    :style="{ width: batch.progress + '%', background: getProgressColor(batch.progress) }"
                  ></div>
                </div>
                <span class="progress-value">{{ batch.progress }}%</span>
              </div>
              <div class="batch-meta">
                <span class="meta-item">
                  <Target :size="12" />
                  当前{{ batch.currentWeight }}g
                </span>
                <span class="meta-item">
                  <Calendar :size="12" />
                  第{{ batch.growthDays }}天
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Stats & Charts -->
      <div class="growth-stats-panel">
        <!-- Species Distribution -->
        <div class="stats-card">
          <h4>品种分布</h4>
          <div class="species-bars">
            <div
              v-for="species in speciesOptions"
              :key="species.value"
              class="species-item"
            >
              <div class="species-info">
                <Fish :size="16" />
                <span class="species-name">{{ species.label }}</span>
              </div>
              <div class="species-count">
                {{ batches.filter(b => b.species === species.value).length }} 批次
              </div>
            </div>
          </div>
        </div>

        <!-- Growth Metrics -->
        <div class="stats-card">
          <h4>生长指标</h4>
          <div class="metrics-grid">
            <div class="metric-card">
              <div class="metric-icon">
                <Thermometer :size="20" />
              </div>
              <div class="metric-info">
                <span class="metric-label">平均日增重</span>
                <span class="metric-value">2.4g/天</span>
              </div>
            </div>
            <div class="metric-card">
              <div class="metric-icon">
                <Waves :size="20" />
              </div>
              <div class="metric-info">
                <span class="metric-label">平均成活率</span>
                <span class="metric-value">{{ summary.avgSurvivalRate }}%</span>
              </div>
            </div>
            <div class="metric-card">
              <div class="metric-icon">
                <Target :size="20" />
              </div>
              <div class="metric-info">
                <span class="metric-label">目标达成率</span>
                <span class="metric-value">78%</span>
              </div>
            </div>
            <div class="metric-card">
              <div class="metric-icon">
                <TrendingUp :size="20" />
              </div>
              <div class="metric-info">
                <span class="metric-label">SGR</span>
                <span class="metric-value">1.2%/天</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Progress Overview -->
        <div class="stats-card">
          <h4>生长进度概览</h4>
          <div class="progress-overview">
            <div class="progress-stage early">
              <div class="stage-indicator"></div>
              <div class="stage-info">
                <span class="stage-name">早期</span>
                <span class="stage-count">{{ batches.filter(b => b.progress < 30).length }} 批次</span>
              </div>
            </div>
            <div class="progress-stage mid">
              <div class="stage-indicator"></div>
              <div class="stage-info">
                <span class="stage-name">中期</span>
                <span class="stage-count">{{ batches.filter(b => b.progress >= 30 && b.progress < 70).length }} 批次</span>
              </div>
            </div>
            <div class="progress-stage late">
              <div class="stage-indicator"></div>
              <div class="stage-info">
                <span class="stage-name">后期</span>
                <span class="stage-count">{{ batches.filter(b => b.progress >= 70).length }} 批次</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <el-empty v-if="batches.length === 0" description="暂无生长数据" />
  </div>
</template>

<script>
import { Search } from 'lucide-vue-next'
export default {
  components: { Search }
}
</script>

<style scoped>
.growth-overview {
  padding: 0;
  background: linear-gradient(180deg, #f0fdf4 0%, #fefce8 50%, #fff 100%);
  min-height: calc(100vh - 120px);
}

/* Hero Section - Ocean Style */
.growth-hero {
  position: relative;
  background: linear-gradient(135deg, #16a34a 0%, #65a30d 50%, #84cc16 100%);
  border-radius: var(--radius-xl);
  padding: 32px;
  margin-bottom: 24px;
  overflow: hidden;
  color: #fff;
}

.hero-bg {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 120px;
  overflow: hidden;
}

.wave {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100%;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 320'%3E%3Cpath fill='rgba(255,255,255,0.1)' fill-opacity='1' d='M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z'%3E%3C/path%3E%3C/svg%3E") repeat-x;
  background-size: 1440px 320px;
  animation: wave 15s linear infinite;
}

.wave-1 { opacity: 0.3; animation-duration: 15s; }
.wave-2 { opacity: 0.2; animation-duration: 20s; animation-delay: -5s; }
.wave-3 { opacity: 0.15; animation-duration: 25s; animation-delay: -10s; }

@keyframes wave {
  0% { transform: translateX(0) translateY(0); }
  50% { transform: translateX(-25px) translateY(-5px); }
  100% { transform: translateX(0) translateY(0); }
}

.hero-content {
  position: relative;
  z-index: 1;
}

.hero-title {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.hero-icon {
  color: #86efac;
}

.hero-title h1 {
  font-size: 32px;
  font-weight: 700;
  margin: 0;
}

.hero-title p {
  font-size: 14px;
  opacity: 0.8;
  margin: 4px 0 0 0;
}

.hero-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.hero-stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  backdrop-filter: blur(10px);
}

.hero-stat.success {
  background: rgba(16, 185, 129, 0.25);
  border: 1px solid rgba(16, 185, 129, 0.4);
}

.hero-stat.info {
  background: rgba(59, 130, 246, 0.25);
  border: 1px solid rgba(59, 130, 246, 0.4);
}

.stat-number {
  font-size: 32px;
  font-weight: 700;
}

.stat-label {
  font-size: 13px;
  opacity: 0.9;
}

/* Filter Bar */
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
  gap: 12px;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-box svg {
  position: absolute;
  left: 12px;
  color: var(--text-secondary);
  pointer-events: none;
}

.search-input {
  width: 260px;
  padding: 8px 12px 8px 40px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  font-size: 14px;
  background: var(--surface);
  color: var(--text-primary);
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.1);
}

.filter-select {
  width: 140px;
}

.filter-right {
  display: flex;
  gap: 12px;
}

/* Dual Panel Layout */
.growth-layout {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 24px;
}

/* Batch List Panel */
.batch-list-panel {
  background: var(--surface);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
  background: #f8fafc;
}

.panel-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.panel-count {
  font-size: 13px;
  color: var(--text-secondary);
  background: #e2e8f0;
  padding: 2px 10px;
  border-radius: 12px;
}

.batches-list {
  padding: 12px;
  max-height: calc(100vh - 400px);
  overflow-y: auto;
}

.batch-item {
  display: flex;
  gap: 12px;
  padding: 14px;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: 8px;
  border: 1px solid var(--border);
  background: #fff;
}

.batch-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateX(4px);
}

.batch-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: #f0fdf4;
  color: #16a34a;
}

.batch-info {
  flex: 1;
  min-width: 0;
}

.batch-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.batch-cage {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.batch-species {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.batch-progress {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-value {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
  min-width: 35px;
}

.batch-meta {
  display: flex;
  gap: 12px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--text-disabled);
}

/* Growth Stats Panel */
.growth-stats-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stats-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 16px 20px;
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
}

.stats-card h4 {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 12px 0;
}

.species-bars {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.species-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #f8fafc;
  border-radius: var(--radius-sm);
}

.species-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.species-info svg {
  color: var(--primary);
}

.species-name {
  font-size: 13px;
  color: var(--text-primary);
}

.species-count {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
}

/* Metrics Grid */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.metric-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  background: #f8fafc;
  border-radius: var(--radius-sm);
}

.metric-icon {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: rgba(16, 185, 129, 0.1);
  color: #16a34a;
}

.metric-info {
  display: flex;
  flex-direction: column;
}

.metric-label {
  font-size: 11px;
  color: var(--text-secondary);
}

.metric-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

/* Progress Overview */
.progress-overview {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.progress-stage {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: #f8fafc;
  border-radius: var(--radius-sm);
}

.stage-indicator {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.progress-stage.early .stage-indicator {
  background: #10b981;
}

.progress-stage.mid .stage-indicator {
  background: #3b82f6;
}

.progress-stage.late .stage-indicator {
  background: #f59e0b;
}

.stage-info {
  display: flex;
  justify-content: space-between;
  flex: 1;
}

.stage-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.stage-count {
  font-size: 12px;
  color: var(--text-secondary);
}

/* Responsive */
@media (max-width: 1200px) {
  .growth-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .hero-title {
    flex-direction: column;
    align-items: flex-start;
  }

  .hero-stats {
    grid-template-columns: repeat(2, 1fr);
  }

  .filter-bar {
    flex-direction: column;
    gap: 12px;
  }

  .filter-left {
    width: 100%;
  }

  .search-input {
    width: 100%;
  }

  .metrics-grid {
    grid-template-columns: 1fr;
  }
}
</style>
