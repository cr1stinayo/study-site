<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: { type: Number, default: 0 },
  size: { type: Number, default: 56 },
  stroke: { type: Number, default: 5 },
  color: { type: String, default: 'var(--accent)' }
})

const radius = computed(() => (props.size - props.stroke) / 2)
const circumference = computed(() => 2 * Math.PI * radius.value)
const clamped = computed(() => Math.max(0, Math.min(100, props.value)))
const offset = computed(() => circumference.value * (1 - clamped.value / 100))
</script>

<template>
  <div class="ring-wrap" :style="{ width: `${size}px`, height: `${size}px` }">
    <svg :width="size" :height="size" class="ring-svg">
      <circle
        class="ring-track"
        :cx="size / 2"
        :cy="size / 2"
        :r="radius"
        :stroke-width="stroke"
        fill="none"
      />
      <circle
        class="ring-fill"
        :cx="size / 2"
        :cy="size / 2"
        :r="radius"
        :stroke-width="stroke"
        :stroke="color"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="offset"
        fill="none"
        stroke-linecap="round"
      />
    </svg>
    <span class="ring-label tabular">{{ clamped }}%</span>
  </div>
</template>

<style scoped>
.ring-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ring-svg {
  transform: rotate(-90deg);
}

.ring-track {
  stroke: var(--surface-subtle);
}

.ring-fill {
  transition: stroke-dashoffset 240ms ease;
}

.ring-label {
  position: absolute;
  font-size: 12px;
  font-weight: 700;
  color: var(--ink);
}
</style>
