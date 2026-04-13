<script setup>
import { ref } from 'vue'
import { Search } from 'lucide-vue-next'
import * as echarts from 'echarts'
import { getHistoryData, getOceanStations } from '@/services/mockData'

const stations = ref(getOceanStations())
const selectedStations = ref([])
const startDate = ref('')
const endDate = ref('')
const chartData = ref([])
let chartInstance = null

function initChart() {
  const chartDom = document.getElementById('comparison-chart')
  if (!chartDom) return

  chartInstance = echarts.init(chartDom)

  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: selectedStations.value },
    xAxis: {
      type: 'category',
      data: ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00']
    },
    yAxis: { type: 'value' },
    series: selectedStations.value.map((name, index) => ({
      name,
      type: 'line',
      smooth: true,
      data: getHistoryData(stations.value[index]?.id || 'station-001', 24).map(d => d.temperature.toFixed(1))
    }))
  }

  chartInstance.setOption(option)
}

function queryHistory() {
  initChart()
}
</script>

<template>
  <div class="history-query">
    <div class="query-form">
      <div class="form-row">
        <el-form label-width="100px">
          <el-form-item label="监测站点">
            <el-select v-model="selectedStations" multiple placeholder="选择监测站点" style="width: 400px">
              <el-option
                v-for="station in stations"
                :key="station.id"
                :label="station.name"
                :value="station.name"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="dateRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              style="width: 500px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="queryHistory" :icon="Search">查询</el-button>
            <el-button>导出 CSV</el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>

    <div class="chart-section">
      <h3 class="section-title">多点对比趋势图</h3>
      <div id="comparison-chart" class="chart-container"></div>
    </div>

    <div class="data-table">
      <h3 class="section-title">历史数据记录</h3>
      <el-table :data="[]" style="width: 100%" border>
        <el-table-column prop="time" label="时间" width="180" />
        <el-table-column prop="station" label="监测站" width="150" />
        <el-table-column prop="temperature" label="水温 (℃)" width="100" />
        <el-table-column prop="salinity" label="盐度 (‰)" width="100" />
        <el-table-column prop="DO" label="溶解氧 (mg/L)" width="120" />
        <el-table-column prop="pH" label="pH" width="80" />
        <el-table-column prop="chlorophyll" label="叶绿素 a (μg/L)" width="140" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'normal' ? 'success' : 'warning'" size="small">
              {{ row.status === 'normal' ? '正常' : '超标' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<style scoped>
.history-query {
  padding: 0;
}

.query-form {
  background: var(--surface);
  padding: 24px;
  border-radius: var(--radius-lg);
  margin-bottom: 24px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.form-row {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chart-section {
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

.chart-container {
  height: 400px;
  width: 100%;
}

.data-table {
  background: var(--surface);
  padding: 24px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}
</style>
