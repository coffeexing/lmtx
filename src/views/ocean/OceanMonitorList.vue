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
  Zap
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
  return type === '浮标站' ? Waves : Droplet
}

function navigateToDetail(stationId) {
  router.push(`/ocean/${stationId}`)
}

function getThresholdStatus(value, min, max) {
  if (value < min || value > max) return 'exceeded'
  if (value < min * 1.1 || value > max * 0.9) return 'warning'
  return 'normal'
}
</script>

<template>
  <div class="ocean-monitor-list">
    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="filter-left">
        <el-input
          v-model="searchQuery"
          placeholder="搜索监测站名称或位置..."
          prefix-icon="Search"
          clearable
          style="width: 300px"
        />
        <el-select v-model="filterType" placeholder="监测站类型" clearable style="width: 150px; margin-left: 12px">
          <el-option label="全部" value="all" />
          <el-option label="浮标站" value="浮标站" />
          <el-option label="网箱传感器" value="网箱传感器" />
        </el-select>
        <el-select v-model="filterStatus" placeholder="状态" clearable style="width: 120px; margin-left: 12px">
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

    <!-- Stations Grid -->
    <div class="stations-grid">
      <div
        v-for="station in stations"
        :key="station.id"
        :class="['station-card', getStatusClass(station.status)]"
        @click="navigateToDetail(station.id)"
      >
        <div class="station-header">
          <div class="station-info">
            <component :is="getTypeIcon(station.type)" :size="20" class="station-type-icon" />
            <h3 class="station-name">{{ station.name }}</h3>
          </div>
          <el-tag :type="station.status === 'normal' ? 'success' : station.status === 'warning' ? 'warning' : 'danger'" size="small">
            {{ getStatusText(station.status) }}
          </el-tag>
        </div>

        <div class="station-location">
          <Waves :size="14" />
          <span>{{ station.location }}</span>
        </div>

        <div class="station-data">
          <div class="data-item">
            <div class="data-icon temperature">
              <Thermometer :size="16" />
            </div>
            <div class="data-content">
              <div class="data-label">水温</div>
              <div class="data-value">
                {{ station.data.temperature?.toFixed(1) }}℃
              </div>
            </div>
          </div>

          <div class="data-item">
            <div class="data-icon salinity">
              <Droplet :size="16" />
            </div>
            <div class="data-content">
              <div class="data-label">盐度</div>
              <div class="data-value">
                {{ station.data.salinity?.toFixed(1) }}‰
              </div>
            </div>
          </div>

          <div class="data-item">
            <div class="data-icon do">
              <Wind :size="16" />
            </div>
            <div class="data-content">
              <div class="data-label">溶解氧</div>
              <div class="data-value">
                {{ station.data.DO?.toFixed(1) }}
                <span class="unit">mg/L</span>
              </div>
            </div>
          </div>

          <div class="data-item">
            <div class="data-icon ph">
              <Waves :size="16" />
            </div>
            <div class="data-content">
              <div class="data-label">pH</div>
              <div class="data-value">
                {{ station.data.pH?.toFixed(1) }}
              </div>
            </div>
          </div>

          <div class="data-item">
            <div class="data-icon orp">
              <Zap :size="16" />
            </div>
            <div class="data-content">
              <div class="data-label">ORP</div>
              <div class="data-value">
                {{ station.data.ORP }}
                <span class="unit">mV</span>
              </div>
            </div>
          </div>

          <div class="data-item">
            <div class="data-icon turbidity">
              <Droplet :size="16" />
            </div>
            <div class="data-content">
              <div class="data-label">浊度</div>
              <div class="data-value">
                {{ station.data.turbidity?.toFixed(1) }}
                <span class="unit">NTU</span>
              </div>
            </div>
          </div>
        </div>

        <div class="station-footer">
          <span class="update-time">
            更新于：{{ new Date(station.updateTime).toLocaleString('zh-CN') }}
          </span>
          <el-button type="primary" size="small" @click.stop="navigateToDetail(station.id)">
            查看详情
          </el-button>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <el-empty v-if="stations.length === 0" description="暂无监测站数据" />
  </div>
</template>

<style scoped>
.ocean-monitor-list {
  padding: 0;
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

.filter-right {
  display: flex;
  gap: 12px;
}

.stations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
}

.station-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  cursor: pointer;
  transition: all 0.2s;
  border-left: 4px solid transparent;
}

.station-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.station-card.status-normal {
  border-left-color: #10b981;
}

.station-card.status-warning {
  border-left-color: #f59e0b;
}

.station-card.status-alert {
  border-left-color: #ef4444;
}

.station-card.status-offline {
  border-left-color: #94a3b8;
  opacity: 0.7;
}

.station-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.station-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.station-type-icon {
  color: var(--primary);
}

.station-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.station-location {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

.station-data {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.data-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: #f8fafc;
  border-radius: var(--radius-md);
}

.data-icon {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.data-icon.temperature {
  background: rgba(14, 165, 233, 0.1);
  color: #0ea5e9;
}

.data-icon.salinity {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.data-icon.do {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.data-icon.ph {
  background: rgba(139, 92, 246, 0.1);
  color: #8b5cf6;
}

.data-icon.orp {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.data-icon.turbidity {
  background: rgba(148, 163, 184, 0.1);
  color: #64748b;
}

.data-content {
  flex: 1;
}

.data-label {
  font-size: 11px;
  color: var(--text-secondary);
  text-transform: uppercase;
}

.data-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.data-value .unit {
  font-size: 11px;
  font-weight: 400;
  color: var(--text-secondary);
  margin-left: 2px;
}

.station-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.update-time {
  font-size: 12px;
  color: var(--text-disabled);
}

@media (max-width: 1200px) {
  .stations-grid {
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  }
}

@media (max-width: 768px) {
  .stations-grid {
    grid-template-columns: 1fr;
  }

  .filter-bar {
    flex-direction: column;
    gap: 12px;
  }

  .filter-left {
    flex-direction: column;
    gap: 12px;
    width: 100%;
  }

  .filter-right {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
