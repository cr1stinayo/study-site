<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { store } from '../lib/storage'

const route = useRoute()
const wrongCount = computed(() => Object.keys(store.wrong || {}).length)

const isActive = (path) => {
  if (path === '/') return route.path === '/'
  if (path === '/courses') return route.path.startsWith('/courses') || route.path.startsWith('/c/')
  return route.path.startsWith(path)
}
</script>

<template>
  <nav class="bottom-nav" aria-label="主导航">
    <div class="bottom-nav-inner">
      <router-link to="/" class="nav-item" :class="{ active: isActive('/') }">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
        </svg>
        <span>首页</span>
      </router-link>

      <router-link to="/courses" class="nav-item" :class="{ active: isActive('/courses') }">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
        <span>课程</span>
      </router-link>

      <router-link to="/wrong" class="nav-item" :class="{ active: isActive('/wrong') }">
        <span class="nav-icon-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
          <span v-if="wrongCount > 0" class="nav-badge tabular">{{ wrongCount > 99 ? '99+' : wrongCount }}</span>
        </span>
        <span>错题</span>
      </router-link>

      <router-link to="/me" class="nav-item" :class="{ active: isActive('/me') }">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
        </svg>
        <span>我的</span>
      </router-link>
    </div>
  </nav>
</template>

<style scoped>
.bottom-nav {
  position: fixed;
  left: 50%;
  bottom: calc(9px + env(safe-area-inset-bottom));
  width: min(440px, calc(100% - 24px));
  transform: translateX(-50%);
  z-index: 40;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--dock-shadow);
}

.bottom-nav-inner {
  height: var(--nav-height);
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  font-size: 12px;
  font-weight: 500;
  color: var(--ink-muted);
  margin: 5px;
  border-radius: var(--radius-md);
  transition: color 120ms ease;
}

.nav-item svg {
  width: 22px;
  height: 22px;
}

.nav-item.active {
  color: var(--accent);
  background: var(--accent-soft);
  font-weight: 700;
}

.nav-icon-wrap {
  position: relative;
  display: inline-flex;
}

.nav-badge {
  position: absolute;
  top: -5px;
  right: -12px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--err-soft);
  color: var(--err);
  font-size: 10px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
</style>
