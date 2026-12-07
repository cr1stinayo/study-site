<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { applyTheme, store } from './lib/storage'
import BottomNav from './components/BottomNav.vue'

const route = useRoute()
const hideNav = computed(() => Boolean(route.meta?.hideNav))

onMounted(() => {
  applyTheme(store.settings.theme)
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (store.settings.theme === 'auto') applyTheme('auto')
    })
  }
})
</script>

<template>
  <main class="app-shell" :class="{ 'focus-mode': hideNav }">
    <router-view v-slot="{ Component }">
      <transition name="page-fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </main>
  <BottomNav v-if="!hideNav" />
</template>
