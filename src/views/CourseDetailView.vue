<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loadAllCourseData, loadCourses } from '../lib/content'
import { computeChapterMastery, getDaysLeft, getExamDate, hasAnsweredQuestion, store } from '../lib/storage'
import { isCardDue, todayStr } from '../lib/srs'
import CourseReview from '../components/CourseReview.vue'

const route = useRoute()
const router = useRouter()
const courseId = computed(() => route.params.courseId)

const lastLesson = ref(1)
try {
  const n = Number(localStorage.getItem('sm:last'))
  if (Number.isInteger(n) && n >= 1 && n <= 7) lastLesson.value = n
} catch { /* First lesson is available without storage. */ }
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

const review = computed(() => courseData.value?.review)
const exampleChapters = computed(() => chapterRows.value.filter((ch) => ch.exampleCount))
const chapterGroups = computed(() => [
  { title: review.value ? '必修章节' : '章节目录', chapters: chapterRows.value.filter((ch) => !ch.supplementary) },
  { title: '选修备查 · 结构力学习题集', supplementary: true, chapters: chapterRows.value.filter((ch) => ch.supplementary) }
].filter((group) => group.chapters.length))
const practiceQuery = computed(() => review.value
  ? { course: courseId.value, scope: 'required' }
  : { course: courseId.value })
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
      <section v-if="courseId === 'structural-mechanics'" class="card stack-sm fast">
        <h2 class="section-title">从看懂图到写出计算题</h2>
        <div class="small">7 讲走完提纲的 5 类计算题。每讲有图、卷面步骤和一道随堂题，26 个概念随用随查。</div>
        <router-link class="btn btn-primary" :to="'/mechanics/'+lastLesson">
          {{lastLesson === 1 ? '从一辆车过桥开始' : '继续第 '+lastLesson+' 讲'}}
        </router-link>
      </section>
      <CourseReview v-if="review" :course-id="courseId" :review="review" />

      <section class="card stack-sm">
        <div v-if="courseData.examInfo" class="small muted">{{ courseData.examInfo }}</div>
        <div class="action-grid">
          <button
            type="button"
            class="btn btn-primary"
            @click="router.push({ path: '/quiz', query: { ...practiceQuery, mode: 'random' } })"
          >
            {{ review ? '必修随机刷题' : '全课随机刷题' }}
          </button>
          <button
            type="button"
            class="btn btn-soft"
            @click="router.push({ path: '/cards', query: { ...practiceQuery, mode: 'due' } })"
          >
            {{ review ? '必修闪卡' : '到期闪卡' }}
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

      <section v-if="exampleChapters.length" class="card stack-xs">
        <h2 class="section-title">课件例题</h2>
        <div class="row wrap example-links">
          <router-link
            v-for="ch in exampleChapters"
            :key="ch.id"
            :to="{ path: `/c/${courseId}/${ch.id}`, query: { tab: 'examples' } }"
            class="btn btn-soft btn-sm"
          >
            第{{ Number(ch.id.slice(2)) }}章例题
          </router-link>
        </div>
      </section>

      <component
        :is="group.supplementary ? 'details' : 'section'"
        v-for="group in chapterGroups"
        :key="group.title"
        :class="group.supplementary ? 'card supplementary' : 'stack-sm'"
      >
        <summary v-if="group.supplementary">{{ group.title }}</summary>
        <h2 v-else class="section-title">{{ group.title }}</h2>
        <div class="stack-sm" :class="{ 'supplementary-body': group.supplementary }">
          <p v-if="group.supplementary" class="small muted">
            第 11–12 章可作拓展复习。选修考核范围以任课老师通知为准。
          </p>

          <router-link
            v-for="ch in group.chapters"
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
        </div>
      </component>
    </template>

    <div v-else class="card muted">未找到该课程数据。</div>
  </div>
</template>

<style scoped>
.fast { background: var(--hero-background); }
.action-grid {
  display: grid;
  grid-template-columns: 1.3fr 1fr 1fr;
  gap: 8px;
}

.action-grid .btn {
  padding: 0 8px;
  font-size: 14px;
}

.section-title {
  margin: 0;
  font-size: 16px;
}

.example-links {
  gap: 8px;
}

.supplementary summary {
  cursor: pointer;
  font-weight: 650;
}

.supplementary summary:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 4px;
}

.supplementary-body {
  margin-top: 8px;
}

.supplementary-body p {
  margin: 0;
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
