<script setup>
import { computed } from 'vue'
import { useRouter, RouterView } from 'vue-router'
import { useAppStore } from '@/stores/app'
import {
  Monitor,
  Anchor,
  Box,
  AlertTriangle,
  TrendingUp,
  Lightbulb,
  Menu,
  X
} from 'lucide-vue-next'

const router = useRouter()
const appStore = useAppStore()

const menuItems = [
  { path: '/', name: '总览大屏', icon: Monitor, module: 'dashboard' },
  { path: '/ocean', name: '海洋环境监测', icon: Anchor, module: 'ocean' },
  { path: '/cage', name: '网箱状态监控', icon: Box, module: 'cage' },
  { path: '/alert', name: '病害预警', icon: AlertTriangle, module: 'alert' },
  { path: '/growth', name: '生长趋势', icon: TrendingUp, module: 'growth' },
  { path: '/advice', name: '养殖建议', icon: Lightbulb, module: 'advice' }
]

const currentPath = computed(() => router.currentRoute.value.path)

function handleNavigate(path, module) {
  router.push(path)
  appStore.setModule(module)
}
</script>

<template>
  <div class="app-container">
    <!-- Sidebar -->
    <aside :class="['sidebar', { collapsed: appStore.sidebarCollapsed }]">
      <div class="sidebar-header">
        <div class="logo">
          <Box class="logo-icon" :size="28" />
          <span v-if="!appStore.sidebarCollapsed" class="logo-text">
            大连近海网箱养殖<br>智能监控平台
          </span>
        </div>
        <button class="collapse-btn" @click="appStore.toggleSidebar">
          <Menu v-if="appStore.sidebarCollapsed" :size="20" />
          <X v-else :size="20" />
        </button>
      </div>

      <nav class="sidebar-nav">
        <router-link
          v-for="item in menuItems"
          :key="item.path"
          :to="item.path"
          :class="['nav-item', { active: currentPath.startsWith(item.path) && item.path !== '/' ? true : item.path === '/' && currentPath === '/' }]"
          @click="appStore.setModule(item.module)"
        >
          <component :is="item.icon" :size="20" class="nav-icon" />
          <span v-if="!appStore.sidebarCollapsed" class="nav-text">{{ item.name }}</span>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <div class="system-info">
          <span class="status-dot normal"></span>
          <span v-if="!appStore.sidebarCollapsed">系统运行正常</span>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="main-content">
      <header class="content-header">
        <div class="header-left">
          <button class="menu-toggle" @click="appStore.toggleSidebar">
            <Menu :size="20" />
          </button>
          <h1 class="page-title">
            <slot name="title">大连近海网箱养殖智能监控平台</slot>
          </h1>
        </div>
        <div class="header-right">
          <span class="current-time">{{ new Date().toLocaleString('zh-CN') }}</span>
        </div>
      </header>

      <div class="content-body">
        <RouterView />
      </div>
    </main>
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  min-height: 100vh;
  background: #f8fafc;
}

/* Sidebar */
.sidebar {
  width: 260px;
  background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  position: fixed;
  height: 100vh;
  z-index: 100;
}

.sidebar.collapsed {
  width: 64px;
}

.sidebar-header {
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  color: #0ea5e9;
  flex-shrink: 0;
}

.logo-text {
  font-size: 14px;
  line-height: 1.4;
  white-space: nowrap;
}

.collapse-btn {
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.collapse-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

/* Navigation */
.sidebar-nav {
  flex: 1;
  padding: 16px 0;
  overflow-y: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: #94a3b8;
  text-decoration: none;
  transition: all 0.2s;
  cursor: pointer;
  border-left: 3px solid transparent;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
}

.nav-item.active {
  background: rgba(14, 165, 233, 0.15);
  color: #0ea5e9;
  border-left-color: #0ea5e9;
}

.nav-icon {
  flex-shrink: 0;
}

.nav-text {
  font-size: 14px;
  white-space: nowrap;
}

.sidebar.collapsed .nav-text {
  display: none;
}

/* Footer */
.sidebar-footer {
  padding: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.system-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #94a3b8;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
}

.status-dot.warning {
  background: #f59e0b;
}

.status-dot.danger {
  background: #ef4444;
}

/* Main Content */
.main-content {
  flex: 1;
  margin-left: 260px;
  transition: margin-left 0.3s ease;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.sidebar.collapsed + .main-content {
  margin-left: 64px;
}

.content-header {
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 50;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.menu-toggle {
  background: transparent;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.menu-toggle:hover {
  background: #f1f5f9;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.current-time {
  font-size: 14px;
  color: #64748b;
}

.content-body {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}
</style>
