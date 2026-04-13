<script setup>
import { ref } from 'vue'
import { useDataStore } from '@/stores/data'
import { Search, BookOpen, Fish, AlertTriangle, Droplet, Thermometer } from 'lucide-vue-next'

const dataStore = useDataStore()
const searchQuery = ref('')
const selectedSpecies = ref('all')

const diseases = dataStore.diseaseKnowledge

const filteredDiseases = ref(diseases)

function search() {
  filteredDiseases.value = diseases.filter(d => {
    const matchSearch = d.name.includes(searchQuery.value) ||
                        d.pathogen.includes(searchQuery.value) ||
                        d.symptoms.includes(searchQuery.value)
    const matchSpecies = selectedSpecies.value === 'all' ||
                         d.species.includes(selectedSpecies.value) ||
                         d.species.includes('所有品种')
    return matchSearch && matchSpecies
  })
}

const speciesList = ['许氏平鲉', '牙鲆', '六线鱼', '星斑川鲽', '红鳍东方鲀', '花鲈']
</script>

<template>
  <div class="disease-knowledge-base">
    <!-- Header -->
    <div class="kb-header">
      <div class="header-content">
        <BookOpen :size="32" class="header-icon" />
        <div>
          <h2 class="page-title">病害知识库</h2>
          <p class="page-subtitle">大连近海冷温性鱼类常见病害防治指南</p>
        </div>
      </div>
    </div>

    <!-- Search Bar -->
    <div class="search-bar">
      <el-input
        v-model="searchQuery"
        placeholder="搜索病害名称、病原体或症状..."
        prefix-icon="Search"
        clearable
        style="width: 400px"
        @keyup.enter="search"
      />
      <el-select
        v-model="selectedSpecies"
        placeholder="养殖品种"
        clearable
        style="width: 180px; margin-left: 12px"
        @change="search"
      >
        <el-option label="全部品种" value="all" />
        <el-option v-for="sp in speciesList" :key="sp" :label="sp" :value="sp" />
      </el-select>
      <el-button type="primary" @click="search">搜索</el-button>
    </div>

    <!-- Disease Cards -->
    <div class="disease-grid">
      <div v-for="disease in filteredDiseases" :key="disease.id" class="disease-card">
        <div class="disease-header">
          <h3 class="disease-name">{{ disease.name }}</h3>
          <el-tag size="small" type="warning">
            <AlertTriangle :size="14" style="vertical-align: middle; margin-right: 4px" />
            {{ disease.season }}
          </el-tag>
        </div>

        <div class="disease-content">
          <div class="info-row">
            <Fish :size="16" class="info-icon" />
            <span class="info-label">易感品种：</span>
            <span class="info-value">{{ disease.species.join('、') }}</span>
          </div>

          <div class="info-row">
            <AlertTriangle :size="16" class="info-icon" />
            <span class="info-label">病原体：</span>
            <span class="info-value">{{ disease.pathogen }}</span>
          </div>

          <div class="info-section">
            <span class="section-label">主要症状</span>
            <p class="section-content">{{ disease.symptoms }}</p>
          </div>

          <div class="info-section">
            <span class="section-label">水质关联</span>
            <p class="section-content">{{ disease.waterRelation }}</p>
          </div>

          <div class="info-section">
            <span class="section-label">预防措施</span>
            <p class="section-content">{{ disease.prevention }}</p>
          </div>

          <div class="info-section">
            <span class="section-label">治疗方法</span>
            <p class="section-content">{{ disease.treatment }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <el-empty v-if="filteredDiseases.length === 0" description="未找到相关病害信息" />
  </div>
</template>

<style scoped>
.disease-knowledge-base {
  padding: 0;
}

.kb-header {
  background: linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%);
  padding: 32px;
  border-radius: var(--radius-lg);
  margin-bottom: 24px;
  color: #fff;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;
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

.search-bar {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  background: var(--surface);
  padding: 16px 20px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
}

.disease-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(500px, 1fr));
  gap: 20px;
}

.disease-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  transition: all 0.2s;
}

.disease-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.disease-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f8fafc;
  border-bottom: 1px solid var(--border);
}

.disease-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.disease-content {
  padding: 20px;
}

.info-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
}

.info-icon {
  color: var(--primary);
  flex-shrink: 0;
  margin-top: 2px;
}

.info-label {
  color: var(--text-secondary);
  font-weight: 500;
}

.info-value {
  color: var(--text-primary);
  flex: 1;
}

.info-section {
  margin-bottom: 16px;
}

.section-label {
  display: block;
  font-size: 12px;
  color: var(--text-secondary);
  text-transform: uppercase;
  font-weight: 600;
  margin-bottom: 6px;
}

.section-content {
  font-size: 14px;
  color: var(--text-primary);
  line-height: 1.6;
  margin: 0;
  padding: 10px;
  background: #f8fafc;
  border-radius: var(--radius-sm);
}

@media (max-width: 768px) {
  .disease-grid {
    grid-template-columns: 1fr;
  }

  .search-bar {
    flex-direction: column;
    gap: 12px;
  }
}
</style>
