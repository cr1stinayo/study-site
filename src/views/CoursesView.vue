<script setup>
import { computed, onMounted, ref } from 'vue'
import { loadGlobalCatalog } from '../lib/content'
import { computeChapterMastery, getDaysLeft, getExamDate } from '../lib/storage'
import ProgressRing from '../components/ProgressRing.vue'

const catalog = ref([])
const loading = ref(true)

onMounted(async () => {
  catalog.value = await loadGlobalCatalog()
  loading.value = false
})

const items = computed(() =>
  catalog.value.map(({ meta, full }) => {
    const chapters = full?.chapters || []
    const mastery = chapters.length
      ? Math.round(
          chapters.reduce((s, ch) => s + computeChapterMastery(ch.questions, ch.cards), 0) /
            chapters.length
        )
      : 0
    const totalQ = chapters.reduce((s, ch) => s + ch.questions.length, 0)
    const totalC = chapters.reduce((s, ch) => s + ch.cards.length, 0)
    const examDate = getExamDate(meta)
    return {
      ...meta,
      examInfo: full?.examInfo || '',
      chaptersCount: chapters.length,
      totalQ,
      totalC,
      mastery,
      daysLeft: getDaysLeft(examDate)
    }
  })
)
</script>

<template>
  <div class="stack-md">
    <header class="topbar">
      <h1 class="topbar-title" style="font-size: 20px;">全部课程</h1>
    </header>

    <div v-if="loading" class="card muted">加载中...</div>

    <div v-else class="stack-sm">
      <div v-for="c in items" :key="c.id" class="card stack-sm">
        <div class="row-between">
          <div class="row" style="gap: 12px;">
            <div class="course-icon" :style="{ backgroundColor: `${c.color}18`, color: c.color }">
              {{ c.icon || '📘' }}
            </div>
            <div>
              <div style="font-size: 17px; font-weight: 700;">{{ c.name }}</div>
              <div class="small muted tabular">
                {{ c.chaptersCount }} 章 · {{ c.totalQ }} 题 · {{ c.totalC }} 卡
                <template v-if="c.daysLeft !== null"> · 距考试 {{ c.daysLeft }} 天</template>
              </div>
            </div>
          </div>
          <ProgressRing :value="c.mastery" :color="c.color || 'var(--accent)'" :size="50" :stroke="5" />
        </div>

        <div v-if="c.examInfo" class="small muted">{{ c.examInfo }}</div>

        <div class="row" style="gap: 8px;">
          <router-link :to="`/c/${c.id}`" class="btn btn-primary btn-sm" style="flex: 1;">
            进入章节学习
          </router-link>
          <router-link :to="`/exam/${c.id}`" class="btn btn-secondary btn-sm">
            {{ c.id === 'advanced-math' ? '模拟考试' : '基础自测' }}
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.course-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21px;
  flex-shrink: 0;
}
</style>
