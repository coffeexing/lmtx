<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import {
  Droplet,
  Thermometer,
  Waves,
  Wind,
  AlertTriangle,
  Search,
  Filter,
  Zap,
  Anchor,
  Ship
} from 'lucide-vue-next'

const router = useRouter()
const dataStore = useDataStore()

const searchQuery = ref('')
const filterType = ref('all')
const filterStatus = ref('all')

const stations = computed(() => {
  return dataStore.oceanStations.filter(station => {
    const matchSearch = station.name.includes(searchQuery.value) ||
                        station.location.includes(searchQuery.value)
    const matchType = filterType.value === 'all' || station.type === filterType.value
    const matchStatus = filterStatus.value === 'all' || station.status === filterStatus.value
    return matchSearch && matchType && matchStatus
  })
})

function getStatusClass(status) {
  const map = {
    normal: 'status-normal',
    warning: 'status-warning',
    alert: 'status-alert',
    offline: 'status-offline'
  }
  return map[status] || 'status-normal'
}

function getStatusText(status) {
  const map = {
    normal: '正常',
    warning: '预警',
    alert: '告警',
    offline: '离线'
  }
  return map[status] || '正常'
}

function getTypeIcon(type) {
  return type === '浮标站' ? Ship : Anchor
}

function navigateToDetail(stationId) {
  router.push(`/ocean/${stationId}`)
}

// 海洋环境指标参考值
const oceanMetrics = {
  temperature: { name: '水温', normal: [0, 26], unit: '℃', icon: Thermometer },
  salinity: { name: '盐度', normal: [28, 33], unit: '‰', icon: Droplet },
  DO: { name: '溶解氧', normal: [6, 12], unit: 'mg/L', icon: Wind },
  pH: { name: 'pH', normal: [7.8, 8.4], unit: '', icon: Waves },
  ORP: { name: 'ORP', normal: [200, 450], unit: 'mV', icon: Zap },
  turbidity: { name: '浊度', normal: [0, 5], unit: 'NTU', icon: Droplet }
}
</script>

<template>
  <div class="ocean-monitor-list">
    <!-- Ocean Hero Section -->
    <div class="ocean-hero">
      <div class="hero-bg">
        <div class="wave wave-1"></div>
        <div class="wave wave-2"></div>
        <div class="wave wave-3"></div>
      </div>
      <div class="hero-content">
        <div class="hero-title">
          <Waves :size="48" class="hero-icon" />
          <div>
            <h1>海洋环境监测</h1>
            <p>Real-time Ocean Environment Monitoring</p>
          </div>
        </div>
        <div class="hero-stats">
          <div class="hero-stat">
            <span class="stat-number">{{ stations.length }}</span>
            <span class="stat-label">监测站点</span>
          </div>
          <div class="hero-stat">
            <span class="stat-number">{{ stations.filter(s => s.type === '浮标站').length }}</span>
            <span class="stat-label">浮标站</span>
          </div>
          <div class="hero-stat">
            <span class="stat-number">{{ stations.filter(s => s.type === '网箱传感器').length }}</span>
            <span class="stat-label">传感器</span>
          </div>
          <div class="hero-stat warning">
            <span class="stat-number">{{ stations.filter(s => s.status !== 'normal').length }}</span>
            <span class="stat-label">异常站点</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="filter-left">
        <div class="search-box">
          <Search :size="18" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索监测站名称或位置..."
            class="search-input"
          />
        </div>
        <el-select v-model="filterType" placeholder="监测站类型" clearable class="filter-select">
          <el-option label="全部" value="all" />
          <el-option label="浮标站" value="浮标站" />
          <el-option label="网箱传感器" value="网箱传感器" />
        </el-select>
        <el-select v-model="filterStatus" placeholder="状态" clearable class="filter-select">
          <el-option label="全部" value="all" />
          <el-option label="正常" value="normal" />
          <el-option label="预警" value="warning" />
          <el-option label="告警" value="alert" />
          <el-option label="离线" value="offline" />
        </el-select>
      </div>
      <div class="filter-right">
        <router-link to="/ocean/history">
          <el-button :icon="Search">历史查询</el-button>
        </router-link>
        <router-link to="/ocean/threshold">
          <el-button :icon="Filter">阈值配置</el-button>
        </router-link>
      </div>
    </div>

    <!-- Stations Grid - Map Style Layout -->
    <div class="ocean-layout">
      <!-- Left: Station List -->
      <div class="station-list-panel">
        <div class="panel-header">
          <h3>监测站点列表</h3>
          <span class="panel-count">{{ stations.length }}个站点</span>
        </div>
        <div class="stations-list">
          <div
            v-for="station in stations"
            :key="station.id"
            :class="['station-item', getStatusClass(station.status)]"
            @click="navigateToDetail(station.id)"
          >
            <div class="station-status-indicator">
              <span :class="['status-dot', station.status]"></span>
            </div>
            <div class="station-info">
              <div class="station-name-row">
                <component :is="getTypeIcon(station.type)" :size="16" class="station-type-icon" />
                <h4 class="station-name">{{ station.name }}</h4>
              </div>
              <div class="station-location">{{ station.location }}</div>
              <div class="station-metrics">
                <span class="metric-tag">
                  <Thermometer :size="12" />
                  {{ station.data.temperature?.toFixed(1) }}℃
                </span>
                <span class="metric-tag">
                  <Droplet :size="12" />
                  {{ station.data.salinity?.toFixed(1) }}‰
                </span>
                <span class="metric-tag">
                  <Wind :size="12" />
                  {{ station.data.DO?.toFixed(1) }}
                </span>
              </div>
            </div>
            <el-icon class="station-arrow"><right /></el-icon>
          </div>
        </div>
      </div>

      <!-- Right: Visual Cards -->
      <div class="station-cards-panel">
        <div class="cards-grid">
          <div
            v-for="station in stations"
            :key="station.id"
            :class="['station-card', getStatusClass(station.status)]"
            @click="navigateToDetail(station.id)"
          >
            <div class="card-ocean-bg">
              <div class="ocean-gradient"></div>
            </div>

            <div class="card-header">
              <div class="station-type-badge">
                <component :is="getTypeIcon(station.type)" :size="18" />
                <span>{{ station.type }}</span>
              </div>
              <el-tag :type="station.status === 'normal' ? 'success' : station.status === 'warning' ? 'warning' : 'danger'" size="small">
                {{ getStatusText(station.status) }}
              </el-tag>
            </div>

            <h3 class="card-station-name">{{ station.name }}</h3>
            <div class="card-location">
              <Anchor :size="14" />
              {{ station.location }}
            </div>

            <div class="card-metrics-grid">
              <div class="metric-item">
                <div class="metric-icon-wrap temperature">
                  <Thermometer :size="18" />
                </div>
                <div class="metric-info">
                  <span class="metric-name">水温</span>
                  <span class="metric-value">{{ station.data.temperature?.toFixed(1) }}℃</span>
                </div>
              </div>

              <div class="metric-item">
                <div class="metric-icon-wrap salinity">
                  <Droplet :size="18" />
                </div>
                <div class="metric-info">
                  <span class="metric-name">盐度</span>
                  <span class="metric-value">{{ station.data.salinity?.toFixed(1) }}‰</span>
                </div>
              </div>

              <div class="metric-item">
                <div class="metric-icon-wrap do">
                  <Wind :size="18" />
                </div>
                <div class="metric-info">
                  <span class="metric-name">溶解氧</span>
                  <span class="metric-value">{{ station.data.DO?.toFixed(1) }}</span>
                </div>
              </div>

              <div class="metric-item">
                <div class="metric-icon-wrap ph">
                  <Waves :size="18" />
                </div>
                <div class="metric-info">
                  <span class="metric-name">pH</span>
                  <span class="metric-value">{{ station.data.pH?.toFixed(2) }}</span>
                </div>
              </div>

              <div class="metric-item">
                <div class="metric-icon-wrap orp">
                  <Zap :size="18" />
                </div>
                <div class="metric-info">
                  <span class="metric-name">ORP</span>
                  <span class="metric-value">{{ station.data.ORP }}mV</span>
                </div>
              </div>

              <div class="metric-item">
                <div class="metric-icon-wrap turbidity">
                  <Droplet :size="18" />
                </div>
                <div class="metric-info">
                  <span class="metric-name">浊度</span>
                  <span class="metric-value">{{ station.data.turbidity?.toFixed(1) }}</span>
                </div>
              </div>
            </div>

            <div class="card-footer">
              <span class="update-time">
                更新于 {{ new Date(station.updateTime).toLocaleTimeString('zh-CN') }}
              </span>
              <el-button type="primary" size="small" circle>
                <Search :size="14" />
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <el-empty v-if="stations.length === 0" description="暂无监测站数据" />
  </div>
</template>

<script>
import { Right } from '@element-plus/icons-vue'
export default {
  components: { Right }
}
</script>

<style scoped>
/* Ocean Hero Section */
.ocean-hero {
  position: relative;
  background: linear-gradient(135deg, #075985 0%, #0c4a6e 50%, #0ea5e9 100%);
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
  color: #38bdf8;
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
  border-radius: var(--radius-md);
  border: 1px solid rgba(255, 255, 255, 0.5);
  color: #0c4a6e;
}

.hero-stat.warning {
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
}

.stat-number {
  font-size: 32px;
  font-weight: 700;
  color: #0c4a6e;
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
  width: 320px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-secondary);
}

.search-input {
  width: 100%;
  padding: 8px 12px 8px 40px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: var(--primary);
}

.filter-select {
  width: 150px;
}

.filter-right {
  display: flex;
  gap: 12px;
}

/* Ocean Layout */
.ocean-layout {
  display: grid;
  grid-template-columns: 380px 1fr;
  gap: 20px;
  min-height: 600px;
}

/* Station List Panel */
.station-list-panel {
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
}

.panel-header h3 {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.panel-count {
  font-size: 12px;
  color: var(--text-secondary);
  background: var(--primary);
  color: #fff;
  padding: 2px 8px;
  border-radius: 99px;
}

.stations-list {
  overflow-y: auto;
  max-height: calc(600px - 60px);
}

.station-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
  cursor: pointer;
  transition: all 0.2s;
  border-left: 3px solid transparent;
}

.station-item:hover {
  background: #f8fafc;
}

.station-item.status-normal {
  border-left-color: #10b981;
}

.station-item.status-warning {
  border-left-color: #f59e0b;
  background: rgba(245, 158, 11, 0.05);
}

.station-item.status-alert {
  border-left-color: #ef4444;
  background: rgba(239, 68, 68, 0.05);
}

.station-item.status-offline {
  border-left-color: #94a3b8;
  opacity: 0.7;
}

.station-status-indicator {
  margin-top: 2px;
}

.status-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-dot.normal { background: #10b981; }
.status-dot.warning { background: #f59e0b; }
.status-dot.alert { background: #ef4444; }
.status-dot.offline { background: #94a3b8; }

.station-info {
  flex: 1;
  min-width: 0;
}

.station-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.station-type-icon {
  color: var(--primary);
  flex-shrink: 0;
}

.station-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.station-location {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.station-metrics {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.metric-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  color: var(--text-secondary);
  background: #f1f5f9;
  padding: 2px 6px;
  border-radius: 4px;
}

.station-arrow {
  color: var(--text-disabled);
  margin-top: 4px;
}

/* Station Cards Panel */
.station-cards-panel {
  overflow-x: auto;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
  padding-bottom: 20px;
}

.station-card {
  position: relative;
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.station-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}

.station-card.status-normal {
  border-top: 3px solid #10b981;
}

.station-card.status-warning {
  border-top: 3px solid #f59e0b;
}

.station-card.status-alert {
  border-top: 3px solid #ef4444;
}

.station-card.status-offline {
  opacity: 0.7;
  border-top: 3px solid #94a3b8;
}

.card-ocean-bg {
  position: absolute;
  top: 0;
  right: 0;
  width: 150px;
  height: 150px;
  overflow: hidden;
  opacity: 0.1;
}

.ocean-gradient {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, var(--primary) 0%, #38bdf8 100%);
  border-radius: 0 0 0 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  position: relative;
}

.station-type-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-secondary);
  background: #f8fafc;
  padding: 4px 10px;
  border-radius: 6px;
}

.card-station-name {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 6px 0;
  position: relative;
}

.card-location {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 20px;
}

.card-metrics-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  background: #f8fafc;
  border-radius: var(--radius-md);
  transition: background 0.2s;
}

.metric-item:hover {
  background: #f1f5f9;
}

.metric-icon-wrap {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.metric-icon-wrap.temperature {
  background: rgba(14, 165, 233, 0.1);
  color: #0ea5e9;
}

.metric-icon-wrap.salinity {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.metric-icon-wrap.do {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.metric-icon-wrap.ph {
  background: rgba(139, 92, 246, 0.1);
  color: #8b5cf6;
}

.metric-icon-wrap.orp {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.metric-icon-wrap.turbidity {
  background: rgba(148, 163, 184, 0.1);
  color: #64748b;
}

.metric-info {
  display: flex;
  flex-direction: column;
}

.metric-name {
  font-size: 10px;
  color: var(--text-secondary);
  text-transform: uppercase;
}

.metric-value {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary);
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
}

.update-time {
  font-size: 11px;
  color: var(--text-disabled);
}

/* Responsive */
@media (max-width: 1200px) {
  .ocean-layout {
    grid-template-columns: 1fr;
  }

  .station-list-panel {
    display: none;
  }

  .cards-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  }
}

@media (max-width: 768px) {
  .hero-title h1 {
    font-size: 24px;
  }

  .hero-stats {
    grid-template-columns: repeat(2, 1fr);
  }

  .cards-grid {
    grid-template-columns: 1fr;
  }

  .filter-bar {
    flex-direction: column;
    gap: 12px;
  }

  .filter-left {
    flex-direction: column;
    width: 100%;
  }

  .search-box {
    width: 100%;
  }
}
</style>
