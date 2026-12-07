<script setup>
import { applyTheme, store } from '../lib/storage'

const themes = [
  { id: 'auto', label: '跟随系统' },
  { id: 'light', label: '浅色模式' },
  { id: 'dark', label: '深色模式' }
]

function chooseTheme(theme) {
  store.settings.theme = theme
  applyTheme(theme)
}
</script>

<template>
  <div class="theme-picker" role="group" aria-label="外观主题">
    <button
      v-for="theme in themes"
      :key="theme.id"
      type="button"
      :aria-pressed="store.settings.theme === theme.id"
      @click="chooseTheme(theme.id)"
    >
      {{ theme.label }}
    </button>
  </div>
</template>

<style scoped>
.theme-picker {
  display: inline-flex;
  justify-self: start;
  align-self: start;
  gap: 3px;
  padding: 3px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--surface-subtle);
}

.theme-picker button {
  min-height: 38px;
  padding-inline: clamp(8px, 2vw, 12px);
  border-radius: var(--radius-sm);
  white-space: nowrap;
  color: var(--ink-secondary);
  font-size: 13px;
}

.theme-picker button[aria-pressed="true"] {
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--border);
  color: var(--accent);
  font-weight: 700;
}
</style>
