<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import { useAppStore } from '@/stores/app'
import {
  Fish,
  Waves,
  Thermometer,
  Eye,
  Search,
  Filter
} from 'lucide-vue-next'

const router = useRouter()
const dataStore = useDataStore()
const appStore = useAppStore()

const searchQuery = ref('')
const filterSpecies = ref('all')
const filterBlock = ref('all')
const filterStatus = ref('all')

const cages = computed(() => {
  return dataStore.cages.filter(cage => {
    const matchSearch = cage.name.includes(searchQuery.value) ||
                        cage.speciesName.includes(searchQuery.value)
    const matchSpecies = filterSpecies.value === 'all' || cage.species === filterSpecies.value
    const matchBlock = filterBlock.value === 'all' || cage.block === filterBlock.value
    const matchStatus = filterStatus.value === 'all' || cage.status === filterStatus.value
    return matchSearch && matchSpecies && matchBlock && matchStatus
  })
})

const speciesOptions = computed(() => {
  const species = new Set(dataStore.cages.map(c => c.species))
  return Array.from(species).map(s => ({
    value: s,
    label: dataStore.cages.find(c => c.species === s)?.speciesName || s
  }))
})

const blockOptions = computed(() => {
  const blocks = new Set(dataStore.cages.map(c => c.block))
  return Array.from(blocks).map(b => ({ value: b, label: b }))
})

function getStatusClass(status) {
  const map = {
    normal: 'status-normal',
    warning: 'status-warning',
    alert: 'status-alert'
  }
  return map[status] || 'status-normal'
}

function getStatusText(status) {
  const map = {
    normal: '正常',
    warning: '预警',
    alert: '告警'
  }
  return map[status] || '正常'
}

function navigateToDetail(cageId) {
  router.push(`/cage/${cageId}`)
}

function getNetStatusText(status) {
  const map = {
    normal: '正常',
    clean_needed: '需清洗',
    change_needed: '需更换'
  }
  return map[status] || '正常'
}
</script>

<template>
  <div class="cage-list-overview">
    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="filter-left">
        <el-input
          v-model="searchQuery"
          placeholder="搜索网箱名称或品种..."
          prefix-icon="Search"
          clearable
          style="width: 300px"
        />
        <el-select
          v-model="filterSpecies"
          placeholder="养殖品种"
          clearable
          style="width: 180px; margin-left: 12px"
        >
          <el-option label="全部" value="all" />
          <el-option
            v-for="opt in speciesOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
        <el-select
          v-model="filterBlock"
          placeholder="区块"
          clearable
          style="width: 120px; margin-left: 12px"
        >
          <el-option label="全部" value="all" />
          <el-option v-for="opt in blockOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
        <el-select
          v-model="filterStatus"
          placeholder="状态"
          clearable
          style="width: 120px; margin-left: 12px"
        >
          <el-option label="全部" value="all" />
          <el-option label="正常" value="normal" />
          <el-option label="预警" value="warning" />
          <el-option label="告警" value="alert" />
        </el-select>
      </div>
    </div>

    <!-- Summary Stats -->
    <div class="summary-stats">
      <div class="stat-card">
        <div class="stat-value">{{ cages.length }}</div>
        <div class="stat-label">总网箱数</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ cages.filter(c => c.status === 'normal').length }}</div>
        <div class="stat-label">正常</div>
      </div>
      <div class="stat-card warning">
        <div class="stat-value">{{ cages.filter(c => c.status === 'warning').length }}</div>
        <div class="stat-label">预警</div>
      </div>
      <div class="stat-card alert">
        <div class="stat-value">{{ cages.filter(c => c.status === 'alert').length }}</div>
        <div class="stat-label">告警</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">
          {{ cages.reduce((sum, c) => sum + c.stockCount, 0).toLocaleString() }}
        </div>
        <div class="stat-label">总尾数估算</div>
      </div>
    </div>

    <!-- Cage Cards Grid -->
    <div class="cages-grid">
      <div
        v-for="cage in cages"
        :key="cage.id"
        :class="['cage-card', getStatusClass(cage.status)]"
        @click="navigateToDetail(cage.id)"
      >
        <div class="cage-header">
          <div class="cage-info">
            <h3 class="cage-name">{{ cage.name }}</h3>
            <span class="cage-block">{{ cage.block }}</span>
          </div>
          <el-tag :type="cage.status === 'normal' ? 'success' : cage.status === 'warning' ? 'warning' : 'danger'" size="small">
            {{ getStatusText(cage.status) }}
          </el-tag>
        </div>

        <div class="cage-species">
          <Fish :size="16" />
          <span>{{ cage.speciesName }}</span>
        </div>

        <div class="cage-data">
          <div class="data-row">
            <span class="data-label">入苗日期</span>
            <span class="data-value">{{ cage.stockDate }}</span>
          </div>
          <div class="data-row">
            <span class="data-label">当前尾数</span>
            <span class="data-value">{{ cage.stockCount.toLocaleString() }}尾</span>
          </div>
          <div class="data-row">
            <span class="data-label">当前均重</span>
            <span class="data-value">{{ cage.avgWeight }}g</span>
          </div>
          <div class="data-row">
            <span class="data-label">鱼群活跃度</span>
            <span class="data-value activity" :class="{ low: cage.fishActivity < 60 }">
              {{ cage.fishActivity }}%
            </span>
          </div>
        </div>

        <div class="cage-footer">
          <div class="net-status">
            <Eye :size="14" />
            <span>网衣：{{ getNetStatusText(cage.netStatus) }}</span>
          </div>
          <div class="equipment-status">
            <span v-if="cage.equipment?.light" class="equip on" title="水下灯">💡</span>
            <span v-if="cage.equipment?.aerator" class="equip on" title="增氧设备">💨</span>
            <span v-if="cage.equipment?.feeder" class="equip on" title="投料机">🍽️</span>
          </div>
        </div>

        <div class="cage-actions">
          <el-button type="primary" size="small" @click.stop="navigateToDetail(cage.id)">
            查看详情
          </el-button>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <el-empty v-if="cages.length === 0" description="暂无网箱数据" />
  </div>
</template>

<style scoped>
.cage-list-overview {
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

.summary-stats {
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

.stat-card.warning {
  border-color: #f59e0b;
}

.stat-card.alert {
  border-color: #ef4444;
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

.cages-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

.cage-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  border-left: 4px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
}

.cage-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.cage-card.status-normal {
  border-left-color: #10b981;
}

.cage-card.status-warning {
  border-left-color: #f59e0b;
}

.cage-card.status-alert {
  border-left-color: #ef4444;
}

.cage-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.cage-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.cage-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.cage-block {
  font-size: 12px;
  color: var(--text-secondary);
  background: #f8fafc;
  padding: 2px 8px;
  border-radius: 4px;
}

.cage-species {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--text-primary);
  margin-bottom: 16px;
}

.cage-species {
  color: var(--primary);
}

.cage-data {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.data-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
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

.data-value.activity {
  color: #10b981;
}

.data-value.activity.low {
  color: #f59e0b;
}

.cage-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid var(--border);
  margin-bottom: 12px;
}

.net-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-secondary);
}

.equipment-status {
  display: flex;
  gap: 8px;
}

.equip {
  font-size: 16px;
  opacity: 0.3;
}

.equip.on {
  opacity: 1;
}

.cage-actions {
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .cages-grid {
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
}
</style>
