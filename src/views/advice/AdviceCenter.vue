<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import {
  Zap,
  AlertTriangle,
  Droplet,
  Eye,
  Fish,
  Calendar,
  Thermometer,
  TrendingUp,
  Lightbulb,
  ClipboardCheck,
  Clock,
  CheckCircle,
  Search
} from 'lucide-vue-next'

const router = useRouter()
const dataStore = useDataStore()

const filterType = ref('all')
const filterPriority = ref('all')
const searchQuery = ref('')

const advices = computed(() => {
  return dataStore.advices.filter(advice => {
    const matchType = filterType.value === 'all' || advice.type === filterType.value
    const matchPriority = filterPriority.value === 'all' ||
                          (filterPriority.value === 'high' && advice.priority <= 2) ||
                          (filterPriority.value === 'low' && advice.priority > 2)
    const matchSearch = !searchQuery.value ||
                        advice.title.includes(searchQuery.value) ||
                        advice.description.includes(searchQuery.value)
    return matchType && matchPriority && matchSearch
  }).sort((a, b) => a.priority - b.priority)
})

const adviceTypes = computed(() => {
  const types = new Set(dataStore.advices.map(a => a.type))
  return Array.from(types)
})

function getTypeIcon(type) {
  const iconMap = {
    emergency: Zap,
    warning: AlertTriangle,
    feeding: Droplet,
    maintenance: Eye,
    harvest: Fish,
    health: Thermometer
  }
  return iconMap[type] || TrendingUp
}

function getTypeName(type) {
  const nameMap = {
    emergency: '紧急',
    warning: '预警',
    feeding: '投喂',
    maintenance: '维护',
    harvest: '收获',
    health: '健康'
  }
  return nameMap[type] || '其他'
}

function getTypeColor(type) {
  const colorMap = {
    emergency: '#dc2626',
    warning: '#ea580c',
    feeding: '#059669',
    maintenance: '#0891b2',
    harvest: '#7c3aed',
    health: '#db2777'
  }
  return colorMap[type] || '#64748b'
}

function getPriorityDot(priority) {
  if (priority === 1) return { color: '#dc2626', label: 'P1' }
  if (priority === 2) return { color: '#ea580c', label: 'P2' }
  if (priority === 3) return { color: '#d97706', label: 'P3' }
  return { color: '#2563eb', label: 'P4' }
}

function navigateToDetail(adviceId) {
  router.push(`/advice/${adviceId}`)
}

const stats = computed(() => ({
  total: dataStore.advices.length,
  high: dataStore.advices.filter(a => a.priority <= 2).length,
  pending: dataStore.advices.filter(a => a.status === 'pending').length,
  active: dataStore.advices.filter(a => a.status === 'active').length
}))

// Type distribution for chart
const typeDistribution = computed(() => {
  const distribution = {}
  dataStore.advices.forEach(a => {
    distribution[a.type] = (distribution[a.type] || 0) + 1
  })
  return Object.entries(distribution).map(([type, count]) => ({
    type,
    name: getTypeName(type),
    count,
    color: getTypeColor(type)
  }))
})
</script>

<template>
  <div class="advice-center">
    <!-- Ocean-style Hero Section -->
    <div class="advice-hero">
      <div class="hero-bg">
        <div class="wave wave-1"></div>
        <div class="wave wave-2"></div>
        <div class="wave wave-3"></div>
      </div>
      <div class="hero-content">
        <div class="hero-title">
          <Lightbulb :size="48" class="hero-icon" />
          <div>
            <h1>养殖建议中心</h1>
            <p>Intelligent Aquaculture Advisory System</p>
          </div>
        </div>
        <div class="hero-stats">
          <div class="hero-stat">
            <span class="stat-number">{{ stats.total }}</span>
            <span class="stat-label">建议总数</span>
          </div>
          <div class="hero-stat warning-high">
            <span class="stat-number">{{ stats.high }}</span>
            <span class="stat-label">高优先级</span>
          </div>
          <div class="hero-stat warning">
            <span class="stat-number">{{ stats.pending }}</span>
            <span class="stat-label">待处理</span>
          </div>
          <div class="hero-stat success">
            <span class="stat-number">{{ stats.active }}</span>
            <span class="stat-label">执行中</span>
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
            placeholder="搜索建议标题或描述..."
            class="search-input"
          />
        </div>
        <el-select v-model="filterType" placeholder="建议类型" clearable class="filter-select">
          <el-option label="全部" value="all" />
          <el-option v-for="type in adviceTypes" :key="type" :label="getTypeName(type)" :value="type" />
        </el-select>
        <el-select v-model="filterPriority" placeholder="优先级" clearable class="filter-select">
          <el-option label="全部" value="all" />
          <el-option label="高优先级 (P1-P2)" value="high" />
          <el-option label="普通 (P3-P4)" value="low" />
        </el-select>
      </div>
      <div class="filter-right">
        <router-link to="/advice/calculator">
          <el-button :icon="ClipboardCheck">计算工具</el-button>
        </router-link>
        <router-link to="/advice/logs">
          <el-button :icon="Clock">操作记录</el-button>
        </router-link>
      </div>
    </div>

    <!-- Advice Dual Panel Layout -->
    <div class="advice-layout">
      <!-- Left: Advice List -->
      <div class="advice-list-panel">
        <div class="panel-header">
          <h3>养殖建议列表</h3>
          <span class="panel-count">{{ advices.length }}条建议</span>
        </div>
        <div class="advices-list">
          <div
            v-for="advice in advices"
            :key="advice.id"
            :class="['advice-item', `priority-${advice.priority}`]"
            @click="navigateToDetail(advice.id)"
          >
            <div class="advice-priority">
              <span>{{ getPriorityDot(advice.priority).label }}</span>
            </div>
            <div class="advice-info">
              <div class="advice-header-row">
                <div class="advice-type-badge" :style="{ background: getTypeColor(advice.type) }">
                  <component :is="getTypeIcon(advice.type)" :size="12" />
                  <span>{{ getTypeName(advice.type) }}</span>
                </div>
                <el-tag
                  :type="advice.status === 'pending' ? 'warning' : 'success'"
                  size="small"
                >
                  {{ advice.status === 'pending' ? '待处理' : '执行中' }}
                </el-tag>
              </div>
              <h4 class="advice-title">{{ advice.title }}</h4>
              <p class="advice-description">{{ advice.description }}</p>
              <div class="advice-meta">
                <span class="advice-cage" v-if="advice.cageId">
                  <Fish :size="12" />
                  {{ dataStore.cages.find(c => c.id === advice.cageId)?.name || '相关网箱' }}
                </span>
                <span class="advice-date">
                  <Calendar :size="12" />
                  {{ new Date(advice.createdAt).toLocaleDateString('zh-CN') }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Stats & Overview -->
      <div class="advice-stats-panel">
        <!-- Type Distribution -->
        <div class="stats-card">
          <h4>建议类型分布</h4>
          <div class="distribution-bars">
            <div
              v-for="item in typeDistribution"
              :key="item.type"
              class="dist-item"
            >
              <div class="dist-info">
                <component :is="getTypeIcon(item.type)" :size="14" />
                <span class="dist-name">{{ item.name }}</span>
              </div>
              <div class="dist-bar-wrapper">
                <div class="dist-bar-bg">
                  <div
                    class="dist-bar-fill"
                    :style="{ width: (item.count / stats.total * 100) + '%', background: item.color }"
                  ></div>
                </div>
                <span class="dist-count">{{ item.count }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Priority Overview -->
        <div class="stats-card">
          <h4>优先级概览</h4>
          <div class="priority-grid">
            <div class="priority-item p1">
              <div class="priority-badge">P1</div>
              <div class="priority-info">
                <span class="priority-label">紧急</span>
                <span class="priority-count">{{ advices.filter(a => a.priority === 1).length }}</span>
              </div>
            </div>
            <div class="priority-item p2">
              <div class="priority-badge">P2</div>
              <div class="priority-info">
                <span class="priority-label">高危</span>
                <span class="priority-count">{{ advices.filter(a => a.priority === 2).length }}</span>
              </div>
            </div>
            <div class="priority-item p3">
              <div class="priority-badge">P3</div>
              <div class="priority-info">
                <span class="priority-label">普通</span>
                <span class="priority-count">{{ advices.filter(a => a.priority === 3).length }}</span>
              </div>
            </div>
            <div class="priority-item p4">
              <div class="priority-badge">P4</div>
              <div class="priority-info">
                <span class="priority-label">低</span>
                <span class="priority-count">{{ advices.filter(a => a.priority === 4).length }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Status Overview -->
        <div class="stats-card">
          <h4>执行状态</h4>
          <div class="status-overview">
            <div class="status-item pending">
              <div class="status-indicator"></div>
              <div class="status-info">
                <span class="status-label">待处理</span>
                <span class="status-count">{{ stats.pending }}</span>
              </div>
            </div>
            <div class="status-item active">
              <div class="status-indicator"></div>
              <div class="status-info">
                <span class="status-label">执行中</span>
                <span class="status-count">{{ stats.active }}</span>
              </div>
            </div>
            <div class="status-item completed">
              <div class="status-indicator"></div>
              <div class="status-info">
                <span class="status-label">已完成</span>
                <span class="status-count">{{ dataStore.advices.filter(a => a.status === 'completed').length }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="stats-card quick-actions">
          <h4>快速操作</h4>
          <div class="action-buttons">
            <el-button
              type="primary"
              :icon="ClipboardCheck"
              style="width: 100%"
              @click="$router.push('/advice/calculator')"
            >
              参数计算工具
            </el-button>
            <el-button
              type="success"
              :icon="CheckCircle"
              style="width: 100%"
            >
              批量接受建议
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <el-empty v-if="advices.length === 0" description="暂无养殖建议" />
  </div>
</template>

<style scoped>
.advice-center {
  padding: 0;
  background: linear-gradient(180deg, #fef3c7 0%, #fef9c3 50%, #fff 100%);
  min-height: calc(100vh - 120px);
}

/* Hero Section - Ocean Style */
.advice-hero {
  position: relative;
  background: linear-gradient(135deg, #d97706 0%, #f59e0b 50%, #fbbf24 100%);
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
  color: #fef08a;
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

.hero-stat.warning-high {
  background: rgba(234, 88, 12, 0.25);
  border: 1px solid rgba(234, 88, 12, 0.4);
}

.hero-stat.warning {
  background: rgba(245, 158, 11, 0.25);
  border: 1px solid rgba(245, 158, 11, 0.4);
}

.hero-stat.success {
  background: rgba(16, 185, 129, 0.25);
  border: 1px solid rgba(16, 185, 129, 0.4);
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
  box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.1);
}

.filter-select {
  width: 160px;
}

.filter-right {
  display: flex;
  gap: 12px;
}

/* Dual Panel Layout */
.advice-layout {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 24px;
}

/* Advice List Panel */
.advice-list-panel {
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

.advices-list {
  padding: 12px;
  max-height: calc(100vh - 400px);
  overflow-y: auto;
}

.advice-item {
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

.advice-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateX(4px);
}

.advice-item.priority-1 {
  border-left: 3px solid #dc2626;
}

.advice-item.priority-2 {
  border-left: 3px solid #ea580c;
}

.advice-item.priority-3 {
  border-left: 3px solid #d97706;
}

.advice-item.priority-4 {
  border-left: 3px solid #2563eb;
}

.advice-priority {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 800;
  color: #fff;
}

.advice-item.priority-1 .advice-priority {
  background: #dc2626;
}

.advice-item.priority-2 .advice-priority {
  background: #ea580c;
}

.advice-item.priority-3 .advice-priority {
  background: #d97706;
}

.advice-item.priority-4 .advice-priority {
  background: #2563eb;
}

.advice-info {
  flex: 1;
  min-width: 0;
}

.advice-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.advice-type-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  color: #fff;
}

.advice-type-badge svg {
  width: 12px;
  height: 12px;
}

.advice-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 6px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.advice-description {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 8px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.advice-meta {
  display: flex;
  gap: 12px;
}

.advice-cage,
.advice-date {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--text-disabled);
}

/* Advice Stats Panel */
.advice-stats-panel {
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

/* Type Distribution */
.distribution-bars {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dist-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dist-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dist-info svg {
  color: var(--text-secondary);
}

.dist-name {
  font-size: 13px;
  color: var(--text-primary);
}

.dist-bar-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.dist-bar-bg {
  flex: 1;
  height: 10px;
  background: #e2e8f0;
  border-radius: 5px;
  overflow: hidden;
}

.dist-bar-fill {
  height: 100%;
  border-radius: 5px;
  transition: width 0.3s ease;
}

.dist-count {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  min-width: 25px;
  text-align: right;
}

/* Priority Grid */
.priority-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.priority-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: #f8fafc;
  border-radius: var(--radius-sm);
}

.priority-badge {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 800;
  color: #fff;
  flex-shrink: 0;
}

.priority-item.p1 .priority-badge { background: #dc2626; }
.priority-item.p2 .priority-badge { background: #ea580c; }
.priority-item.p3 .priority-badge { background: #d97706; }
.priority-item.p4 .priority-badge { background: #2563eb; }

.priority-info {
  display: flex;
  justify-content: space-between;
  flex: 1;
}

.priority-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.priority-count {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
}

/* Status Overview */
.status-overview {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: #f8fafc;
  border-radius: var(--radius-sm);
}

.status-indicator {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-item.pending .status-indicator { background: #f59e0b; }
.status-item.active .status-indicator { background: #10b981; }
.status-item.completed .status-indicator { background: #6b7280; }

.status-info {
  display: flex;
  justify-content: space-between;
  flex: 1;
}

.status-label {
  font-size: 13px;
  color: var(--text-primary);
}

.status-count {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-secondary);
}

/* Quick Actions */
.quick-actions .action-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* Responsive */
@media (max-width: 1200px) {
  .advice-layout {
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

  .priority-grid {
    grid-template-columns: 1fr;
  }
}
</style>
