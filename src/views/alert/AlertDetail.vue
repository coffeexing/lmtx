<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import {
  AlertTriangle,
  AlertCircle,
  Info,
  TrendingUp,
  ArrowLeft,
  CheckCircle,
  Clock,
  XCircle
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const dataStore = useDataStore()

const alert = ref(null)
const alertId = computed(() => route.params.alertId)

function findAlert() {
  alert.value = dataStore.alerts.find(a => a.id === alertId.value)
}

function getAlertIcon(level) {
  if (level === 'L1') return AlertTriangle
  if (level === 'L2') return AlertCircle
  if (level === 'L3') return Info
  return TrendingUp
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

function handleProcess() {
  // TODO: Implement process logic
}

function handleIgnore() {
  // TODO: Implement ignore logic
}

onMounted(() => {
  findAlert()
})
</script>

<template>
  <div class="alert-detail" v-if="alert">
    <!-- Back Button -->
    <div class="back-bar">
      <el-button @click="router.back()" icon="ArrowLeft">返回预警列表</el-button>
    </div>

    <!-- Alert Header -->
    <div :class="['alert-header', `alert-${alert.level.toLowerCase()}`]">
      <div class="alert-icon-wrapper">
        <component :is="getAlertIcon(alert.level)" :size="40" />
      </div>
      <div class="alert-info">
        <div class="alert-level-badge">
          <span class="badge">{{ getAlertLevelText(alert.level) }}</span>
          <el-tag :type="alert.status === 'active' ? 'warning' : 'info'" size="small">
            {{ alert.status === 'active' ? '处理中' : '已结案' }}
          </el-tag>
        </div>
        <h2 class="alert-title">{{ alert.title }}</h2>
        <div class="alert-meta">
          <span>{{ alert.type }}</span>
          <span v-if="alert.cageName">· {{ alert.cageName }}</span>
          <span>· {{ new Date(alert.triggeredAt).toLocaleString('zh-CN') }}</span>
        </div>
      </div>
    </div>

    <!-- Alert Content -->
    <div class="alert-content-card">
      <h3 class="section-title">预警详情</h3>
      <p class="alert-description">{{ alert.description }}</p>
    </div>

    <!-- Suggested Action -->
    <div class="alert-content-card">
      <h3 class="section-title">建议处置措施</h3>
      <div class="suggested-action">
        <CheckCircle :size="20" class="action-icon" />
        <p>{{ alert.suggestedAction }}</p>
      </div>
    </div>

    <!-- Related Info -->
    <div class="alert-content-card">
      <h3 class="section-title">相关信息</h3>
      <div class="info-grid">
        <div class="info-item">
          <span class="label">预警编号</span>
          <span class="value">{{ alert.id }}</span>
        </div>
        <div class="info-item">
          <span class="label">触发时间</span>
          <span class="value">{{ new Date(alert.triggeredAt).toLocaleString('zh-CN') }}</span>
        </div>
        <div class="info-item">
          <span class="label">当前状态</span>
          <span class="value">
            <el-tag :type="alert.status === 'active' ? 'warning' : 'info'" size="small">
              {{ alert.status === 'active' ? '处理中' : '已结案' }}
            </el-tag>
          </span>
        </div>
        <div class="info-item" v-if="alert.stationId">
          <span class="label">关联监测站</span>
          <span class="value">{{ alert.stationId }}</span>
        </div>
      </div>
    </div>

    <!-- Actions -->
    <div class="action-buttons" v-if="alert.status === 'active'">
      <el-button type="primary" size="large" @click="handleProcess">
        <CheckCircle :size="20" />
        标记为已处理
      </el-button>
      <el-button type="info" size="large" @click="handleIgnore">
        <XCircle :size="20" />
        忽略此预警
      </el-button>
    </div>
  </div>

  <el-empty v-else description="未找到预警信息" />
</template>

<style scoped>
.alert-detail {
  padding: 0;
}

.back-bar {
  margin-bottom: 24px;
}

.alert-header {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 24px;
  border-radius: var(--radius-lg);
  margin-bottom: 24px;
  border-left: 4px solid;
}

.alert-header.alert-l1 {
  background: rgba(239, 68, 68, 0.05);
  border-left-color: #dc2626;
}

.alert-header.alert-l2 {
  background: rgba(249, 115, 22, 0.05);
  border-left-color: #ea580c;
}

.alert-header.alert-l3 {
  background: rgba(245, 158, 11, 0.05);
  border-left-color: #d97706;
}

.alert-header.alert-l4 {
  background: rgba(59, 130, 246, 0.05);
  border-left-color: #2563eb;
}

.alert-icon-wrapper {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.alert-header.alert-l1 .alert-icon-wrapper {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.alert-header.alert-l2 .alert-icon-wrapper {
  background: rgba(249, 115, 22, 0.1);
  color: #ea580c;
}

.alert-header.alert-l3 .alert-icon-wrapper {
  background: rgba(245, 158, 11, 0.1);
  color: #d97706;
}

.alert-header.alert-l4 .alert-icon-wrapper {
  background: rgba(59, 130, 246, 0.1);
  color: #2563eb;
}

.alert-info {
  flex: 1;
}

.alert-level-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.alert-level-badge .badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
}

.alert-header.alert-l1 .badge {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.alert-header.alert-l2 .badge {
  background: rgba(249, 115, 22, 0.1);
  color: #ea580c;
}

.alert-header.alert-l3 .badge {
  background: rgba(245, 158, 11, 0.1);
  color: #d97706;
}

.alert-header.alert-l4 .badge {
  background: rgba(59, 130, 246, 0.1);
  color: #2563eb;
}

.alert-title {
  font-size: 22px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 8px 0;
}

.alert-meta {
  font-size: 13px;
  color: var(--text-secondary);
}

.alert-meta span {
  margin-right: 4px;
}

.alert-content-card {
  background: var(--surface);
  padding: 24px;
  border-radius: var(--radius-lg);
  margin-bottom: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 16px 0;
}

.alert-description {
  font-size: 15px;
  color: var(--text-primary);
  line-height: 1.6;
  margin: 0;
}

.suggested-action {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background: rgba(16, 185, 129, 0.05);
  border-radius: var(--radius-md);
  border-left: 3px solid #10b981;
}

.action-icon {
  color: #10b981;
  flex-shrink: 0;
  margin-top: 2px;
}

.suggested-action p {
  font-size: 14px;
  color: var(--text-primary);
  margin: 0;
  line-height: 1.6;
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

  .action-buttons {
    flex-direction: column;
  }
}
</style>
