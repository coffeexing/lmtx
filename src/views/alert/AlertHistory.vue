<script setup>
import { ref, computed } from 'vue'
import { useDataStore } from '@/stores/data'
import { Search, Filter, Calendar } from 'lucide-vue-next'

const dataStore = useDataStore()
const dateRange = ref([])
const filterLevel = ref('all')
const filterStatus = ref('all')

const allAlerts = computed(() => {
  return dataStore.alerts
})

const filteredAlerts = computed(() => {
  return allAlerts.value.filter(alert => {
    const matchLevel = filterLevel.value === 'all' || alert.level === filterLevel.value
    const matchStatus = filterStatus.value === 'all' || alert.status === filterStatus.value
    return matchLevel && matchStatus
  })
})

const stats = computed(() => ({
  total: allAlerts.value.length,
  active: allAlerts.value.filter(a => a.status === 'active').length,
  closed: allAlerts.value.filter(a => a.status === 'closed').length
}))

function getAlertLevelText(level) {
  const map = {
    L1: '紧急',
    L2: '高危',
    L3: '预警',
    L4: '关注'
  }
  return map[level] || '关注'
}
</script>

<template>
  <div class="alert-history">
    <!-- Stats -->
    <div class="stats-bar">
      <div class="stat-item">
        <span class="stat-label">总预警数</span>
        <span class="stat-value">{{ stats.total }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">处理中</span>
        <span class="stat-value active">{{ stats.active }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">已结案</span>
        <span class="stat-value closed">{{ stats.closed }}</span>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="filter-left">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :icon="Calendar"
          style="width: 240px"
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
          v-model="filterStatus"
          placeholder="状态"
          clearable
          style="width: 120px; margin-left: 12px"
        >
          <el-option label="全部" value="all" />
          <el-option label="处理中" value="active" />
          <el-option label="已结案" value="closed" />
        </el-select>
      </div>
      <div class="filter-right">
        <el-button :icon="Search">查询</el-button>
        <el-button>导出报表</el-button>
      </div>
    </div>

    <!-- History Table -->
    <el-table :data="filteredAlerts" style="width: 100%" border>
      <el-table-column prop="id" label="编号" width="100" />
      <el-table-column label="等级" width="100">
        <template #default="{ row }">
          <span :class="['alert-level-badge', `alert-${row.level.toLowerCase()}`]">
            {{ getAlertLevelText(row.level) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="type" label="类型" width="120" />
      <el-table-column prop="title" label="标题" show-overflow-tooltip />
      <el-table-column prop="cageName" label="关联网箱" width="120" show-overflow-tooltip />
      <el-table-column label="触发时间" width="180">
        <template #default="{ row }">
          {{ new Date(row.triggeredAt).toLocaleString('zh-CN') }}
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'active' ? 'warning' : 'success'" size="small">
            {{ row.status === 'active' ? '处理中' : '已结案' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <router-link :to="`/alert/${row.id}`">
            <el-button type="primary" link>查看详情</el-button>
          </router-link>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<style scoped>
.alert-history {
  padding: 0;
}

.stats-bar {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 24px;
  background: var(--surface);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
}

.stat-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
}

.stat-value.active {
  color: #f59e0b;
}

.stat-value.closed {
  color: #10b981;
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

.alert-level-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.alert-level-badge.alert-l1 {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.alert-level-badge.alert-l2 {
  background: rgba(249, 115, 22, 0.1);
  color: #ea580c;
}

.alert-level-badge.alert-l3 {
  background: rgba(245, 158, 11, 0.1);
  color: #d97706;
}

.alert-level-badge.alert-l4 {
  background: rgba(59, 130, 246, 0.1);
  color: #2563eb;
}

@media (max-width: 768px) {
  .stats-bar {
    flex-direction: column;
    gap: 12px;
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
