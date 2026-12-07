<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loadAllCourseData, loadCourses } from '../lib/content'
import { computeChapterMastery, getDaysLeft, getExamDate, hasAnsweredQuestion, store } from '../lib/storage'
import { isCardDue, todayStr } from '../lib/srs'

const route = useRoute()
const router = useRouter()
const courseId = computed(() => route.params.courseId)

const loading = ref(true)
const courseData = ref(null)
const courseMeta = ref(null)

onMounted(async () => {
  const [list, full] = await Promise.all([loadCourses(), loadAllCourseData(courseId.value)])
  courseMeta.value = list.find((c) => c.id === courseId.value) || null
  courseData.value = full
  loading.value = false
})

const daysLeft = computed(() => getDaysLeft(getExamDate(courseMeta.value || courseData.value)))

const chapterRows = computed(() => {
  const today = todayStr()
  return (courseData.value?.chapters || []).map((ch) => {
    const mastery = computeChapterMastery(ch.questions, ch.cards)
    const doneQ = ch.questions.filter((q) => hasAnsweredQuestion(q.id)).length
    const wrongQ = ch.questions.filter((q) => store.wrong[q.id]).length
    const dueC = ch.cards.filter((c) => isCardDue(store.cards[c.id], today)).length
    return { ...ch, mastery, doneQ, wrongQ, dueC }
  })
})

function priorityStars(p = 2) {
  return p >= 3 ? '⭐⭐⭐ 重点' : p === 2 ? '⭐⭐ 常规' : '⭐ 备查'
}
</script>

<template>
  <div class="stack-md">
    <header class="topbar">
      <button type="button" class="topbar-back" @click="router.push('/courses')">
        ‹ 课程
      </button>
      <h1 class="topbar-title">{{ courseData?.name || courseMeta?.name || '课程详情' }}</h1>
      <span v-if="daysLeft !== null" class="tag tag-accent tabular">剩 {{ Math.max(0, daysLeft) }} 天</span>
    </header>

    <div v-if="loading" class="card muted">正在加载课程章节...</div>

    <template v-else-if="courseData">
      <section class="card stack-sm">
        <div v-if="courseData.examInfo" class="small muted">{{ courseData.examInfo }}</div>
        <div class="action-grid">
          <button
            type="button"
            class="btn btn-primary"
            @click="router.push({ path: '/quiz', query: { course: courseId, mode: 'random' } })"
          >
            全课随机刷题
          </button>
          <button
            type="button"
            class="btn btn-soft"
            @click="router.push({ path: '/cards', query: { course: courseId, mode: 'due' } })"
          >
            到期闪卡
          </button>
          <button
            type="button"
            class="btn btn-secondary"
            @click="router.push(`/exam/${courseId}`)"
          >
            {{ courseId === 'advanced-math' ? '模拟考试' : '基础自测' }}
          </button>
        </div>
      </section>

      <section class="stack-sm">
        <h2 style="margin: 0; font-size: 16px;">章节目录</h2>

        <router-link
          v-for="ch in chapterRows"
          :key="ch.id"
          :to="`/c/${courseId}/${ch.id}`"
          class="card ch-card stack-xs"
        >
          <div class="row-between">
            <strong style="font-size: 15px;">{{ ch.title }}</strong>
            <span class="tag" :class="ch.priority >= 3 ? 'tag-accent' : ''">
              {{ priorityStars(ch.priority) }}
            </span>
          </div>

          <div v-if="ch.subtitle" class="small muted">{{ ch.subtitle }}</div>

          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: `${ch.mastery}%` }" />
          </div>

          <div class="row-between small muted tabular">
            <span>已做 {{ ch.doneQ }}/{{ ch.questions.length }} 题 · 闪卡待复 {{ ch.dueC }}/{{ ch.cards.length }}</span>
            <span>
              <span v-if="ch.wrongQ" style="color: var(--err); font-weight: 600; margin-right: 8px;">
                错题 {{ ch.wrongQ }}
              </span>
              掌握 {{ ch.mastery }}%
            </span>
          </div>
        </router-link>
      </section>
    </template>

    <div v-else class="card muted">未找到该课程数据。</div>
  </div>
</template>

<style scoped>
.action-grid {
  display: grid;
  grid-template-columns: 1.3fr 1fr 1fr;
  gap: 8px;
}

.action-grid .btn {
  padding: 0 8px;
  font-size: 14px;
}

.ch-card {
  transition: border-color 120ms ease;
}

.ch-card:hover {
  border-color: var(--accent);
}

.progress-bar {
  height: 6px;
  border-radius: 999px;
  background: var(--surface-subtle);
  overflow: hidden;
  margin: 2px 0;
}

.progress-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 999px;
  transition: width 220ms ease;
}
</style>
