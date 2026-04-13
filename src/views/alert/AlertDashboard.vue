<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import {
  AlertTriangle,
  AlertCircle,
  Info,
  TrendingUp,
  Search,
  Filter,
  BookOpen,
  ChevronRight
} from 'lucide-vue-next'

const router = useRouter()
const dataStore = useDataStore()

const filterLevel = ref('all')
const filterType = ref('all')
const searchQuery = ref('')

const alerts = computed(() => {
  return dataStore.alerts.filter(alert => {
    const matchLevel = filterLevel.value === 'all' || alert.level === filterLevel.value
    const matchType = filterType.value === 'all' || alert.type === filterType.value
    const matchSearch = alert.title.includes(searchQuery.value) ||
                        alert.description.includes(searchQuery.value)
    return matchLevel && matchType && matchSearch
  })
})

const alertTypes = computed(() => {
  const types = new Set(dataStore.alerts.map(a => a.type))
  return Array.from(types)
})

function getAlertLevelClass(level) {
  const map = {
    L1: 'alert-l1',
    L2: 'alert-l2',
    L3: 'alert-l3',
    L4: 'alert-l4'
  }
  return map[level] || 'alert-l4'
}

function getAlertLevelText(level) {
  const map = {
    L1: '紧急',
    L2: '高危',
    L3: '预警',
    L4: '关注'
  }
  return map[level] || '关注'
}

function getAlertIcon(level) {
  if (level === 'L1') return AlertTriangle
  if (level === 'L2') return AlertCircle
  if (level === 'L3') return Info
  return TrendingUp
}

function navigateToDetail(alertId) {
  router.push(`/alert/${alertId}`)
}

const stats = computed(() => ({
  l1: dataStore.alerts.filter(a => a.level === 'L1' && a.status === 'active').length,
  l2: dataStore.alerts.filter(a => a.level === 'L2' && a.status === 'active').length,
  l3: dataStore.alerts.filter(a => a.level === 'L3' && a.status === 'active').length,
  l4: dataStore.alerts.filter(a => a.level === 'L4' && a.status === 'active').length,
  total: dataStore.alerts.filter(a => a.status === 'active').length
}))
</script>

<template>
  <div class="alert-dashboard">
    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card alert-l1">
        <div class="stat-icon">
          <AlertTriangle :size="24" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.l1 }}</div>
          <div class="stat-label">紧急告警</div>
        </div>
      </div>
      <div class="stat-card alert-l2">
        <div class="stat-icon">
          <AlertCircle :size="24" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.l2 }}</div>
          <div class="stat-label">高危告警</div>
        </div>
      </div>
      <div class="stat-card alert-l3">
        <div class="stat-icon">
          <Info :size="24" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.l3 }}</div>
          <div class="stat-label">预警提示</div>
        </div>
      </div>
      <div class="stat-card alert-l4">
        <div class="stat-icon">
          <TrendingUp :size="24" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.l4 }}</div>
          <div class="stat-label">关注提示</div>
        </div>
      </div>
      <div class="stat-card alert-total">
        <div class="stat-icon">
          <Filter :size="24" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">活跃告警总数</div>
        </div>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="filter-left">
        <el-input
          v-model="searchQuery"
          placeholder="搜索预警信息..."
          prefix-icon="Search"
          clearable
          style="width: 300px"
        />
        <el-select
          v-model="filterLevel"
          placeholder="告警等级"
          clearable
          style="width: 150px; margin-left: 12px"
        >
          <el-option label="全部" value="all" />
          <el-option label="L1 紧急" value="L1" />
          <el-option label="L2 高危" value="L2" />
          <el-option label="L3 预警" value="L3" />
          <el-option label="L4 关注" value="L4" />
        </el-select>
        <el-select
          v-model="filterType"
          placeholder="预警类型"
          clearable
          style="width: 150px; margin-left: 12px"
        >
          <el-option label="全部" value="all" />
          <el-option v-for="type in alertTypes" :key="type" :label="type" :value="type" />
        </el-select>
      </div>
      <div class="filter-right">
        <router-link to="/alert/history">
          <el-button icon="Search">历史记录</el-button>
        </router-link>
        <router-link to="/alert/disease-kb">
          <el-button icon="BookOpen">病害知识库</el-button>
        </router-link>
      </div>
    </div>

    <!-- Alerts List -->
    <div class="alerts-list">
      <div
        v-for="alert in alerts"
        :key="alert.id"
        :class="['alert-item', getAlertLevelClass(alert.level)]"
        @click="navigateToDetail(alert.id)"
      >
        <div class="alert-left">
          <div class="alert-icon">
            <component :is="getAlertIcon(alert.level)" :size="24" />
          </div>
        </div>
        <div class="alert-content">
          <div class="alert-header">
            <span class="alert-level-badge">{{ getAlertLevelText(alert.level) }}</span>
            <span class="alert-type">{{ alert.type }}</span>
            <span class="alert-cage" v-if="alert.cageName">{{ alert.cageName }}</span>
          </div>
          <h4 class="alert-title">{{ alert.title }}</h4>
          <p class="alert-description">{{ alert.description }}</p>
          <div class="alert-footer">
            <span class="alert-time">
              {{ new Date(alert.triggeredAt).toLocaleString('zh-CN') }}
            </span>
            <span class="alert-status">
              <el-tag size="small" :type="alert.status === 'active' ? 'warning' : 'info'">
                {{ alert.status === 'active' ? '处理中' : '已结案' }}
              </el-tag>
            </span>
          </div>
        </div>
        <div class="alert-right">
          <ChevronRight :size="20" />
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <el-empty v-if="alerts.length === 0" description="暂无预警信息" />
  </div>
</template>

<style scoped>
.alert-dashboard {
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
  border-left: 4px solid;
}

.stat-card.alert-l1 {
  border-left-color: #dc2626;
}

.stat-card.alert-l2 {
  border-left-color: #ea580c;
}

.stat-card.alert-l3 {
  border-left-color: #d97706;
}

.stat-card.alert-l4 {
  border-left-color: #2563eb;
}

.stat-card.alert-total {
  border-left-color: #64748b;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-card.alert-l1 .stat-icon {
  background: rgba(220, 38, 38, 0.1);
  color: #dc2626;
}

.stat-card.alert-l2 .stat-icon {
  background: rgba(234, 88, 12, 0.1);
  color: #ea580c;
}

.stat-card.alert-l3 .stat-icon {
  background: rgba(217, 119, 6, 0.1);
  color: #d97706;
}

.stat-card.alert-l4 .stat-icon {
  background: rgba(37, 99, 235, 0.1);
  color: #2563eb;
}

.stat-card.alert-total .stat-icon {
  background: rgba(100, 116, 139, 0.1);
  color: #64748b;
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

.filter-right {
  display: flex;
  gap: 12px;
}

.alerts-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.alert-item {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--surface);
  padding: 20px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  border-left: 4px solid;
  cursor: pointer;
  transition: all 0.2s;
}

.alert-item:hover {
  box-shadow: var(--shadow-md);
  transform: translateX(4px);
}

.alert-item.alert-l1 {
  border-left-color: #dc2626;
  background: rgba(239, 68, 68, 0.03);
}

.alert-item.alert-l2 {
  border-left-color: #ea580c;
  background: rgba(249, 115, 22, 0.03);
}

.alert-item.alert-l3 {
  border-left-color: #d97706;
  background: rgba(245, 158, 11, 0.03);
}

.alert-item.alert-l4 {
  border-left-color: #2563eb;
  background: rgba(59, 130, 246, 0.03);
}

.alert-left {
  flex-shrink: 0;
}

.alert-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.alert-item.alert-l1 .alert-icon {
  background: rgba(220, 38, 38, 0.1);
  color: #dc2626;
}

.alert-item.alert-l2 .alert-icon {
  background: rgba(234, 88, 12, 0.1);
  color: #ea580c;
}

.alert-item.alert-l3 .alert-icon {
  background: rgba(217, 119, 6, 0.1);
  color: #d97706;
}

.alert-item.alert-l4 .alert-icon {
  background: rgba(37, 99, 235, 0.1);
  color: #2563eb;
}

.alert-content {
  flex: 1;
}

.alert-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.alert-level-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
}

.alert-item.alert-l1 .alert-level-badge {
  background: rgba(220, 38, 38, 0.1);
  color: #dc2626;
}

.alert-item.alert-l2 .alert-level-badge {
  background: rgba(234, 88, 12, 0.1);
  color: #ea580c;
}

.alert-item.alert-l3 .alert-level-badge {
  background: rgba(217, 119, 6, 0.1);
  color: #d97706;
}

.alert-item.alert-l4 .alert-level-badge {
  background: rgba(37, 99, 235, 0.1);
  color: #2563eb;
}

.alert-type {
  font-size: 12px;
  color: var(--text-secondary);
  padding: 2px 8px;
  background: #f8fafc;
  border-radius: 4px;
}

.alert-cage {
  font-size: 12px;
  color: var(--primary);
  padding: 2px 8px;
  background: rgba(14, 165, 233, 0.1);
  border-radius: 4px;
}

.alert-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 8px 0;
}

.alert-description {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 12px 0;
}

.alert-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.alert-time {
  font-size: 12px;
  color: var(--text-disabled);
}

.alert-right {
  color: var(--text-disabled);
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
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
}
</style>
