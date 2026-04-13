<script setup>
import { ref } from 'vue'
import { Info } from 'lucide-vue-next'

const thresholds = ref([
  {
    category: '海水理化参数',
    items: [
      { name: '海水温度', symbol: 'T', unit: '℃', min: 0, max: 26, warning: '变化>3℃/天', note: '大连近海水温年变化范围' },
      { name: '盐度', symbol: 'S', unit: '‰', min: 28, max: 33, warning: '<25 或>35', note: '大连近海年均约 30‰' },
      { name: '溶解氧', symbol: 'DO', unit: 'mg/L', min: 6.0, max: 12, warning: '<5.0 预警/<4.0 告警', note: '冷水中 DO 溶解度高，标准更严' },
      { name: 'pH', symbol: 'pH', unit: '', min: 7.8, max: 8.4, warning: '<7.5 或>8.6', note: '海水正常碱性范围' },
      { name: '氧化还原电位', symbol: 'ORP', unit: 'mV', min: 200, max: 450, warning: '<150', note: '反映底层网箱有机污染状况' },
      { name: '浊度', symbol: 'NTU', unit: 'NTU', min: 0, max: 5, warning: '>15', note: '海水能见度与网箱清洁度相关' },
      { name: '叶绿素 a', symbol: 'Chl-a', unit: 'μg/L', min: 1, max: 10, warning: '>20', note: '赤潮风险早期指标' }
    ]
  },
  {
    category: '海洋化学参数',
    items: [
      { name: '无机氮', symbol: 'DIN', unit: 'mg/L', min: 0, max: 0.3, warning: '>0.3', note: '近岸富营养化关键指标' },
      { name: '活性磷酸盐', symbol: 'PO₄', unit: 'mg/L', min: 0, max: 0.030, warning: '>0.030', note: '赤潮风险监控' },
      { name: '氨氮', symbol: 'NH₄⁺-N', unit: 'mg/L', min: 0, max: 0.3, warning: '>0.3', note: '网箱密集区易积累' },
      { name: '亚硝酸盐', symbol: 'NO₂⁻', unit: 'mg/L', min: 0, max: 0.05, warning: '>0.05', note: '' },
      { name: '化学需氧量', symbol: 'COD', unit: 'mg/L', min: 0, max: 2.0, warning: '>2.0', note: '海水标准，远低于淡水' },
      { name: '石油类', symbol: 'Oil', unit: 'mg/L', min: 0, max: 0.05, warning: '>0.05', note: '港湾区域需关注' }
    ]
  },
  {
    category: '物理参数',
    items: [
      { name: '流速', symbol: 'V', unit: 'm/s', min: 0, max: 1.5, warning: '>1.5 停止作业', note: '影响网箱受力与废弃物扩散' },
      { name: '波高', symbol: 'H', unit: 'm', min: 0, max: 1.5, warning: '>1.5 停止作业', note: '超过 1.5m 建议停止作业' },
      { name: '透明度', symbol: 'SD', unit: 'm', min: 1, max: 10, warning: '<1', note: '每周人工测定，Secchi 盘法' }
    ]
  }
])
</script>

<template>
  <div class="alarm-threshold-view">
    <el-alert
      title="阈值配置说明"
      type="info"
      :closable="false"
      show-icon
      style="margin-bottom: 24px"
    >
      <template #title>
        <div style="display: flex; align-items: center; gap: 8px">
          <Info :size="20" />
          <span>阈值配置说明</span>
        </div>
      </template>
      <p>以上数据来源于黄渤海历史气象与海洋调查数据，系统中应以传感器实时数据为准。</p>
      <p>预警阈值用于触发系统告警，提示养殖人员注意潜在风险。</p>
    </el-alert>

    <div v-for="category in thresholds" :key="category.category" class="threshold-section">
      <h3 class="section-title">{{ category.category }}</h3>
      <el-table :data="category.items" style="width: 100%" border>
        <el-table-column prop="name" label="指标" width="150" />
        <el-table-column prop="symbol" label="符号" width="80" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column label="正常范围" width="200">
          <template #default="{ row }">
            {{ row.min }} ~ {{ row.max }} {{ row.unit }}
          </template>
        </el-table-column>
        <el-table-column prop="warning" label="预警阈值" width="180" />
        <el-table-column prop="note" label="说明" show-overflow-tooltip />
      </el-table>
    </div>

    <!-- Seasonal Alerts -->
    <div class="threshold-section">
      <h3 class="section-title">大连季节性特殊指标</h3>
      <el-table :data="seasonalIndicators" style="width: 100%" border>
        <el-table-column prop="period" label="时期" width="150" />
        <el-table-column prop="indicator" label="指标" width="200" />
        <el-table-column prop="content" label="提示内容" show-overflow-tooltip />
      </el-table>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      seasonalIndicators: [
        { period: '12 月 ~ 次年 3 月', indicator: '结冰期预警', content: '近岸流冰可能损坏网箱，需加固锚系' },
        { period: '3 月 ~ 5 月', indicator: '春季升温', content: '鱼类恢复摄食，警惕柱状黄杆菌病（烂嘴烂鳍）' },
        { period: '6 月 ~ 9 月', indicator: '夏季高温', content: '许氏平鲉、六线鱼进入热应激临界期' },
        { period: '10 月 ~ 11 月', indicator: '秋季降温', content: '寄生虫（本尼登虫、单殖吸虫）感染高峰期' }
      ]
    }
  }
}
</script>

<style scoped>
.alarm-threshold-view {
  padding: 0;
}

.threshold-section {
  background: var(--surface);
  padding: 24px;
  border-radius: var(--radius-lg);
  margin-bottom: 24px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
}

:deep(.el-alert__content) {
  font-size: 13px;
}

:deep(.el-alert__content p) {
  margin: 8px 0 0 28px;
  font-size: 13px;
}
</style>
