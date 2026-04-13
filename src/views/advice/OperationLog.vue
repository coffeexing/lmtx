<script setup>
import { ref, computed } from 'vue'
import { useDataStore } from '@/stores/data'
import { Search, Filter, Calendar } from 'lucide-vue-next'

const dataStore = useDataStore()
const dateRange = ref([])
const filterType = ref('all')
const filterCage = ref('all')

const logs = computed(() => {
  return dataStore.operationLogs.filter(log => {
    const matchType = filterType.value === 'all' || log.type === filterType.value
    const matchCage = filterCage.value === 'all' || !log.cageId || log.cageId === filterCage.value
    return matchType && matchCage
  })
})

const logTypes = computed(() => {
  const types = new Set(dataStore.operationLogs.map(l => l.type))
  return Array.from(types)
})

const cageOptions = computed(() => {
  return dataStore.cages.map(c => ({ value: c.id, label: c.name }))
})

function getTypeName(type) {
  const map = {
    feeding: '投喂',
    net_clean: '网衣清洗',
    death_removal: '死鱼清理',
    equipment: '设备维护',
    observation: '巡查记录',
    harvest: '收获',
    medicine: '用药'
  }
  return map[type] || '其他'
}
</script>

<template>
  <div class="operation-log">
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
          v-model="filterType"
          placeholder="操作类型"
          clearable
          style="width: 150px; margin-left: 12px"
        >
          <el-option label="全部" value="all" />
          <el-option v-for="type in logTypes" :key="type" :label="getTypeName(type)" :value="type" />
        </el-select>
        <el-select
          v-model="filterCage"
          placeholder="关联网箱"
          clearable
          style="width: 150px; margin-left: 12px"
        >
          <el-option label="全部" value="all" />
          <el-option v-for="opt in cageOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </div>
      <div class="filter-right">
        <el-button :icon="Search">查询</el-button>
        <el-button>导出报表</el-button>
      </div>
    </div>

    <!-- Logs Table -->
    <el-table :data="logs" style="width: 100%" border>
      <el-table-column prop="id" label="编号" width="100" />
      <el-table-column label="类型" width="120">
        <template #default="{ row }">
          <el-tag size="small">{{ getTypeName(row.type) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="cageName" label="关联网箱" width="120" />
      <el-table-column prop="operator" label="操作人员" width="100" />
      <el-table-column label="时间" width="180">
        <template #default="{ row }">
          {{ new Date(row.timestamp).toLocaleString('zh-CN') }}
        </template>
      </el-table-column>
      <el-table-column prop="details" label="详情" show-overflow-tooltip />
    </el-table>

    <!-- Empty State -->
    <el-empty v-if="logs.length === 0" description="暂无操作记录" />
  </div>
</template>

<style scoped>
.operation-log {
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

@media (max-width: 768px) {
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
