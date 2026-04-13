<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import {
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  Info,
  Calendar,
  Fish,
  BookOpen
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const dataStore = useDataStore()

const advice = ref(null)
const adviceId = computed(() => route.params.adviceId)

function findAdvice() {
  advice.value = dataStore.advices.find(a => a.id === adviceId.value)
}

function getTypeName(type) {
  const map = {
    emergency: '紧急',
    warning: '预警',
    feeding: '投喂',
    maintenance: '维护',
    harvest: '收获',
    health: '健康'
  }
  return map[type] || '其他'
}

function getPriorityText(priority) {
  if (priority === 1) return '紧急'
  if (priority === 2) return '重要'
  if (priority === 3) return '普通'
  return '次要'
}

function handleAccept() {
  // TODO: Implement accept logic
}

function handleReject() {
  // TODO: Implement reject logic
}

onMounted(() => {
  findAdvice()
})

const relatedCage = computed(() => {
  if (!advice.value?.cageId) return null
  return dataStore.cages.find(c => c.id === advice.value.cageId)
})
</script>

<template>
  <div class="advice-detail" v-if="advice">
    <!-- Back Button -->
    <div class="back-bar">
      <el-button @click="router.back()" icon="ArrowLeft">返回建议中心</el-button>
    </div>

    <!-- Advice Header -->
    <div class="advice-header">
      <div class="header-content">
        <div class="advice-tags">
          <span class="tag type">{{ getTypeName(advice.type) }}</span>
          <span class="tag priority" :style="{ background: advice.priority <= 2 ? '#ef4444' : '#f59e0b' }">
            {{ getPriorityText(advice.priority) }}
          </span>
          <el-tag :type="advice.status === 'pending' ? 'warning' : 'success'" size="small">
            {{ advice.status === 'pending' ? '待处理' : '执行中' }}
          </el-tag>
        </div>
        <h2 class="advice-title">{{ advice.title }}</h2>
        <p class="advice-description">{{ advice.description }}</p>
      </div>
    </div>

    <!-- Details -->
    <div class="details-card">
      <h3 class="card-title">建议详情</h3>
      <p class="card-content">{{ advice.details }}</p>
    </div>

    <!-- Reference -->
    <div class="details-card">
      <h3 class="card-title">参考依据</h3>
      <div class="reference">
        <BookOpen :size="18" />
        <span>{{ advice.reference }}</span>
      </div>
    </div>

    <!-- Related Info -->
    <div class="details-card">
      <h3 class="card-title">相关信息</h3>
      <div class="info-grid">
        <div class="info-item">
          <span class="label">建议编号</span>
          <span class="value">{{ advice.id }}</span>
        </div>
        <div class="info-item">
          <span class="label">创建时间</span>
          <span class="value">{{ new Date(advice.createdAt).toLocaleString('zh-CN') }}</span>
        </div>
        <div class="info-item" v-if="relatedCage">
          <span class="label">关联网箱</span>
          <span class="value">
            <Fish :size="14" style="vertical-align: middle" />
            {{ relatedCage.name }} - {{ relatedCage.speciesName }}
          </span>
        </div>
        <div class="info-item">
          <span class="label">当前状态</span>
          <span class="value">
            <el-tag :type="advice.status === 'pending' ? 'warning' : 'success'" size="small">
              {{ advice.status === 'pending' ? '待处理' : '执行中' }}
            </el-tag>
          </span>
        </div>
      </div>
    </div>

    <!-- Actions -->
    <div class="action-buttons" v-if="advice.status === 'pending'">
      <el-button type="primary" size="large" @click="handleAccept">
        <CheckCircle :size="20" />
        接受建议
      </el-button>
      <el-button type="info" size="large" @click="handleReject">
        <Info :size="20" />
        暂不处理
      </el-button>
    </div>
  </div>

  <el-empty v-else description="未找到建议信息" />
</template>

<style scoped>
.advice-detail {
  padding: 0;
}

.back-bar {
  margin-bottom: 24px;
}

.advice-header {
  background: linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%);
  padding: 32px;
  border-radius: var(--radius-lg);
  margin-bottom: 24px;
  color: #fff;
}

.advice-tags {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.advice-tags .tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
}

.advice-tags .tag.type {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
}

.advice-tags .tag.priority {
  color: #fff;
}

.advice-title {
  font-size: 22px;
  font-weight: 700;
  margin: 0 0 8px 0;
}

.advice-description {
  font-size: 15px;
  opacity: 0.95;
  margin: 0;
  line-height: 1.6;
}

.details-card {
  background: var(--surface);
  padding: 24px;
  border-radius: var(--radius-lg);
  margin-bottom: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 16px 0;
}

.card-content {
  font-size: 15px;
  color: var(--text-primary);
  line-height: 1.8;
  margin: 0;
}

.reference {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #f8fafc;
  border-radius: var(--radius-md);
  font-size: 14px;
  color: var(--text-primary);
}

.reference svg {
  color: var(--primary);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-item .label {
  font-size: 12px;
  color: var(--text-secondary);
}

.info-item .value {
  font-size: 14px;
  color: var(--text-primary);
}

.action-buttons {
  display: flex;
  gap: 16px;
  justify-content: center;
  padding: 24px 0;
}

@media (max-width: 768px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
