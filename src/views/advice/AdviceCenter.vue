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
  CheckCircle
} from 'lucide-vue-next'

const router = useRouter()
const dataStore = useDataStore()

const filterType = ref('all')
const filterPriority = ref('all')

const advices = computed(() => {
  return dataStore.advices.filter(advice => {
    const matchType = filterType.value === 'all' || advice.type === filterType.value
    const matchPriority = filterPriority.value === 'all' ||
                          (filterPriority.value === 'high' && advice.priority <= 2) ||
                          (filterPriority.value === 'low' && advice.priority > 2)
    return matchType && matchPriority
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
    <!-- Advice Hero Section -->
    <div class="advice-hero">
      <div class="hero-decoration">
        <div class="deco-icon deco-1">
          <Lightbulb :size="32" />
        </div>
        <div class="deco-icon deco-2">
          <ClipboardCheck :size="24" />
        </div>
        <div class="deco-icon deco-3">
          <CheckCircle :size="28" />
        </div>
      </div>
      <div class="hero-content">
        <div class="hero-badge">
          <Lightbulb :size="14" />
          <span>智能养殖建议</span>
        </div>
        <h1 class="hero-title">养殖建议中心</h1>
        <p class="hero-subtitle">Intelligent Aquaculture Advisory System</p>
        <div class="hero-actions">
          <router-link to="/advice/calculator">
            <el-button type="primary" icon="Calculator">
              参数计算工具
            </el-button>
          </router-link>
          <router-link to="/advice/logs">
            <el-button icon="Document">
              操作记录
            </el-button>
          </router-link>
        </div>
      </div>
      <div class="hero-stats">
        <div class="hero-stat-card">
          <div class="stat-icon total">
            <ClipboardCheck :size="24" />
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ stats.total }}</span>
            <span class="stat-label">建议总数</span>
          </div>
        </div>
        <div class="hero-stat-card highlight">
          <div class="stat-icon high">
            <AlertTriangle :size="24" />
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ stats.high }}</span>
            <span class="stat-label">高优先级</span>
          </div>
        </div>
        <div class="hero-stat-card">
          <div class="stat-icon pending">
            <Clock :size="24" />
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ stats.pending }}</span>
            <span class="stat-label">待处理</span>
          </div>
        </div>
        <div class="hero-stat-card">
          <div class="stat-icon active">
            <CheckCircle :size="24" />
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ stats.active }}</span>
            <span class="stat-label">执行中</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Type Distribution Bar -->
    <div class="type-distribution">
      <div class="distribution-title">
        <TrendingUp :size="16" />
        <span>建议类型分布</span>
      </div>
      <div class="distribution-bar">
        <div
          v-for="item in typeDistribution"
          :key="item.type"
          class="distribution-segment"
          :style="{ width: (item.count / stats.total * 100) + '%', background: item.color }"
        >
          <span class="segment-label">{{ item.name }} ({{ item.count }})</span>
        </div>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="filter-left">
        <el-select
          v-model="filterType"
          placeholder="建议类型"
          clearable
          class="filter-select"
        >
          <el-option label="全部" value="all" />
          <el-option v-for="type in adviceTypes" :key="type" :label="getTypeName(type)" :value="type" />
        </el-select>
        <el-select
          v-model="filterPriority"
          placeholder="优先级"
          clearable
          class="filter-select"
        >
          <el-option label="全部" value="all" />
          <el-option label="高优先级 (P1-P2)" value="high" />
          <el-option label="普通 (P3-P4)" value="low" />
        </el-select>
      </div>
      <div class="filter-right">
        <span class="result-count">{{ advices.length }} 条建议</span>
      </div>
    </div>

    <!-- Advice Timeline List -->
    <div class="advice-timeline">
      <div
        v-for="advice in advices"
        :key="advice.id"
        :class="['timeline-item', `priority-${advice.priority}`]"
        @click="navigateToDetail(advice.id)"
      >
        <div class="timeline-marker">
          <div class="marker-dot" :style="{ background: getPriorityDot(advice.priority).color }">
            <span>{{ getPriorityDot(advice.priority).label }}</span>
          </div>
          <div class="marker-line" :style="{ background: getTypeColor(advice.type) }"></div>
        </div>
        <div class="timeline-card">
          <div class="card-header">
            <div class="type-badge" :style="{ background: getTypeColor(advice.type) }">
              <component :is="getTypeIcon(advice.type)" :size="14" />
              <span>{{ getTypeName(advice.type) }}</span>
            </div>
            <div class="card-meta">
              <el-tag
                :type="advice.status === 'pending' ? 'warning' : 'success'"
                size="small"
                effect="light"
              >
                {{ advice.status === 'pending' ? '待处理' : '执行中' }}
              </el-tag>
              <span class="create-date">
                <Calendar :size="12" />
                {{ new Date(advice.createdAt).toLocaleDateString('zh-CN') }}
              </span>
            </div>
          </div>
          <h3 class="card-title">{{ advice.title }}</h3>
          <p class="card-description">{{ advice.description }}</p>
          <div class="card-footer">
            <div class="card-left">
              <span class="cage-link" v-if="advice.cageId">
                <Fish :size="14" />
                {{ dataStore.cages.find(c => c.id === advice.cageId)?.name || '相关网箱' }}
              </span>
              <span class="validity" v-if="advice.validUntil">
                <Clock :size="14" />
                有效期至：{{ new Date(advice.validUntil).toLocaleDateString('zh-CN') }}
              </span>
            </div>
            <el-button type="primary" size="small" @click.stop="navigateToDetail(advice.id)">
              查看详情
              <TrendingUp :size="14" />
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
  background: linear-gradient(180deg, #fef3c7 0%, #fffbeb 50%, #fff 100%);
  min-height: calc(100vh - 120px);
}

/* Hero Section */
.advice-hero {
  position: relative;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%);
  border-radius: var(--radius-lg);
  padding: 0;
  margin-bottom: 24px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(217, 119, 6, 0.3);
}

.hero-decoration {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.deco-icon {
  position: absolute;
  color: rgba(255, 255, 255, 0.1);
  animation: float-slow 8s ease-in-out infinite;
}

.deco-1 {
  top: 15%;
  right: 10%;
  animation-delay: 0s;
}

.deco-2 {
  bottom: 30%;
  left: 5%;
  animation-delay: 3s;
}

.deco-3 {
  top: 50%;
  right: 25%;
  animation-delay: 5s;
}

@keyframes float-slow {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-15px) rotate(10deg); }
}

.hero-content {
  position: relative;
  z-index: 1;
  padding: 28px 32px;
  color: #fff;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 14px;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  backdrop-filter: blur(10px);
  margin-bottom: 12px;
}

.hero-title {
  font-size: 32px;
  font-weight: 800;
  margin: 0 0 4px 0;
  letter-spacing: -0.5px;
}

.hero-subtitle {
  font-size: 14px;
  opacity: 0.9;
  margin: 0 0 20px 0;
}

.hero-actions {
  display: flex;
  gap: 10px;
}

.hero-actions :deep(.el-button) {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.3);
  color: #fff;
  backdrop-filter: blur(10px);
}

.hero-actions :deep(.el-button:hover) {
  background: rgba(255, 255, 255, 0.3);
}

.hero-actions :deep(.el-button--primary) {
  background: #fff;
  color: #d97706;
  border-color: #fff;
}

.hero-stats {
  display: flex;
  gap: 12px;
  padding: 0 32px 24px;
  position: relative;
  z-index: 1;
}

.hero-stat-card {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: var(--radius-md);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.2s;
}

.hero-stat-card:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

.hero-stat-card.highlight {
  background: rgba(234, 88, 12, 0.3);
  border-color: rgba(255, 255, 255, 0.4);
}

.stat-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon.total {
  background: rgba(255, 255, 255, 0.3);
}

.stat-icon.high {
  background: rgba(234, 88, 12, 0.4);
  color: #fff;
}

.stat-icon.pending {
  background: rgba(255, 255, 255, 0.2);
  color: #fef08a;
}

.stat-icon.active {
  background: rgba(16, 185, 129, 0.3);
  color: #6ee7b7;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 24px;
  font-weight: 800;
  color: #fff;
  line-height: 1;
}

.stat-label {
  font-size: 12px;
  opacity: 0.9;
  color: rgba(255, 255, 255, 0.9);
}

/* Type Distribution */
.type-distribution {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  margin-bottom: 24px;
}

.distribution-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
}

.distribution-title svg {
  color: var(--primary);
}

.distribution-bar {
  flex: 1;
  display: flex;
  height: 36px;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: #f1f5f9;
}

.distribution-segment {
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  cursor: pointer;
  position: relative;
}

.distribution-segment:hover {
  filter: brightness(1.1);
}

.segment-label {
  font-size: 11px;
  font-weight: 600;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding: 0 6px;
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

.filter-select {
  width: 180px;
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
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  border-radius: 20px;
  font-weight: 500;
  border: 1px solid #fcd34d;
}

/* Timeline List */
.advice-timeline {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.timeline-item {
  display: flex;
  gap: 0;
  margin-bottom: 0;
  animation: slide-in 0.3s ease-out;
}

@keyframes slide-in {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.timeline-item:hover .marker-line {
  height: 100%;
}

.timeline-marker {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 20px;
  margin-right: 0;
  width: 52px;
  flex-shrink: 0;
}

.marker-dot {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 800;
  color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 1;
  border: 3px solid #fff;
}

.marker-line {
  width: 2px;
  height: 0;
  flex: 1;
  margin-top: 8px;
  transition: height 0.3s ease;
  min-height: 20px;
}

.timeline-card {
  flex: 1;
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 18px 20px;
  margin-bottom: 16px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.timeline-card::before {
  content: '';
  position: absolute;
  left: -8px;
  top: 22px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--border);
  transition: background 0.2s;
}

.timeline-item:hover .timeline-card::before {
  background: #d97706;
}

.timeline-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  transform: translateX(4px);
  border-color: #fcd34d;
}

.timeline-item.priority-1 .timeline-card {
  border-left: 3px solid #dc2626;
}

.timeline-item.priority-2 .timeline-card {
  border-left: 3px solid #ea580c;
}

.timeline-item.priority-3 .timeline-card {
  border-left: 3px solid #d97706;
}

.timeline-item.priority-4 .timeline-card {
  border-left: 3px solid #2563eb;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.type-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 10px;
}

.create-date {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-secondary);
}

.card-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 8px 0;
  line-height: 1.4;
}

.card-description {
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0 0 14px 0;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.card-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.cage-link,
.validity {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-secondary);
}

.cage-link svg {
  color: var(--primary);
}

/* Responsive */
@media (max-width: 768px) {
  .hero-stats {
    flex-wrap: wrap;
  }

  .hero-stat-card {
    flex: 1 1 calc(50% - 8px);
  }

  .type-distribution {
    flex-direction: column;
    align-items: flex-start;
  }

  .distribution-bar {
    width: 100%;
  }

  .filter-bar {
    flex-direction: column;
    gap: 12px;
  }

  .filter-left {
    flex-wrap: wrap;
  }

  .card-footer {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
}
</style>
