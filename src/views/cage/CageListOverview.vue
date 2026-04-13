<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import { useAppStore } from '@/stores/app'
import {
  Fish,
  Waves,
  Thermometer,
  Eye,
  Search,
  Filter,
  Anchor,
  Box,
  Activity
} from 'lucide-vue-next'

const router = useRouter()
const dataStore = useDataStore()
const appStore = useAppStore()

const searchQuery = ref('')
const filterSpecies = ref('all')
const filterBlock = ref('all')
const filterStatus = ref('all')

const cages = computed(() => {
  return dataStore.cages.filter(cage => {
    const matchSearch = cage.name.includes(searchQuery.value) ||
                        cage.speciesName.includes(searchQuery.value)
    const matchSpecies = filterSpecies.value === 'all' || cage.species === filterSpecies.value
    const matchBlock = filterBlock.value === 'all' || cage.block === filterBlock.value
    const matchStatus = filterStatus.value === 'all' || cage.status === filterStatus.value
    return matchSearch && matchSpecies && matchBlock && matchStatus
  })
})

const speciesOptions = computed(() => {
  const species = new Set(dataStore.cages.map(c => c.species))
  return Array.from(species).map(s => ({
    value: s,
    label: dataStore.cages.find(c => c.species === s)?.speciesName || s
  }))
})

const blockOptions = computed(() => {
  const blocks = new Set(dataStore.cages.map(c => c.block))
  return Array.from(blocks).map(b => ({ value: b, label: b }))
})

function getStatusClass(status) {
  const map = {
    normal: 'status-normal',
    warning: 'status-warning',
    alert: 'status-alert'
  }
  return map[status] || 'status-normal'
}

function getStatusText(status) {
  const map = {
    normal: '正常',
    warning: '预警',
    alert: '告警'
  }
  return map[status] || '正常'
}

function navigateToDetail(cageId) {
  router.push(`/cage/${cageId}`)
}

function getNetStatusText(status) {
  const map = {
    normal: '正常',
    clean_needed: '需清洗',
    change_needed: '需更换'
  }
  return map[status] || '正常'
}

const stats = computed(() => ({
  total: cages.value.length,
  normal: cages.value.filter(c => c.status === 'normal').length,
  warning: cages.value.filter(c => c.status === 'warning').length,
  alert: cages.value.filter(c => c.status === 'alert').length,
  totalStock: cages.value.reduce((sum, c) => sum + c.stockCount, 0)
}))
</script>

<template>
  <div class="cage-list-overview">
    <!-- Cage Farm Hero Section -->
    <div class="cage-hero">
      <div class="hero-bg">
        <div class="grid-overlay"></div>
        <div class="floating-cage cage-1">
          <Box :size="24" />
        </div>
        <div class="floating-cage cage-2">
          <Anchor :size="20" />
        </div>
        <div class="floating-cage cage-3">
          <Fish :size="18" />
        </div>
      </div>
      <div class="hero-content">
        <div class="hero-badge">
          <Activity :size="14" />
          <span>实时监控中</span>
        </div>
        <h1 class="hero-title">网箱状态监控</h1>
        <p class="hero-subtitle">Cage Status Monitoring System</p>
        <div class="hero-stats">
          <div class="hero-stat">
            <div class="hero-stat-icon"><Box :size="20" /></div>
            <div class="hero-stat-info">
              <span class="hero-stat-value">{{ stats.total }}</span>
              <span class="hero-stat-label">网箱总数</span>
            </div>
          </div>
          <div class="hero-stat-divider"></div>
          <div class="hero-stat">
            <div class="hero-stat-icon success"><Fish :size="20" /></div>
            <div class="hero-stat-info">
              <span class="hero-stat-value">{{ stats.normal }}</span>
              <span class="hero-stat-label">正常运行</span>
            </div>
          </div>
          <div class="hero-stat-divider"></div>
          <div class="hero-stat">
            <div class="hero-stat-icon warning"><AlertTriangle :size="20" /></div>
            <div class="hero-stat-info">
              <span class="hero-stat-value">{{ stats.warning }}</span>
              <span class="hero-stat-label">预警</span>
            </div>
          </div>
          <div class="hero-stat-divider"></div>
          <div class="hero-stat">
            <div class="hero-stat-icon danger"><AlertTriangle :size="20" /></div>
            <div class="hero-stat-info">
              <span class="hero-stat-value">{{ stats.alert }}</span>
              <span class="hero-stat-label">告警</span>
            </div>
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
            placeholder="搜索网箱名称或品种..."
            class="search-input"
          />
        </div>
        <el-select
          v-model="filterSpecies"
          placeholder="养殖品种"
          clearable
          class="filter-select"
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
          class="filter-select"
        >
          <el-option label="全部" value="all" />
          <el-option v-for="opt in blockOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
        <el-select
          v-model="filterStatus"
          placeholder="状态"
          clearable
          class="filter-select"
        >
          <el-option label="全部" value="all" />
          <el-option label="正常" value="normal" />
          <el-option label="预警" value="warning" />
          <el-option label="告警" value="alert" />
        </el-select>
      </div>
      <div class="filter-right">
        <span class="result-count">{{ cages.length }} 个网箱</span>
      </div>
    </div>

    <!-- Cage Cards Grid - Map Layout Style -->
    <div class="cages-map-grid">
      <div class="zone-section" v-if="cages.filter(c => c.block.includes('A')).length > 0">
        <div class="zone-header">
          <Anchor :size="18" />
          <span>A 区 - 北侧养殖区</span>
        </div>
        <div class="zone-cages">
          <div
            v-for="cage in cages.filter(c => c.block.includes('A'))"
            :key="cage.id"
            :class="['cage-card', getStatusClass(cage.status)]"
            @click="navigateToDetail(cage.id)"
          >
            <div class="cage-card-body">
              <div class="cage-top">
                <div class="cage-identifier">
                  <div class="cage-number">{{ cage.name.replace('网箱', '') }}</div>
                  <div class="cage-label">号网箱</div>
                </div>
                <el-tag
                  :class="['status-tag', cage.status]"
                  size="small"
                >
                  {{ getStatusText(cage.status) }}
                </el-tag>
              </div>

              <div class="cage-divider"></div>

              <div class="cage-main-info">
                <div class="species-badge">
                  <Fish :size="14" />
                  <span>{{ cage.speciesName }}</span>
                </div>
                <div class="stock-info">
                  <span class="stock-count">{{ cage.stockCount.toLocaleString() }}</span>
                  <span class="stock-unit">尾</span>
                </div>
              </div>

              <div class="cage-metrics">
                <div class="metric">
                  <span class="metric-label">均重</span>
                  <span class="metric-value">{{ cage.avgWeight }}<small>g</small></span>
                </div>
                <div class="metric">
                  <span class="metric-label">活性</span>
                  <span class="metric-value activity" :class="{ low: cage.fishActivity < 60 }">{{ cage.fishActivity }}%</span>
                </div>
                <div class="metric">
                  <span class="metric-label">网衣</span>
                  <span class="metric-value net" :class="{ warning: cage.netStatus !== 'normal' }">{{ getNetStatusText(cage.netStatus).charAt(0) }}</span>
                </div>
              </div>

              <div class="cage-equipment">
                <span v-if="cage.equipment?.light" class="equip-icon light" title="水下灯">💡</span>
                <span v-if="cage.equipment?.aerator" class="equip-icon aerator" title="增氧机">💨</span>
                <span v-if="cage.equipment?.feeder" class="equip-icon feeder" title="投料机">🍽️</span>
              </div>
            </div>
            <div class="cage-card-glow"></div>
          </div>
        </div>
      </div>

      <div class="zone-section" v-if="cages.filter(c => c.block.includes('B')).length > 0">
        <div class="zone-header">
          <Anchor :size="18" />
          <span>B 区 - 南侧养殖区</span>
        </div>
        <div class="zone-cages">
          <div
            v-for="cage in cages.filter(c => c.block.includes('B'))"
            :key="cage.id"
            :class="['cage-card', getStatusClass(cage.status)]"
            @click="navigateToDetail(cage.id)"
          >
            <div class="cage-card-body">
              <div class="cage-top">
                <div class="cage-identifier">
                  <div class="cage-number">{{ cage.name.replace('网箱', '') }}</div>
                  <div class="cage-label">号网箱</div>
                </div>
                <el-tag
                  :class="['status-tag', cage.status]"
                  size="small"
                >
                  {{ getStatusText(cage.status) }}
                </el-tag>
              </div>

              <div class="cage-divider"></div>

              <div class="cage-main-info">
                <div class="species-badge">
                  <Fish :size="14" />
                  <span>{{ cage.speciesName }}</span>
                </div>
                <div class="stock-info">
                  <span class="stock-count">{{ cage.stockCount.toLocaleString() }}</span>
                  <span class="stock-unit">尾</span>
                </div>
              </div>

              <div class="cage-metrics">
                <div class="metric">
                  <span class="metric-label">均重</span>
                  <span class="metric-value">{{ cage.avgWeight }}<small>g</small></span>
                </div>
                <div class="metric">
                  <span class="metric-label">活性</span>
                  <span class="metric-value activity" :class="{ low: cage.fishActivity < 60 }">{{ cage.fishActivity }}%</span>
                </div>
                <div class="metric">
                  <span class="metric-label">网衣</span>
                  <span class="metric-value net" :class="{ warning: cage.netStatus !== 'normal' }">{{ getNetStatusText(cage.netStatus).charAt(0) }}</span>
                </div>
              </div>

              <div class="cage-equipment">
                <span v-if="cage.equipment?.light" class="equip-icon light" title="水下灯">💡</span>
                <span v-if="cage.equipment?.aerator" class="equip-icon aerator" title="增氧机">💨</span>
                <span v-if="cage.equipment?.feeder" class="equip-icon feeder" title="投料机">🍽️</span>
              </div>
            </div>
            <div class="cage-card-glow"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <el-empty v-if="cages.length === 0" description="暂无网箱数据" />
  </div>
</template>

<script>
import { AlertTriangle } from 'lucide-vue-next'
export default {
  components: { AlertTriangle }
}
</script>

<style scoped>
.cage-list-overview {
  padding: 0;
  background: linear-gradient(180deg, #f0fdf4 0%, #f8fafc 100%);
  min-height: calc(100vh - 120px);
}

/* Hero Section */
.cage-hero {
  position: relative;
  background: linear-gradient(135deg, #059669 0%, #0891b2 50%, #0e7490 100%);
  border-radius: var(--radius-lg);
  padding: 0;
  margin-bottom: 24px;
  overflow: hidden;
  min-height: 200px;
  box-shadow: 0 4px 20px rgba(5, 150, 105, 0.3);
}

.hero-bg {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    rgba(255, 255, 255, 0.03) 0px,
    rgba(255, 255, 255, 0.03) 1px,
    transparent 1px,
    transparent 40px
  ), repeating-linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.03) 0px,
    rgba(255, 255, 255, 0.03) 1px,
    transparent 1px,
    transparent 40px
  );
  overflow: hidden;
}

.grid-overlay {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.1) 0%, transparent 70%);
}

.floating-cage {
  position: absolute;
  color: rgba(255, 255, 255, 0.15);
  animation: float 6s ease-in-out infinite;
}

.floating-cage.cage-1 {
  top: 20%;
  left: 10%;
  animation-delay: 0s;
}

.floating-cage.cage-2 {
  top: 60%;
  right: 15%;
  animation-delay: 2s;
}

.floating-cage.cage-3 {
  bottom: 20%;
  left: 20%;
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-10px) rotate(5deg); }
}

.hero-content {
  position: relative;
  z-index: 1;
  padding: 24px 32px;
  color: #fff;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  backdrop-filter: blur(10px);
  margin-bottom: 12px;
  animation: pulse-badge 2s ease-in-out infinite;
}

@keyframes pulse-badge {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.8; }
}

.hero-title {
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 4px 0;
  letter-spacing: -0.5px;
}

.hero-subtitle {
  font-size: 14px;
  opacity: 0.85;
  margin: 0 0 20px 0;
}

.hero-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.hero-stat {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  backdrop-filter: blur(10px);
}

.hero-stat-icon {
  color: rgba(255, 255, 255, 0.9);
}

.hero-stat-icon.success {
  color: #4ade80;
}

.hero-stat-icon.warning {
  color: #fbbf24;
}

.hero-stat-icon.danger {
  color: #f87171;
}

.hero-stat-info {
  display: flex;
  flex-direction: column;
}

.hero-stat-value {
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
}

.hero-stat-label {
  font-size: 11px;
  opacity: 0.85;
}

.hero-stat-divider {
  width: 1px;
  height: 32px;
  background: rgba(255, 255, 255, 0.3);
  margin: 0 4px;
}

/* Filter Bar */
.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  margin-bottom: 24px;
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
  width: 300px;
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
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.filter-select {
  width: 150px;
}

.filter-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.result-count {
  font-size: 13px;
  color: var(--text-secondary);
  padding: 4px 12px;
  background: #f8fafc;
  border-radius: 20px;
}

/* Map Grid Layout */
.cages-map-grid {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.zone-section {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 20px;
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
}

.zone-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  padding-bottom: 12px;
  margin-bottom: 16px;
  border-bottom: 2px solid #e2e8f0;
}

.zone-header svg {
  color: var(--primary);
}

.zone-cages {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

/* Cage Card - Unique Design */
.cage-card {
  position: relative;
  background: #fff;
  border-radius: var(--radius-lg);
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid #e2e8f0;
}

.cage-card:hover {
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
}

.cage-card-glow {
  position: absolute;
  inset: 0;
  border-radius: var(--radius-lg);
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;
}

.cage-card:hover .cage-card-glow {
  opacity: 1;
}

.cage-card.status-normal .cage-card-glow {
  background: radial-gradient(circle at top right, rgba(16, 185, 129, 0.1), transparent 70%);
}

.cage-card.status-warning .cage-card-glow {
  background: radial-gradient(circle at top right, rgba(245, 158, 11, 0.15), transparent 70%);
}

.cage-card.status-alert .cage-card-glow {
  background: radial-gradient(circle at top right, rgba(239, 68, 68, 0.15), transparent 70%);
}

.cage-card.status-normal {
  border-color: #a7f3d0;
}

.cage-card.status-warning {
  border-color: #fcd34d;
}

.cage-card.status-alert {
  border-color: #fca5a5;
}

.cage-card-body {
  padding: 16px;
  position: relative;
  z-index: 1;
}

.cage-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.cage-identifier {
  text-align: center;
}

.cage-number {
  font-size: 36px;
  font-weight: 800;
  background: linear-gradient(135deg, #059669, #0891b2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1;
  letter-spacing: -2px;
}

.cage-label {
  font-size: 11px;
  color: var(--text-secondary);
  margin-top: 2px;
}

.status-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 600;
}

.status-tag.normal {
  background: #d1fae5;
  color: #059669;
}

.status-tag.warning {
  background: #fef3c7;
  color: #d97706;
}

.status-tag.alert {
  background: #fee2e2;
  color: #dc2626;
}

.cage-divider {
  height: 1px;
  background: linear-gradient(90deg, #e2e8f0, transparent);
  margin-bottom: 12px;
}

.cage-main-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.species-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  padding: 4px 8px;
  background: #f0fdf4;
  border-radius: 6px;
}

.species-badge svg {
  color: var(--primary);
}

.stock-info {
  text-align: right;
}

.stock-count {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.stock-unit {
  font-size: 11px;
  color: var(--text-secondary);
  margin-left: 2px;
}

.cage-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}

.metric {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 4px;
  background: #f8fafc;
  border-radius: 8px;
}

.metric-label {
  font-size: 10px;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.metric-value {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
}

.metric-value small {
  font-size: 10px;
  font-weight: 400;
  color: var(--text-secondary);
}

.metric-value.activity {
  color: #10b981;
}

.metric-value.activity.low {
  color: #f59e0b;
}

.metric-value.net {
  color: #0891b2;
}

.metric-value.net.warning {
  color: #d97706;
}

.cage-equipment {
  display: flex;
  justify-content: center;
  gap: 12px;
  padding-top: 8px;
  border-top: 1px dashed #e2e8f0;
}

.equip-icon {
  font-size: 16px;
  opacity: 0.3;
  transition: opacity 0.2s;
}

.equip-icon.light,
.equip-icon.aerator,
.equip-icon.feeder {
  opacity: 1;
}

/* Responsive */
@media (max-width: 768px) {
  .hero-stats {
    flex-wrap: wrap;
    justify-content: center;
  }

  .hero-stat-divider {
    display: none;
  }

  .filter-bar {
    flex-direction: column;
    gap: 12px;
  }

  .filter-left {
    flex-wrap: wrap;
    justify-content: center;
  }

  .search-input {
    width: 100%;
  }

  .zone-cages {
    grid-template-columns: 1fr;
  }
}
</style>
