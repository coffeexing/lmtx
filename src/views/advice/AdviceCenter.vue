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
  TrendingUp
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

function getPriorityColor(priority) {
  if (priority === 1) return '#dc2626'
  if (priority === 2) return '#ea580c'
  if (priority === 3) return '#d97706'
  return '#2563eb'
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
</script>

<template>
  <div class="advice-center">
    <!-- Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">{{ stats.total }}</div>
        <div class="stat-label">建议总数</div>
      </div>
      <div class="stat-card high-priority">
        <div class="stat-value">{{ stats.high }}</div>
        <div class="stat-label">高优先级</div>
      </div>
      <div class="stat-card pending">
        <div class="stat-value">{{ stats.pending }}</div>
        <div class="stat-label">待处理</div>
      </div>
      <div class="stat-card active">
        <div class="stat-value">{{ stats.active }}</div>
        <div class="stat-label">执行中</div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions">
      <router-link to="/advice/calculator">
        <el-button icon="Calculator">参数计算工具</el-button>
      </router-link>
      <router-link to="/advice/logs">
        <el-button icon="Document">操作记录</el-button>
      </router-link>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="filter-left">
        <el-select
          v-model="filterType"
          placeholder="建议类型"
          clearable
          style="width: 150px"
        >
          <el-option label="全部" value="all" />
          <el-option v-for="type in adviceTypes" :key="type" :label="getTypeName(type)" :value="type" />
        </el-select>
        <el-select
          v-model="filterPriority"
          placeholder="优先级"
          clearable
          style="width: 120px; margin-left: 12px"
        >
          <el-option label="全部" value="all" />
          <el-option label="高优先级" value="high" />
          <el-option label="普通" value="low" />
        </el-select>
      </div>
    </div>

    <!-- Advice Cards -->
    <div class="advice-list">
      <div
        v-for="advice in advices"
        :key="advice.id"
        :class="['advice-card', `priority-${advice.priority}`]"
        @click="navigateToDetail(advice.id)"
      >
        <div class="advice-header">
          <div class="advice-type">
            <component :is="getTypeIcon(advice.type)" :size="18" />
            <span>{{ getTypeName(advice.type) }}</span>
          </div>
          <div class="advice-meta">
            <span class="priority-badge" :style="{ background: getPriorityColor(advice.priority) }">
              优先级{{ advice.priority }}
            </span>
            <el-tag :type="advice.status === 'pending' ? 'warning' : 'success'" size="small">
              {{ advice.status === 'pending' ? '待处理' : '执行中' }}
            </el-tag>
          </div>
        </div>

        <h3 class="advice-title">{{ advice.title }}</h3>
        <p class="advice-description">{{ advice.description }}</p>

        <div class="advice-footer">
          <span class="advice-cage" v-if="advice.cageId">
            <Fish :size="14" />
            {{ dataStore.cages.find(c => c.id === advice.cageId)?.name || '相关网箱' }}
          </span>
          <span class="advice-time">
            <Calendar :size="14" />
            {{ new Date(advice.createdAt).toLocaleDateString('zh-CN') }}
          </span>
          <el-button type="primary" size="small" @click.stop="navigateToDetail(advice.id)">
            查看详情
          </el-button>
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
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: var(--surface);
  padding: 20px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  text-align: center;
}

.stat-card.high-priority {
  border-color: #ef4444;
}

.stat-card.pending {
  border-color: #f59e0b;
}

.stat-card.active {
  border-color: #10b981;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.quick-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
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

.advice-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
}

.advice-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  border-left: 4px solid;
  cursor: pointer;
  transition: all 0.2s;
}

.advice-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.advice-card.priority-1 {
  border-left-color: #dc2626;
}

.advice-card.priority-2 {
  border-left-color: #ea580c;
}

.advice-card.priority-3 {
  border-left-color: #d97706;
}

.advice-card.priority-4 {
  border-left-color: #2563eb;
}

.advice-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.advice-type {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--text-secondary);
  padding: 4px 10px;
  background: #f8fafc;
  border-radius: 4px;
}

.advice-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.priority-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  color: #fff;
}

.advice-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 8px 0;
}

.advice-description {
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0 0 16px 0;
  line-height: 1.5;
}

.advice-footer {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.advice-cage,
.advice-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-secondary);
}

@media (max-width: 768px) {
  .advice-list {
    grid-template-columns: 1fr;
  }

  .filter-bar {
    flex-direction: column;
    gap: 12px;
  }
}
</style>
