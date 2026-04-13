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
  Clock,
  FileText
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
    <!-- Ocean-style Hero Section -->
    <div class="alert-hero">
      <div class="hero-bg">
        <div class="wave wave-1"></div>
        <div class="wave wave-2"></div>
        <div class="wave wave-3"></div>
      </div>
      <div class="hero-content">
        <div class="hero-title">
          <Bell :size="48" class="hero-icon" />
          <div>
            <h1>病害预警中心</h1>
            <p>Disease Alert & Early Warning System</p>
          </div>
        </div>
        <div class="hero-stats">
          <div class="hero-stat danger">
            <span class="stat-number">{{ stats.l1 }}</span>
            <span class="stat-label">L1 紧急</span>
          </div>
          <div class="hero-stat warning-high">
            <span class="stat-number">{{ stats.l2 }}</span>
            <span class="stat-label">L2 高危</span>
          </div>
          <div class="hero-stat warning">
            <span class="stat-number">{{ stats.l3 }}</span>
            <span class="stat-label">L3 预警</span>
          </div>
          <div class="hero-stat info">
            <span class="stat-number">{{ stats.total }}</span>
            <span class="stat-label">活跃告警</span>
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
            placeholder="搜索告警标题或描述..."
            class="search-input"
          />
        </div>
        <el-select v-model="filterLevel" placeholder="告警级别" clearable class="filter-select">
          <el-option label="全部" value="all" />
          <el-option label="L1 紧急" value="L1" />
          <el-option label="L2 高危" value="L2" />
          <el-option label="L3 预警" value="L3" />
          <el-option label="L4 关注" value="L4" />
        </el-select>
        <el-select v-model="filterType" placeholder="告警类型" clearable class="filter-select">
          <el-option label="全部" value="all" />
          <el-option v-for="type in alertTypes" :key="type" :label="type" :value="type" />
        </el-select>
      </div>
      <div class="filter-right">
        <router-link to="/alert/history">
          <el-button :icon="Clock">历史记录</el-button>
        </router-link>
        <router-link to="/alert/disease-kb">
          <el-button :icon="BookOpen">病害知识库</el-button>
        </router-link>
      </div>
    </div>

    <!-- Alerts Dual Panel Layout -->
    <div class="alerts-layout">
      <!-- Left: Alert List -->
      <div class="alert-list-panel">
        <div class="panel-header">
          <h3>告警列表</h3>
          <span class="panel-count">{{ alerts.length }}条告警</span>
        </div>
        <div class="alerts-list">
          <div
            v-for="alert in alerts"
            :key="alert.id"
            :class="['alert-item', getAlertLevelClass(alert.level)]"
            @click="navigateToDetail(alert.id)"
          >
            <div class="alert-level-indicator">
              <component :is="getAlertIcon(alert.level)" :size="18" />
            </div>
            <div class="alert-info">
              <div class="alert-title-row">
                <span class="alert-level-badge" :style="{ background: getLevelColor(alert.level).text }">
                  {{ getAlertLevelText(alert.level) }}
                </span>
                <h4 class="alert-title">{{ alert.title }}</h4>
              </div>
              <div class="alert-description">{{ alert.description }}</div>
              <div class="alert-meta">
                <span class="alert-time">
                  <Clock :size="12" />
                  {{ new Date(alert.createdAt).toLocaleString('zh-CN') }}
                </span>
                <el-tag :type="alert.status === 'active' ? 'warning' : 'success'" size="small">
                  {{ alert.status === 'active' ? '待处理' : '已关闭' }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Alert Stats Cards -->
      <div class="alert-stats-panel">
        <div class="stats-grid">
          <div class="alert-stat-card l1">
            <div class="stat-icon">
              <ShieldAlert :size="24" />
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.l1 }}</span>
              <span class="stat-label">L1 紧急告警</span>
            </div>
          </div>
          <div class="alert-stat-card l2">
            <div class="stat-icon">
              <AlertTriangle :size="24" />
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.l2 }}</span>
              <span class="stat-label">L2 高危告警</span>
            </div>
          </div>
          <div class="alert-stat-card l3">
            <div class="stat-icon">
              <AlertCircle :size="24" />
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.l3 }}</span>
              <span class="stat-label">L3 预警</span>
            </div>
          </div>
          <div class="alert-stat-card l4">
            <div class="stat-icon">
              <Info :size="24" />
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ stats.l4 }}</span>
              <span class="stat-label">L4 关注</span>
            </div>
          </div>
        </div>

        <!-- Level Distribution -->
        <div class="level-distribution">
          <h4>告警级别分布</h4>
          <div class="distribution-bars">
            <div class="dist-item">
              <div class="dist-bar-bg">
                <div class="dist-bar l1" :style="{ width: stats.total > 0 ? (stats.l1 / stats.total * 100) + '%' : '0' }"></div>
              </div>
              <span class="dist-label">L1 {{ stats.l1 }}</span>
            </div>
            <div class="dist-item">
              <div class="dist-bar-bg">
                <div class="dist-bar l2" :style="{ width: stats.total > 0 ? (stats.l2 / stats.total * 100) + '%' : '0' }"></div>
              </div>
              <span class="dist-label">L2 {{ stats.l2 }}</span>
            </div>
            <div class="dist-item">
              <div class="dist-bar-bg">
                <div class="dist-bar l3" :style="{ width: stats.total > 0 ? (stats.l3 / stats.total * 100) + '%' : '0' }"></div>
              </div>
              <span class="dist-label">L3 {{ stats.l3 }}</span>
            </div>
            <div class="dist-item">
              <div class="dist-bar-bg">
                <div class="dist-bar l4" :style="{ width: stats.total > 0 ? (stats.l4 / stats.total * 100) + '%' : '0' }"></div>
              </div>
              <span class="dist-label">L4 {{ stats.l4 }}</span>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="quick-actions">
          <h4>快速操作</h4>
          <div class="action-buttons">
            <el-button type="danger" :icon="ShieldAlert" style="width: 100%">
              一键处理紧急告警
            </el-button>
            <el-button type="warning" :icon="CheckCircle2" style="width: 100%">
              批量关闭已处理
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <el-empty v-if="alerts.length === 0" description="暂无告警数据" />
  </div>
</template>

<style scoped>
.alert-dashboard {
  padding: 0;
  background: linear-gradient(180deg, #fef2f2 0%, #fff7ed 50%, #fff 100%);
  min-height: calc(100vh - 120px);
}

/* Hero Section - Ocean Style */
.alert-hero {
  position: relative;
  background: linear-gradient(135deg, #991b1b 0%, #b91c1c 50%, #dc2626 100%);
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
  color: #fca5a5;
  animation: pulse-alert 2s ease-in-out infinite;
}

@keyframes pulse-alert {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.8; transform: scale(1.05); }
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

.hero-stat.danger {
  background: rgba(239, 68, 68, 0.25);
  border: 1px solid rgba(239, 68, 68, 0.4);
}

.hero-stat.warning-high {
  background: rgba(249, 115, 22, 0.25);
  border: 1px solid rgba(249, 115, 22, 0.4);
}

.hero-stat.warning {
  background: rgba(245, 158, 11, 0.25);
  border: 1px solid rgba(245, 158, 11, 0.4);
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
  width: 280px;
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
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
}

.filter-select {
  width: 140px;
}

.filter-right {
  display: flex;
  gap: 12px;
}

/* Dual Panel Layout */
.alerts-layout {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 24px;
}

/* Alert List Panel */
.alert-list-panel {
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

.alerts-list {
  padding: 12px;
  max-height: calc(100vh - 400px);
  overflow-y: auto;
}

.alert-item {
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

.alert-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateX(4px);
}

.alert-item.alert-l1 {
  border-left: 3px solid #ef4444;
}

.alert-item.alert-l2 {
  border-left: 3px solid #f97316;
}

.alert-item.alert-l3 {
  border-left: 3px solid #f59e0b;
}

.alert-item.alert-l4 {
  border-left: 3px solid #3b82f6;
}

.alert-level-indicator {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.alert-item.alert-l1 .alert-level-indicator {
  background: #fee2e2;
  color: #dc2626;
}

.alert-item.alert-l2 .alert-level-indicator {
  background: #ffedd5;
  color: #ea580c;
}

.alert-item.alert-l3 .alert-level-indicator {
  background: #fef3c7;
  color: #d97706;
}

.alert-item.alert-l4 .alert-level-indicator {
  background: #dbeafe;
  color: #2563eb;
}

.alert-info {
  flex: 1;
  min-width: 0;
}

.alert-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.alert-level-badge {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  flex-shrink: 0;
}

.alert-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.alert-description {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 8px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.alert-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.alert-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--text-disabled);
}

/* Alert Stats Panel */
.alert-stats-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.alert-stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: var(--radius-md);
  border: 1px solid;
}

.alert-stat-card.l1 {
  background: #fef2f2;
  border-color: #fca5a5;
}

.alert-stat-card.l2 {
  background: #fff7ed;
  border-color: #fdba74;
}

.alert-stat-card.l3 {
  background: #fffbeb;
  border-color: #fcd34d;
}

.alert-stat-card.l4 {
  background: #eff6ff;
  border-color: #93c5fd;
}

.stat-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.alert-stat-card.l1 .stat-icon {
  background: rgba(239, 68, 68, 0.15);
  color: #dc2626;
}

.alert-stat-card.l2 .stat-icon {
  background: rgba(249, 115, 22, 0.15);
  color: #ea580c;
}

.alert-stat-card.l3 .stat-icon {
  background: rgba(245, 158, 11, 0.15);
  color: #d97706;
}

.alert-stat-card.l4 .stat-icon {
  background: rgba(59, 130, 246, 0.15);
  color: #2563eb;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1;
}

.stat-label {
  font-size: 11px;
  color: var(--text-secondary);
  margin-top: 4px;
}

/* Level Distribution */
.level-distribution {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 16px 20px;
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
}

.level-distribution h4 {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 12px 0;
}

.distribution-bars {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dist-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.dist-bar-bg {
  flex: 1;
  height: 20px;
  background: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
}

.dist-bar {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.dist-bar.l1 { background: linear-gradient(90deg, #ef4444, #dc2626); }
.dist-bar.l2 { background: linear-gradient(90deg, #f97316, #ea580c); }
.dist-bar.l3 { background: linear-gradient(90deg, #f59e0b, #d97706); }
.dist-bar.l4 { background: linear-gradient(90deg, #3b82f6, #2563eb); }

.dist-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
  min-width: 60px;
}

/* Quick Actions */
.quick-actions {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 16px 20px;
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
}

.quick-actions h4 {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 12px 0;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* Responsive */
@media (max-width: 1200px) {
  .alerts-layout {
    grid-template-columns: 1fr;
  }

  .hero-stats {
    grid-template-columns: repeat(2, 1fr);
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

  .stats-grid {
    grid-template-columns: 1fr;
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
}
</style>
