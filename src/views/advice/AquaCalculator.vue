<script setup>
import { ref, computed } from 'vue'
import { Calculator, Droplet, Fish, Thermometer, Waves, Beaker, Anchor, Target } from 'lucide-vue-next'

// 氨氮毒性计算器
const ammoniaForm = ref({
  temperature: 15,
  pH: 8.0,
  salinity: 30,
  totalAmmonia: 0.5
})

const ammoniaResult = ref(null)

// 网箱承载密度计算器
const densityForm = ref({
  cageVolume: 1000,
  DO: 7.0,
  species: 'xushi',
  avgWeight: 400
})

// 投喂率计算器
const feedingForm = ref({
  species: 'xushi',
  avgWeight: 400,
  waterTemp: 15,
  totalWeight: 100
})
const feedingResult = ref(null)

const activeCalculator = ref('ammonia')

function calculateAmmonia() {
  const { temperature, pH, salinity, totalAmmonia } = ammoniaForm.value

  const pKa = 0.09018 + 2729.92 / (273.15 + temperature)
  const nh3Fraction = 1 / (1 + Math.pow(10, pKa - pH))
  const nh3Concentration = totalAmmonia * nh3Fraction

  let toxicityLevel = 'low'
  let toxicityText = '安全'
  if (nh3Concentration > 0.1) {
    toxicityLevel = 'high'
    toxicityText = '高风险'
  } else if (nh3Concentration > 0.05) {
    toxicityLevel = 'medium'
    toxicityText = '中等'
  }

  ammoniaResult.value = {
    nh3Fraction: (nh3Fraction * 100).toFixed(2),
    nh3Concentration: nh3Concentration.toFixed(4),
    toxicityLevel,
    toxicityText
  }
}

function calculateDensity() {
  const { cageVolume, DO, species, avgWeight } = densityForm.value

  const oxygenRates = {
    xushi: 150,
    yafa: 120,
    liuxian: 130,
    xingban: 125,
    hedun: 140,
    hualu: 160
  }

  const rate = oxygenRates[species] || 150
  const safeDO = DO - 4

  const maxBiomass = (safeDO * cageVolume) / (rate / 1000)
  const maxDensity = maxBiomass / cageVolume

  return {
    maxBiomass: maxBiomass.toFixed(1),
    maxDensity: maxDensity.toFixed(2)
  }
}

function calculateFeeding() {
  const { species, avgWeight, waterTemp, totalWeight } = feedingForm.value

  const baseRates = {
    xushi: 2.5,
    yafa: 2.0,
    liuxian: 2.2,
    xingban: 2.0,
    hedun: 2.8,
    hualu: 3.0
  }

  let rate = baseRates[species] || 2.5

  const optimalTemps = {
    xushi: [12, 20],
    yafa: [14, 23],
    liuxian: [10, 20],
    xingban: [10, 20],
    hedun: [15, 25],
    hualu: [15, 25]
  }

  const [optMin, optMax] = optimalTemps[species] || [12, 20]

  if (waterTemp < optMin) {
    rate *= 0.5 + (waterTemp / optMin) * 0.5
  } else if (waterTemp > optMax) {
    rate *= 0.5 + ((30 - waterTemp) / (30 - optMax)) * 0.5
  }

  if (avgWeight > 500) rate *= 0.8
  else if (avgWeight < 100) rate *= 1.2

  const dailyFeed = totalWeight * (rate / 100)

  feedingResult.value = {
    feedingRate: rate.toFixed(2),
    dailyFeed: dailyFeed.toFixed(2)
  }
}

const densityResult = calculateDensity()

const calculators = [
  { id: 'ammonia', name: '氨氮毒性', icon: Droplet, color: '#0ea5e9' },
  { id: 'density', name: '承载密度', icon: Anchor, color: '#8b5cf6' },
  { id: 'feeding', name: '投喂率', icon: Target, color: '#10b981' },
  { id: 'calendar', name: '水温年历', icon: Waves, color: '#f59e0b' }
]

const speciesOptions = [
  { value: 'xushi', label: '许氏平鲉' },
  { value: 'yafa', label: '牙鲆' },
  { value: 'liuxian', label: '六线鱼' },
  { value: 'xingban', label: '星斑川鲽' },
  { value: 'hedun', label: '红鳍东方鲀' },
  { value: 'hualu', label: '花鲈' }
]

function getMonthTemp(month) {
  const temps = {
    1: [1, 3], 2: [0, 3], 3: [3, 7], 4: [8, 12], 5: [12, 16], 6: [16, 20],
    7: [22, 25], 8: [23, 26], 9: [20, 24], 10: [14, 18], 11: [8, 12], 12: [3, 6]
  }
  return temps[month] || [10, 15]
}

function getMonthName(month) {
  const names = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']
  return names[month - 1]
}
</script>

<template>
  <div class="aqua-calculator">
    <!-- Hero Header -->
    <div class="calculator-hero">
      <div class="hero-content">
        <div class="hero-icon-wrapper">
          <Calculator :size="48" class="hero-icon" />
        </div>
        <h1 class="hero-title">海水养殖参数计算工具</h1>
        <p class="hero-subtitle">Intelligent Aquaculture Calculator</p>
      </div>
    </div>

    <!-- Calculator Tabs -->
    <div class="calculator-tabs">
      <button
        v-for="calc in calculators"
        :key="calc.id"
        :class="['tab-btn', { active: activeCalculator === calc.id }]"
        @click="activeCalculator = calc.id"
      >
        <component :is="calc.icon" :size="18" />
        <span>{{ calc.name }}</span>
      </button>
    </div>

    <!-- Main Calculator Panel -->
    <div class="calculator-panel">
      <!-- 氨氮毒性计算器 -->
      <div v-if="activeCalculator === 'ammonia'" class="calculator-content ammonia-mode">
        <div class="content-left">
          <div class="form-card">
            <div class="form-header">
              <Droplet :size="20" class="form-icon" />
              <h3>输入参数</h3>
            </div>
            <div class="form-grid">
              <div class="form-item">
                <label>水温 (℃)</label>
                <div class="input-with-unit">
                  <input type="number" v-model="ammoniaForm.temperature" min="0" max="30" />
                </div>
              </div>
              <div class="form-item">
                <label>pH 值</label>
                <div class="input-with-unit">
                  <input type="number" v-model="ammoniaForm.pH" min="7" max="9" step="0.1" />
                </div>
              </div>
              <div class="form-item">
                <label>盐度 (‰)</label>
                <div class="input-with-unit">
                  <input type="number" v-model="ammoniaForm.salinity" min="0" max="40" />
                </div>
              </div>
              <div class="form-item">
                <label>总氨氮 (mg/L)</label>
                <div class="input-with-unit">
                  <input type="number" v-model="ammoniaForm.totalAmmonia" min="0" max="5" step="0.1" />
                </div>
              </div>
            </div>
            <button class="calculate-btn" @click="calculateAmmonia">
              <Beaker :size="18" />
              <span>开始计算</span>
            </button>
          </div>
        </div>

        <div class="content-right">
          <div class="result-card" v-if="ammoniaResult">
            <div class="result-header">
              <span>计算结果</span>
              <el-tag :type="ammoniaResult.toxicityLevel === 'high' ? 'danger' : ammoniaResult.toxicityLevel === 'medium' ? 'warning' : 'success'" size="large">
                {{ ammoniaResult.toxicityText }}
              </el-tag>
            </div>
            <div class="result-grid">
              <div class="result-item">
                <div class="result-icon">
                  <Droplet :size="24" />
                </div>
                <div class="result-info">
                  <span class="result-label">非离子氨比例</span>
                  <span class="result-value">{{ ammoniaResult.nh3Fraction }}%</span>
                </div>
              </div>
              <div class="result-item highlight">
                <div class="result-icon">
                  <Beaker :size="24" />
                </div>
                <div class="result-info">
                  <span class="result-label">NH₃ 浓度</span>
                  <span class="result-value">{{ ammoniaResult.nh3Concentration }} <small>mg/L</small></span>
                </div>
              </div>
            </div>
            <div class="result-tips">
              <p><strong>安全提示：</strong>非离子氨 (NH₃) 对鱼类有较强毒性，建议浓度控制在 0.02 mg/L 以下。</p>
            </div>
          </div>
          <div class="empty-result" v-else>
            <Beaker :size="48" />
            <p>点击计算按钮查看结果</p>
          </div>
        </div>
      </div>

      <!-- 网箱承载密度估算 -->
      <div v-if="activeCalculator === 'density'" class="calculator-content density-mode">
        <div class="content-left">
          <div class="form-card">
            <div class="form-header">
              <Anchor :size="20" class="form-icon" />
              <h3>输入参数</h3>
            </div>
            <div class="form-grid">
              <div class="form-item">
                <label>网箱体积 (m³)</label>
                <div class="input-with-unit">
                  <input type="number" v-model="densityForm.cageVolume" min="100" step="100" />
                </div>
              </div>
              <div class="form-item">
                <label>溶解氧 (mg/L)</label>
                <div class="input-with-unit">
                  <input type="number" v-model="densityForm.DO" min="0" max="15" step="0.5" />
                </div>
              </div>
              <div class="form-item full-width">
                <label>养殖品种</label>
                <select v-model="densityForm.species">
                  <option v-for="opt in speciesOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
              <div class="form-item">
                <label>平均体重 (g)</label>
                <div class="input-with-unit">
                  <input type="number" v-model="densityForm.avgWeight" min="10" step="10" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="content-right">
          <div class="result-card">
            <div class="result-header">
              <span>估算结果</span>
            </div>
            <div class="result-grid">
              <div class="result-item highlight">
                <div class="result-icon">
                  <Fish :size="24" />
                </div>
                <div class="result-info">
                  <span class="result-label">最大安全生物量</span>
                  <span class="result-value">{{ densityResult.maxBiomass }} <small>kg</small></span>
                </div>
              </div>
              <div class="result-item">
                <div class="result-icon">
                  <Target :size="24" />
                </div>
                <div class="result-info">
                  <span class="result-label">推荐养殖密度</span>
                  <span class="result-value">{{ densityResult.maxDensity }} <small>kg/m³</small></span>
                </div>
              </div>
            </div>
            <div class="result-tips">
              <p><strong>密度建议：</strong>实际放养密度应略低于理论最大值，预留安全余量应对突发情况。</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 投喂率推算器 -->
      <div v-if="activeCalculator === 'feeding'" class="calculator-content feeding-mode">
        <div class="content-left">
          <div class="form-card">
            <div class="form-header">
              <Target :size="20" class="form-icon" />
              <h3>输入参数</h3>
            </div>
            <div class="form-grid">
              <div class="form-item full-width">
                <label>养殖品种</label>
                <select v-model="feedingForm.species">
                  <option v-for="opt in speciesOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
              <div class="form-item">
                <label>平均体重 (g)</label>
                <div class="input-with-unit">
                  <input type="number" v-model="feedingForm.avgWeight" min="10" step="10" />
                </div>
              </div>
              <div class="form-item">
                <label>水温 (℃)</label>
                <div class="input-with-unit">
                  <input type="number" v-model="feedingForm.waterTemp" min="0" max="30" />
                </div>
              </div>
              <div class="form-item full-width">
                <label>总生物量 (kg)</label>
                <div class="input-with-unit">
                  <input type="number" v-model="feedingForm.totalWeight" min="10" step="10" />
                </div>
              </div>
            </div>
            <button class="calculate-btn" @click="calculateFeeding">
              <Beaker :size="18" />
              <span>开始计算</span>
            </button>
          </div>
        </div>

        <div class="content-right">
          <div class="result-card" v-if="feedingResult">
            <div class="result-header">
              <span>计算结果</span>
            </div>
            <div class="result-grid">
              <div class="result-item">
                <div class="result-icon">
                  <Target :size="24" />
                </div>
                <div class="result-info">
                  <span class="result-label">推荐投喂率</span>
                  <span class="result-value">{{ feedingResult.feedingRate }}%</span>
                </div>
              </div>
              <div class="result-item highlight">
                <div class="result-icon">
                  <Fish :size="24" />
                </div>
                <div class="result-info">
                  <span class="result-label">日投喂量</span>
                  <span class="result-value">{{ feedingResult.dailyFeed }} <small>kg</small></span>
                </div>
              </div>
            </div>
            <div class="result-tips">
              <p><strong>投喂建议：</strong>实际投喂需根据鱼群摄食活性、天气状况和水温变化灵活调整。</p>
            </div>
          </div>
          <div class="empty-result" v-else>
            <Beaker :size="48" />
            <p>点击计算按钮查看结果</p>
          </div>
        </div>
      </div>

      <!-- 大连水温年历 -->
      <div v-if="activeCalculator === 'calendar'" class="calculator-content calendar-mode">
        <div class="calendar-wrapper">
          <div class="calendar-header">
            <Waves :size="24" />
            <h3>大连近岸海域水温年历</h3>
          </div>
          <div class="calendar-grid">
            <div
              v-for="i in 12"
              :key="i"
              class="calendar-month"
              :style="{ '--temp-start': getMonthTemp(i)[0], '--temp-end': getMonthTemp(i)[1] }"
            >
              <div class="month-header">
                <span class="month-name">{{ getMonthName(i) }}</span>
                <span class="month-temp">{{ getMonthTemp(i)[0] }}℃ ~ {{ getMonthTemp(i)[1] }}℃</span>
              </div>
              <div class="temp-bar-wrapper">
                <div class="temp-bar">
                  <div class="temp-indicator" :style="getTempIndicatorStyle(i)"></div>
                </div>
              </div>
              <div class="month-footer">
                <span v-if="getMonthTemp(i)[1] >= 20" class="temp-tag warm">适养期</span>
                <span v-else-if="getMonthTemp(i)[0] <= 5" class="temp-tag cold">低温期</span>
                <span v-else class="temp-tag normal">生长期</span>
              </div>
            </div>
          </div>
          <div class="calendar-legend">
            <div class="legend-item">
              <span class="legend-dot warm"></span>
              <span>适养期 (水温≥20℃)</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot normal"></span>
              <span>生长期 (10-20℃)</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot cold"></span>
              <span>低温期 (水温≤5℃)</span>
            </div>
          </div>
          <div class="calendar-note">
            <Beaker :size="16" />
            <p>注：数据来源于黄渤海历史气象与海洋调查数据，实际水温以监测机器人实时数据为准。</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  methods: {
    getMonthTemp(month) {
      const temps = {
        1: [1, 3], 2: [0, 3], 3: [3, 7], 4: [8, 12], 5: [12, 16], 6: [16, 20],
        7: [22, 25], 8: [23, 26], 9: [20, 24], 10: [14, 18], 11: [8, 12], 12: [3, 6]
      }
      return temps[month] || [10, 15]
    },
    getMonthName(month) {
      const names = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']
      return names[month - 1]
    },
    getTempIndicatorStyle(month) {
      const [min, max] = this.getMonthTemp(month)
      const avgTemp = (min + max) / 2
      const normalizedPos = ((avgTemp - 0) / 30) * 100
      return { left: `${normalizedPos}%` }
    }
  }
}
</script>

<style scoped>
.aqua-calculator {
  padding: 0;
  min-height: 100vh;
  background: #f8fafc;
}

/* Hero Header */
.calculator-hero {
  background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 50%, #14b8a6 100%);
  padding: 40px 32px;
  border-radius: var(--radius-xl);
  margin-bottom: 24px;
  overflow: hidden;
  position: relative;
}

.calculator-hero::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -10%;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
  border-radius: 50%;
}

.hero-content {
  position: relative;
  z-index: 1;
  text-align: center;
}

.hero-icon-wrapper {
  width: 80px;
  height: 80px;
  margin: 0 auto 16px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
}

.hero-icon {
  color: #fff;
}

.hero-title {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
  margin: 0 0 8px 0;
}

.hero-subtitle {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  margin: 0;
}

/* Calculator Tabs */
.calculator-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-btn:hover {
  background: #f1f5f9;
  color: var(--text-primary);
}

.tab-btn.active {
  background: linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%);
  color: #fff;
  border-color: transparent;
  box-shadow: 0 4px 12px rgba(14, 165, 233, 0.3);
}

/* Calculator Panel */
.calculator-panel {
  background: var(--surface);
  border-radius: var(--radius-xl);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

/* Calculator Content Layout */
.calculator-content {
  display: grid;
  grid-template-columns: 450px 1fr;
  min-height: 500px;
}

.content-left,
.content-right {
  padding: 24px;
}

.content-left {
  border-right: 1px solid var(--border);
  background: #fafafa;
}

.content-right {
  background: linear-gradient(180deg, #fff 0%, #f8fafc 100%);
}

/* Form Card */
.form-card {
  background: #fff;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-xs);
  overflow: hidden;
}

.form-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 20px;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border-bottom: 1px solid var(--border);
}

.form-header h3 {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.form-icon {
  color: #0ea5e9;
}

.form-grid {
  padding: 20px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-item.full-width {
  grid-column: 1 / -1;
}

.form-item label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
}

.input-with-unit input,
.input-with-unit select,
.form-item select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  font-size: 14px;
  background: #fff;
  color: var(--text-primary);
  transition: all 0.2s;
}

.input-with-unit input:focus,
.form-item select:focus {
  outline: none;
  border-color: #0ea5e9;
  box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.1);
}

/* Calculate Button */
.calculate-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 14px 24px;
  margin-top: 8px;
  background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%);
  border: none;
  border-radius: var(--radius-md);
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.calculate-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(14, 165, 233, 0.3);
}

.calculate-btn:active {
  transform: translateY(0);
}

/* Result Card */
.result-card {
  background: #fff;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border-bottom: 1px solid var(--border);
}

.result-header span:first-child {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.result-grid {
  padding: 20px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.result-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  background: #f8fafc;
  border-radius: var(--radius-md);
  border: 1px solid #e2e8f0;
}

.result-item.highlight {
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border-color: #86efac;
}

.result-icon {
  width: 48px;
  height: 48px;
  background: #fff;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0ea5e9;
  flex-shrink: 0;
}

.result-item.highlight .result-icon {
  color: #10b981;
}

.result-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.result-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.result-value {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}

.result-value small {
  font-size: 12px;
  font-weight: 400;
  color: var(--text-secondary);
}

.result-tips {
  margin: 0 20px 20px;
  padding: 14px 16px;
  background: #fffbeb;
  border-radius: var(--radius-md);
  border: 1px solid #fef3c7;
}

.result-tips p {
  font-size: 13px;
  color: #92400e;
  margin: 0;
  line-height: 1.6;
}

.result-tips strong {
  color: #78350f;
}

/* Empty Result */
.empty-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: calc(100% - 48px);
  min-height: 300px;
  color: var(--text-disabled);
  gap: 16px;
}

.empty-result svg {
  opacity: 0.5;
}

.empty-result p {
  font-size: 14px;
  margin: 0;
}

/* Calendar Mode */
.calendar-mode {
  display: block;
}

.calendar-wrapper {
  padding: 24px;
}

.calendar-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #e2e8f0;
}

.calendar-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.calendar-header svg {
  color: #f59e0b;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.calendar-month {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 16px;
  transition: all 0.2s;
}

.calendar-month:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.month-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.month-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.month-temp {
  font-size: 12px;
  color: var(--text-secondary);
}

.temp-bar-wrapper {
  margin-bottom: 12px;
}

.temp-bar {
  height: 12px;
  background: linear-gradient(90deg, #3b82f6 0%, #22d3ee 50%, #f59e0b 100%);
  border-radius: 6px;
  position: relative;
}

.temp-indicator {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 14px;
  height: 14px;
  background: #fff;
  border: 3px solid #0ea5e9;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.month-footer {
  display: flex;
  justify-content: center;
}

.temp-tag {
  font-size: 11px;
  padding: 3px 10px;
  border-radius: 12px;
  font-weight: 500;
}

.temp-tag.warm {
  background: #fef3c7;
  color: #d97706;
}

.temp-tag.normal {
  background: #d1fae5;
  color: #059669;
}

.temp-tag.cold {
  background: #dbeafe;
  color: #2563eb;
}

.calendar-legend {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-bottom: 20px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.legend-dot.warm { background: #f59e0b; }
.legend-dot.normal { background: #10b981; }
.legend-dot.cold { background: #3b82f6; }

.calendar-note {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  background: #f8fafc;
  border-radius: var(--radius-md);
  border: 1px solid #e2e8f0;
}

.calendar-note svg {
  color: #64748b;
  flex-shrink: 0;
}

.calendar-note p {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.5;
}

/* Responsive */
@media (max-width: 1200px) {
  .calculator-content {
    grid-template-columns: 1fr;
  }

  .content-left {
    border-right: none;
    border-bottom: 1px solid var(--border);
  }
}

@media (max-width: 768px) {
  .calculator-hero {
    padding: 24px 16px;
  }

  .hero-title {
    font-size: 20px;
  }

  .calculator-tabs {
    justify-content: center;
  }

  .calendar-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .calendar-legend {
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
}
</style>
