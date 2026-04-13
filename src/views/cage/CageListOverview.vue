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
  Activity,
  AlertTriangle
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
    <!-- Cage Farm Hero Section - Ocean Style -->
    <div class="cage-hero">
      <div class="hero-bg">
        <div class="wave wave-1"></div>
        <div class="wave wave-2"></div>
        <div class="wave wave-3"></div>
      </div>
      <div class="hero-content">
        <div class="hero-title">
          <Box :size="48" class="hero-icon" />
          <div>
            <h1>网箱状态监控</h1>
            <p>Cage Status Monitoring System</p>
          </div>
        </div>
        <div class="hero-stats">
          <div class="hero-stat">
            <span class="stat-number">{{ stats.total }}</span>
            <span class="stat-label">网箱总数</span>
          </div>
          <div class="hero-stat">
            <span class="stat-number">{{ stats.normal }}</span>
            <span class="stat-label">正常运行</span>
          </div>
          <div class="hero-stat warning">
            <span class="stat-number">{{ stats.warning }}</span>
            <span class="stat-label">预警</span>
          </div>
          <div class="hero-stat danger">
            <span class="stat-number">{{ stats.alert }}</span>
            <span class="stat-label">告警</span>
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
  background: linear-gradient(180deg, #ecfccb 0%, #f0fdf4 50%, #fff 100%);
  min-height: calc(100vh - 120px);
}

/* Cage Hero Section - Ocean Style */
.cage-hero {
  position: relative;
  background: linear-gradient(135deg, #15803d 0%, #16a34a 50%, #22c55e 100%);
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
  color: #6ee7b7;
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
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: var(--radius-md);
  color: #1e293b;
}

.hero-stat.warning {
  background: #fef3c7;
  border: 1px solid #fcd34d;
}

.hero-stat.danger {
  background: #fee2e2;
  border: 1px solid #fca5a5;
}

.stat-number {
  font-size: 32px;
  font-weight: 700;
  color: #1e293b;
}

.stat-label {
  font-size: 13px;
  color: #475569;
  font-weight: 500;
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
    grid-template-columns: repeat(2, 1fr);
  }

  .hero-title {
    flex-direction: column;
    align-items: flex-start;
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
