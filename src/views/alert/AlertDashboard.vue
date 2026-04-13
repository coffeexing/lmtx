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
  Bell,
  ShieldAlert,
  CheckCircle2,
  Clock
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
  if (level === 'L1') return ShieldAlert
  if (level === 'L2') return AlertTriangle
  if (level === 'L3') return AlertCircle
  return Info
}

function getLevelColor(level) {
  const colors = {
    L1: { bg: '#fee2e2', border: '#ef4444', text: '#dc2626', gradient: 'from-red-500 to-red-600' },
    L2: { bg: '#ffedd5', border: '#f97316', text: '#ea580c', gradient: 'from-orange-500 to-orange-600' },
    L3: { bg: '#fef3c7', border: '#f59e0b', text: '#d97706', gradient: 'from-amber-500 to-amber-600' },
    L4: { bg: '#dbeafe', border: '#3b82f6', text: '#2563eb', gradient: 'from-blue-500 to-blue-600' }
  }
  return colors[level] || colors.L4
}

function navigateToDetail(alertId) {
  router.push(`/alert/${alertId}`)
}

const stats = computed(() => ({
  l1: dataStore.alerts.filter(a => a.level === 'L1' && a.status === 'active').length,
  l2: dataStore.alerts.filter(a => a.level === 'L2' && a.status === 'active').length,
  l3: dataStore.alerts.filter(a => a.level === 'L3' && a.status === 'active').length,
  l4: dataStore.alerts.filter(a => a.level === 'L4' && a.status === 'active').length,
  total: dataStore.alerts.filter(a => a.status === 'active').length,
  closed: dataStore.alerts.filter(a => a.status === 'closed').length
}))
</script>

<template>
  <div class="alert-dashboard">
    <!-- Alert Header with Pulse Animation -->
    <div class="alert-header-section">
      <div class="header-bg-pattern"></div>
      <div class="header-content">
        <div class="header-icon-wrapper">
          <Bell :size="40" class="header-bell" />
          <div class="pulse-ring"></div>
        </div>
        <div class="header-text">
          <h1>病害预警中心</h1>
          <p>Disease Alert & Early Warning System</p>
        </div>
      </div>
    </div>

    <!-- Stats Cards with Level Indicators -->
    <div class="stats-section">
      <div class="stat-card stat-l1">
        <div class="stat-glow"></div>
        <div class="stat-content">
          <div class="stat-icon">
            <ShieldAlert :size="28" />
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.l1 }}</div>
            <div class="stat-label">L1 紧急告警</div>
            <div class="stat-sublabel">需立即处理</div>
          </div>
        </div>
        <div class="stat-bar">
          <div class="stat-bar-fill" style="width: 100%"></div>
        </div>
      </div>

      <div class="stat-card stat-l2">
        <div class="stat-glow"></div>
        <div class="stat-content">
          <div class="stat-icon">
            <AlertTriangle :size="28" />
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.l2 }}</div>
            <div class="stat-label">L2 高危告警</div>
            <div class="stat-sublabel">需重点关注</div>
          </div>
        </div>
        <div class="stat-bar">
          <div class="stat-bar-fill" style="width: 75%"></div>
        </div>
      </div>

      <div class="stat-card stat-l3">
        <div class="stat-content">
          <div class="stat-icon">
            <AlertCircle :size="28" />
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.l3 }}</div>
            <div class="stat-label">L3 预警提示</div>
            <div class="stat-sublabel">需持续关注</div>
          </div>
        </div>
        <div class="stat-bar">
          <div class="stat-bar-fill" style="width: 50%"></div>
        </div>
      </div>

      <div class="stat-card stat-l4">
        <div class="stat-content">
          <div class="stat-icon">
            <Info :size="28" />
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.l4 }}</div>
            <div class="stat-label">L4 关注提示</div>
            <div class="stat-sublabel">日常监测</div>
          </div>
        </div>
        <div class="stat-bar">
          <div class="stat-bar-fill" style="width: 25%"></div>
        </div>
      </div>

      <div class="stat-card stat-summary">
        <div class="stat-content">
          <div class="stat-icon summary">
            <CheckCircle2 :size="28" />
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.closed }}</div>
            <div class="stat-label">已结案</div>
            <div class="stat-sublabel">历史处理</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter and Search -->
    <div class="control-panel">
      <div class="control-left">
        <div class="search-wrapper">
          <Search :size="18" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索预警标题或描述..."
            class="search-input"
          />
        </div>
        <div class="filter-group">
          <el-select v-model="filterLevel" placeholder="告警等级" clearable class="filter-select">
            <el-option label="全部" value="all" />
            <el-option label="L1 紧急" value="L1" />
            <el-option label="L2 高危" value="L2" />
            <el-option label="L3 预警" value="L3" />
            <el-option label="L4 关注" value="L4" />
          </el-select>
          <el-select v-model="filterType" placeholder="预警类型" clearable class="filter-select">
            <el-option label="全部" value="all" />
            <el-option v-for="type in alertTypes" :key="type" :label="type" :value="type" />
          </el-select>
        </div>
      </div>
      <div class="control-right">
        <router-link to="/alert/history">
          <el-button :icon="Clock">历史记录</el-button>
        </router-link>
        <router-link to="/alert/disease-kb">
          <el-button :icon="BookOpen">病害知识库</el-button>
        </router-link>
      </div>
    </div>

    <!-- Alerts Timeline -->
    <div class="alerts-timeline">
      <div class="timeline-header">
        <h3>
          <TrendingUp :size="20" />
          预警列表
        </h3>
        <span class="result-count">共 {{ alerts.length }} 条预警</span>
      </div>

      <div class="timeline-content">
        <div
          v-for="alert in alerts"
          :key="alert.id"
          :class="['timeline-item', getAlertLevelClass(alert.level)]"
          @click="navigateToDetail(alert.id)"
        >
          <!-- Timeline Line -->
          <div class="timeline-line">
            <div class="timeline-dot">
              <component :is="getAlertIcon(alert.level)" :size="16" />
            </div>
            <div class="line-connector"></div>
          </div>

          <!-- Alert Card -->
          <div class="timeline-card">
            <div class="card-banner" :style="{ background: `linear-gradient(135deg, ${getLevelColor(alert.level).bg} 0%, transparent 100%)` }">
              <div class="card-banner-content">
                <span class="level-badge" :style="{ color: getLevelColor(alert.level).text }">
                  {{ getAlertLevelText(alert.level) }}
                </span>
                <span class="alert-type-tag">{{ alert.type }}</span>
              </div>
            </div>

            <div class="card-body">
              <h4 class="card-title">{{ alert.title }}</h4>
              <p class="card-description">{{ alert.description }}</p>

              <div class="card-meta">
                <div class="meta-left">
                  <span class="meta-cage" v-if="alert.cageName">
                    <AlertCircle :size="14" />
                    {{ alert.cageName }}
                  </span>
                  <span class="meta-time">
                    <Clock :size="14" />
                    {{ new Date(alert.triggeredAt).toLocaleString('zh-CN') }}
                  </span>
                </div>
                <el-tag :type="alert.status === 'active' ? 'warning' : 'success'" size="small">
                  {{ alert.status === 'active' ? '处理中' : '已结案' }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <el-empty v-if="alerts.length === 0" description="暂无预警信息" />
  </div>
</template>

<style scoped>
/* Header Section */
.alert-header-section {
  position: relative;
  background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #3730a3 100%);
  border-radius: var(--radius-xl);
  padding: 40px;
  margin-bottom: 24px;
  overflow: hidden;
  color: #fff;
}

.header-bg-pattern {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image:
    radial-gradient(circle at 20% 50%, rgba(99, 102, 241, 0.3) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(139, 92, 246, 0.3) 0%, transparent 50%);
  opacity: 0.5;
}

.header-content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 24px;
}

.header-icon-wrapper {
  position: relative;
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  backdrop-filter: blur(10px);
}

.header-bell {
  color: #fbbf24;
}

.pulse-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  height: 100%;
  border: 2px solid rgba(251, 191, 36, 0.5);
  border-radius: 50%;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 1;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.5);
    opacity: 0;
  }
}

.header-text h1 {
  font-size: 32px;
  font-weight: 700;
  margin: 0;
  letter-spacing: 1px;
}

.header-text p {
  font-size: 14px;
  opacity: 0.8;
  margin: 4px 0 0 0;
}

/* Stats Section */
.stats-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  position: relative;
  background: var(--surface);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border);
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
}

.stat-glow {
  position: absolute;
  top: -50%;
  right: -50%;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%);
  pointer-events: none;
}

.stat-card.stat-l1 {
  border-left: 4px solid #ef4444;
}

.stat-card.stat-l2 {
  border-left: 4px solid #f97316;
}

.stat-card.stat-l3 {
  border-left: 4px solid #f59e0b;
}

.stat-card.stat-l4 {
  border-left: 4px solid #3b82f6;
}

.stat-content {
  display: flex;
  padding: 20px;
  gap: 16px;
  position: relative;
  z-index: 1;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-card.stat-l1 .stat-icon {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  color: #dc2626;
}

.stat-card.stat-l2 .stat-icon {
  background: linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%);
  color: #ea580c;
}

.stat-card.stat-l3 .stat-icon {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  color: #d97706;
}

.stat-card.stat-l4 .stat-icon {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
  color: #2563eb;
}

.stat-icon.summary {
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
  color: #059669;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 36px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1;
}

.stat-label {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.stat-sublabel {
  font-size: 11px;
  color: var(--text-disabled);
  margin-top: 2px;
}

.stat-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: #f1f5f9;
}

.stat-bar-fill {
  height: 100%;
  border-radius: 0 0 0 4px;
  transition: width 1s ease;
}

.stat-card.stat-l1 .stat-bar-fill {
  background: #ef4444;
}

.stat-card.stat-l2 .stat-bar-fill {
  background: #f97316;
}

.stat-card.stat-l3 .stat-bar-fill {
  background: #f59e0b;
}

.stat-card.stat-l4 .stat-bar-fill {
  background: #3b82f6;
}

/* Control Panel */
.control-panel {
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

.control-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-wrapper {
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

.filter-group {
  display: flex;
  gap: 12px;
}

.filter-select {
  width: 150px;
}

.control-right {
  display: flex;
  gap: 12px;
}

/* Timeline */
.alerts-timeline {
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  overflow: hidden;
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid var(--border);
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
}

.timeline-header h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.result-count {
  font-size: 13px;
  color: var(--text-secondary);
  background: var(--primary);
  color: #fff;
  padding: 2px 10px;
  border-radius: 99px;
}

.timeline-content {
  padding: 20px;
}

.timeline-item {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  position: relative;
}

.timeline-item:last-child .line-connector {
  display: none;
}

.timeline-line {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
}

.timeline-dot {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  z-index: 1;
}

.timeline-item.alert-l1 .timeline-dot {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  color: #dc2626;
  box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.2);
}

.timeline-item.alert-l2 .timeline-dot {
  background: linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%);
  color: #ea580c;
  box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.2);
}

.timeline-item.alert-l3 .timeline-dot {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  color: #d97706;
  box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.2);
}

.timeline-item.alert-l4 .timeline-dot {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
  color: #2563eb;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.2);
}

.line-connector {
  flex: 1;
  width: 2px;
  background: linear-gradient(180deg, var(--border) 0%, transparent 100%);
  margin-top: 8px;
}

/* Timeline Card */
.timeline-card {
  flex: 1;
  background: var(--surface);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  transition: all 0.3s;
  cursor: pointer;
}

.timeline-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  transform: translateX(4px);
}

.card-banner {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.card-banner-content {
  display: flex;
  align-items: center;
  gap: 8px;
}

.level-badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(4px);
}

.alert-type-tag {
  font-size: 12px;
  color: var(--text-secondary);
  background: rgba(255, 255, 255, 0.5);
  padding: 2px 8px;
  border-radius: 4px;
}

.card-body {
  padding: 16px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 8px 0;
}

.card-description {
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0 0 16px 0;
  line-height: 1.6;
}

.card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.meta-left {
  display: flex;
  gap: 16px;
}

.meta-cage,
.meta-time {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-secondary);
}

.meta-cage {
  color: var(--primary);
}

/* Responsive */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    text-align: center;
  }

  .header-text h1 {
    font-size: 24px;
  }

  .stats-section {
    grid-template-columns: repeat(2, 1fr);
  }

  .control-panel {
    flex-direction: column;
    gap: 12px;
  }

  .control-left,
  .control-right {
    width: 100%;
  }

  .search-wrapper {
    width: 100%;
  }

  .filter-group {
    width: 100%;
  }

  .filter-select {
    flex: 1;
  }
}
</style>
