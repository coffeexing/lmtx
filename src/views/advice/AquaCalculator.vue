<script setup>
import { ref } from 'vue'
import { Calculator, Droplet, Fish, Thermometer, Waves } from 'lucide-vue-next'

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

function calculateAmmonia() {
  // Simplified seawater ammonia toxicity calculation
  const { temperature, pH, salinity, totalAmmonia } = ammoniaForm.value

  // Calculate fraction of NH3 (more toxic form)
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

  // Species-specific oxygen consumption rate (mg/kg/hr)
  const oxygenRates = {
    xushi: 150,
    yafa: 120,
    liuxian: 130,
    xingban: 125,
    hedun: 140,
    hualu: 160
  }

  const rate = oxygenRates[species] || 150
  const safeDO = DO - 4 // Minimum safe DO level

  // Maximum biomass (kg)
  const maxBiomass = (safeDO * cageVolume) / (rate / 1000)
  const maxDensity = maxBiomass / cageVolume

  return {
    maxBiomass: maxBiomass.toFixed(1),
    maxDensity: maxDensity.toFixed(2)
  }
}

function calculateFeeding() {
  const { species, avgWeight, waterTemp, totalWeight } = feedingForm.value

  // Base feeding rates by species (% of body weight)
  const baseRates = {
    xushi: 2.5,
    yafa: 2.0,
    liuxian: 2.2,
    xingban: 2.0,
    hedun: 2.8,
    hualu: 3.0
  }

  let rate = baseRates[species] || 2.5

  // Temperature adjustment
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

  // Weight adjustment
  if (avgWeight > 500) rate *= 0.8
  else if (avgWeight < 100) rate *= 1.2

  const dailyFeed = totalWeight * (rate / 100)

  feedingResult.value = {
    feedingRate: rate.toFixed(2),
    dailyFeed: dailyFeed.toFixed(2)
  }
}

const densityResult = calculateDensity()
</script>

<template>
  <div class="aqua-calculator">
    <div class="page-header">
      <Calculator :size="32" class="header-icon" />
      <div>
        <h2 class="page-title">海水养殖参数计算工具</h2>
        <p class="page-subtitle">大连近海网箱养殖专用计算器</p>
      </div>
    </div>

    <div class="calculator-grid">
      <!-- 氨氮毒性计算器 -->
      <div class="calculator-card">
        <div class="card-header">
          <Droplet :size="20" />
          <h3>氨氮毒性计算器（海水版）</h3>
        </div>
        <div class="card-content">
          <el-form label-width="100px" size="default">
            <el-form-item label="水温">
              <el-input-number v-model="ammoniaForm.temperature" :min="0" :max="30" style="width: 100%" />
              <span class="unit">℃</span>
            </el-form-item>
            <el-form-item label="pH">
              <el-input-number v-model="ammoniaForm.pH" :min="7" :max="9" :step="0.1" style="width: 100%" />
            </el-form-item>
            <el-form-item label="盐度">
              <el-input-number v-model="ammoniaForm.salinity" :min="0" :max="40" style="width: 100%" />
              <span class="unit">‰</span>
            </el-form-item>
            <el-form-item label="总氨氮">
              <el-input-number v-model="ammoniaForm.totalAmmonia" :min="0" :max="5" :step="0.1" style="width: 100%" />
              <span class="unit">mg/L</span>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="calculateAmmonia" style="width: 100%">计算</el-button>
            </el-form-item>
          </el-form>

          <div v-if="ammoniaResult" class="result-box">
            <div class="result-row">
              <span class="result-label">非离子氨比例：</span>
              <span class="result-value">{{ ammoniaResult.nh3Fraction }}%</span>
            </div>
            <div class="result-row">
              <span class="result-label">NH₃浓度：</span>
              <span class="result-value">{{ ammoniaResult.nh3Concentration }} mg/L</span>
            </div>
            <div class="result-row">
              <span class="result-label">毒性评级：</span>
              <el-tag :type="ammoniaResult.toxicityLevel === 'high' ? 'danger' : ammoniaResult.toxicityLevel === 'medium' ? 'warning' : 'success'">
                {{ ammoniaResult.toxicityText }}
              </el-tag>
            </div>
          </div>
        </div>
      </div>

      <!-- 网箱承载密度估算 -->
      <div class="calculator-card">
        <div class="card-header">
          <Fish :size="20" />
          <h3>网箱承载密度估算</h3>
        </div>
        <div class="card-content">
          <el-form label-width="100px" size="default">
            <el-form-item label="网箱体积">
              <el-input-number v-model="densityForm.cageVolume" :min="100" :step="100" style="width: 100%" />
              <span class="unit">m³</span>
            </el-form-item>
            <el-form-item label="溶解氧">
              <el-input-number v-model="densityForm.DO" :min="0" :max="15" :step="0.5" style="width: 100%" />
              <span class="unit">mg/L</span>
            </el-form-item>
            <el-form-item label="养殖品种">
              <el-select v-model="densityForm.species" style="width: 100%">
                <el-option label="许氏平鲉" value="xushi" />
                <el-option label="牙鲆" value="yafa" />
                <el-option label="六线鱼" value="liuxian" />
                <el-option label="星斑川鲽" value="xingban" />
                <el-option label="红鳍东方鲀" value="hedun" />
                <el-option label="花鲈" value="hualu" />
              </el-select>
            </el-form-item>
            <el-form-item label="平均体重">
              <el-input-number v-model="densityForm.avgWeight" :min="10" :step="10" style="width: 100%" />
              <span class="unit">g</span>
            </el-form-item>
          </el-form>

          <div class="result-box">
            <div class="result-row">
              <span class="result-label">最大安全生物量：</span>
              <span class="result-value">{{ densityResult.maxBiomass }} kg</span>
            </div>
            <div class="result-row">
              <span class="result-label">最大养殖密度：</span>
              <span class="result-value">{{ densityResult.maxDensity }} kg/m³</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 投喂率推算器 -->
      <div class="calculator-card">
        <div class="card-header">
          <Thermometer :size="20" />
          <h3>投喂率推算器</h3>
        </div>
        <div class="card-content">
          <el-form label-width="100px" size="default">
            <el-form-item label="养殖品种">
              <el-select v-model="feedingForm.species" style="width: 100%">
                <el-option label="许氏平鲉" value="xushi" />
                <el-option label="牙鲆" value="yafa" />
                <el-option label="六线鱼" value="liuxian" />
                <el-option label="星斑川鲽" value="xingban" />
                <el-option label="红鳍东方鲀" value="hedun" />
                <el-option label="花鲈" value="hualu" />
              </el-select>
            </el-form-item>
            <el-form-item label="平均体重">
              <el-input-number v-model="feedingForm.avgWeight" :min="10" :step="10" style="width: 100%" />
              <span class="unit">g</span>
            </el-form-item>
            <el-form-item label="水温">
              <el-input-number v-model="feedingForm.waterTemp" :min="0" :max="30" style="width: 100%" />
              <span class="unit">℃</span>
            </el-form-item>
            <el-form-item label="总生物量">
              <el-input-number v-model="feedingForm.totalWeight" :min="10" :step="10" style="width: 100%" />
              <span class="unit">kg</span>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="calculateFeeding" style="width: 100%">计算</el-button>
            </el-form-item>
          </el-form>

          <div v-if="feedingResult" class="result-box">
            <div class="result-row">
              <span class="result-label">推荐投喂率：</span>
              <span class="result-value">{{ feedingResult.feedingRate }}%</span>
            </div>
            <div class="result-row">
              <span class="result-label">日投喂量：</span>
              <span class="result-value">{{ feedingResult.dailyFeed }} kg</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 大连水温年历 -->
      <div class="calculator-card">
        <div class="card-header">
          <Waves :size="20" />
          <h3>大连水温年历</h3>
        </div>
        <div class="card-content">
          <div class="temperature-calendar">
            <div class="month" v-for="i in 12" :key="i">
              <span class="month-name">{{ i }}月</span>
              <div class="temp-bar">
                <div class="temp-range">
                  <span class="temp-low">{{ getMonthTemp(i)[0] }}℃</span>
                  <span class="temp-high">{{ getMonthTemp(i)[1] }}℃</span>
                </div>
              </div>
            </div>
          </div>
          <p class="calendar-note">
            注：数据来源于黄渤海历史气象与海洋调查数据，实际水温以传感器实时数据为准。
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  methods: {
    getMonthTemp(month) {
      // Dalian offshore monthly average temperature range
      const temps = {
        1: [1, 3], 2: [0, 3], 3: [3, 7], 4: [8, 12], 5: [12, 16], 6: [16, 20],
        7: [22, 25], 8: [23, 26], 9: [20, 24], 10: [14, 18], 11: [8, 12], 12: [3, 6]
      }
      return temps[month] || [10, 15]
    }
  }
}
</script>

<style scoped>
.aqua-calculator {
  padding: 0;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  background: linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%);
  padding: 32px;
  border-radius: var(--radius-lg);
  color: #fff;
}

.header-icon {
  color: #fff;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 4px 0;
}

.page-subtitle {
  font-size: 14px;
  opacity: 0.9;
  margin: 0;
}

.calculator-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(450px, 1fr));
  gap: 20px;
}

.calculator-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: #f8fafc;
  border-bottom: 1px solid var(--border);
}

.card-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.card-content {
  padding: 20px;
}

.card-content .unit {
  margin-left: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}

.result-box {
  margin-top: 16px;
  padding: 16px;
  background: rgba(16, 185, 129, 0.05);
  border-radius: var(--radius-md);
  border-left: 3px solid #10b981;
}

.result-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.result-row:not(:last-child) {
  border-bottom: 1px dashed rgba(16, 185, 129, 0.2);
}

.result-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.result-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.temperature-calendar {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.month {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.month-name {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
}

.temp-bar {
  height: 24px;
  background: linear-gradient(90deg, #3b82f6, #f59e0b, #ef4444);
  border-radius: 4px;
  position: relative;
}

.temp-range {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 6px;
  font-size: 11px;
  color: #fff;
  font-weight: 500;
}

.calendar-note {
  font-size: 12px;
  color: var(--text-secondary);
  margin: 16px 0 0 0;
  padding: 12px;
  background: #f8fafc;
  border-radius: var(--radius-sm);
}

@media (max-width: 768px) {
  .calculator-grid {
    grid-template-columns: 1fr;
  }

  .temperature-calendar {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
