<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loadAllCourseData, loadChapterQuestions, loadCourse, loadGlobalCatalog } from '../lib/content'
import { hasAnsweredQuestion, recordAnswer, store } from '../lib/storage'
import QuestionCard from '../components/QuestionCard.vue'
import ImageLightbox from '../components/ImageLightbox.vue'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const queue = ref([])
const currentIdx = ref(0)
const sessionStats = ref({ correct: 0, wrong: 0, vague: 0 })
const attempts = ref([])
const finished = ref(false)
const lightboxSrc = ref('')
const courseChapters = ref([])
const positionHeading = ref(null)
let loadId = 0

function shuffle(arr) {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

async function buildQueue() {
  const requestId = ++loadId
  loading.value = true
  const { course, chapter, mode = 'order', type = 'all', scope, review } = route.query
  let pool = []
  let chapters = []

  if (course && chapter) {
    const [questions, manifest] = await Promise.all([
      loadChapterQuestions(course, chapter),
      loadCourse(course)
    ])
    pool = questions
    chapters = manifest?.chapters || []
    const current = chapters.find((item) => item.id === chapter)
    if (current) {
      chapters = chapters.filter((item) => Boolean(item.supplementary) === Boolean(current.supplementary))
    }
  } else if (course) {
    const full = await loadAllCourseData(course)
    for (const ch of full?.chapters || []) {
      if (ch.supplementary && (scope === 'required' || review)) continue
      pool.push(...ch.questions)
    }
    if (review) {
      const questionById = new Map(pool.map((q) => [q.id, q]))
      const groups = full?.review?.practice || []
      if (review === 'mixed') {
        pool = groups.flatMap((group) => shuffle(group.questions.map((id) => questionById.get(id)).filter(Boolean)).slice(0, 1))
      } else {
        const ids = review === 'warmup'
          ? [full?.review?.warmup]
          : groups.find((group) => group.id === review)?.questions || []
        pool = ids.map((id) => questionById.get(id)).filter(Boolean)
      }
    }
  } else {
    const catalog = await loadGlobalCatalog()
    for (const { full } of catalog) {
      for (const ch of full?.chapters || []) {
        pool.push(...ch.questions)
      }
    }
  }

  if (course === 'structural-mechanics' && route.query.lesson) {
    const { pick, point } = route.query
    if (point) {
      pool = pool.filter(q => q.outlineRef?.startsWith('提纲一-') &&
        q.outlineRef.split('-')[1].split(',').includes(String(point)))
    } else if (pick) {
      const ids = String(pick).split(',')
      pool = ids.map(id => pool.find(q => q.id === id)).filter(Boolean)
    }
  }
  if (type && type !== 'all') {
    pool = pool.filter((q) => q.type === type)
  }
  if (mode === 'wrong') {
    pool = pool.filter((q) => Boolean(store.wrong[q.id]))
  } else if (mode === 'starred') {
    pool = pool.filter((q) => Boolean(store.answers[q.id]?.starred))
  } else if (mode === 'unanswered') {
    pool = pool.filter((q) => !hasAnsweredQuestion(q.id))
  }
  if (mode === 'random' || mode === 'wrong') {
    pool = shuffle(pool)
  }

  if (requestId !== loadId || route.path !== '/quiz') return

  queue.value = pool
  courseChapters.value = chapters
  attempts.value = pool.map((question) => ({
    selectedSingle: '',
    selectedMulti: [],
    selectedJudge: null,
    blankInputs: question.type === 'blank'
      ? Array.from({ length: Array.isArray(question.answer) ? question.answer.length : 1 }, () => '')
      : [],
    userNoteInput: '',
    submitted: false,
    selfResult: null,
    revealedSteps: 0,
    showShortAnswer: false,
    feedbackBanner: ''
  }))
  currentIdx.value = 0
  finished.value = false
  sessionStats.value = { correct: 0, wrong: 0, vague: 0 }
  loading.value = false
}

watch(() => route.fullPath, () => {
  if (route.path === '/quiz') buildQueue()
}, { immediate: true })

const currentQuestion = computed(() => queue.value[currentIdx.value] || null)
const currentAttempt = computed(() => attempts.value[currentIdx.value])
const skippedCount = computed(() => queue.value.length - sessionStats.value.correct - sessionStats.value.wrong - sessionStats.value.vague)
const chapterDestination = computed(() => {
  const { course, chapter } = route.query
  if (course === 'structural-mechanics' && route.query.lesson) {
    return { path: '/mechanics/' + route.query.lesson, backToLesson: true }
  }
  if (route.query.review && course) return { path: `/c/${course}` }
  const index = courseChapters.value.findIndex((item) => item.id === chapter)
  if (index < 0) return null
  const nextChapter = courseChapters.value[index + 1]
  return nextChapter
    ? { path: `/c/${course}/${nextChapter.id}`, query: { tab: 'quiz' }, title: nextChapter.title }
    : { path: `/c/${course}` }
})

function handleAnswered({ question, status, setBanner }) {
  sessionStats.value[status] = (sessionStats.value[status] || 0) + 1
  const res = recordAnswer(question.id, status, question.courseId, question.chapterId)
  if (res.removedFromWrong) {
    setBanner('连续答对 2 次，已移出错题本')
  } else if (res.addedToWrong) {
    setBanner('已收入错题本')
  } else if (status === 'correct' && res.wrongStreak === 1) {
    setBanner('错题连对 1/2，再对 1 次即可移出')
  }
}

async function nextQuestion() {
  if (currentIdx.value + 1 < queue.value.length) {
    currentIdx.value += 1
  } else {
    finished.value = true
  }
  await nextTick()
  positionHeading.value?.focus({ preventScroll: true })
  window.scrollTo({ top: 0 })
}

async function prevQuestion() {
  if (currentIdx.value > 0) {
    currentIdx.value -= 1
    await nextTick()
    positionHeading.value?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }
}

async function restartWrongPractice() {
  const target = { path: '/quiz', query: { mode: 'wrong' } }
  if (route.fullPath === router.resolve(target).fullPath) {
    await buildQueue()
  } else {
    await router.replace(target)
  }
}
</script>

<template>
  <div class="stack-md quiz-page">
    <header class="topbar">
      <button type="button" class="topbar-back" @click="router.back()">‹ 返回</button>
      <h1 ref="positionHeading" class="topbar-title tabular" style="text-align: center;" tabindex="-1">
        <template v-if="queue.length && !finished">
          第 {{ currentIdx + 1 }} / {{ queue.length }} 题
        </template>
        <template v-else>刷题练习</template>
      </h1>
      <span style="width: 48px;" />
    </header>

    <div v-if="queue.length && !finished" class="quiz-progress">
      <div
        class="quiz-progress-fill"
        :style="{ width: `${Math.round(((currentIdx + 1) / queue.length) * 100)}%` }"
      />
    </div>

    <div v-if="loading" class="card muted">正在准备题目...</div>

    <div v-else-if="!queue.length" class="card stack-sm" style="text-align: center; padding: 28px 16px;">
      <strong>当前筛选条件下没有题目</strong>
      <div class="small muted">
        {{ route.query.mode === 'unanswered' ? '已做完当前范围内的题目。' : '可能是错题已经全部清零，或该题型暂无题目。' }}
      </div>
      <button type="button" class="btn btn-primary" @click="router.back()">返回上一页</button>
    </div>

    <template v-else-if="!finished && currentQuestion">
      <QuestionCard
        :key="currentIdx"
        :question="currentQuestion"
        :attempt="currentAttempt"
        @answered="handleAnswered"
        @zoom-image="(src) => (lightboxSrc = src)"
      />

      <div class="quiz-bottom-bar">
        <button
          type="button"
          class="btn btn-secondary"
          :disabled="currentIdx === 0"
          @click="prevQuestion"
        >
          上一题
        </button>
        <button
          type="button"
          class="btn btn-primary"
          style="flex: 1;"
          @click="nextQuestion"
        >
          {{
            currentIdx + 1 < queue.length
              ? currentAttempt.submitted
                ? '下一题'
                : '先跳过，下一题'
              : '完成本轮练习'
          }}
        </button>
      </div>
    </template>

    <section v-else class="card quiz-summary stack-md">
      <h2>本轮刷题完成</h2>
      <div class="summary-grid tabular">
        <div class="stat-box">
          <div class="stat-num" style="color: var(--ok);">{{ sessionStats.correct }}</div>
          <div class="small muted">答对 / 会了</div>
        </div>
        <div class="stat-box">
          <div class="stat-num" style="color: var(--warn);">{{ sessionStats.vague }}</div>
          <div class="small muted">模糊</div>
        </div>
        <div class="stat-box">
          <div class="stat-num" style="color: var(--err);">{{ sessionStats.wrong }}</div>
          <div class="small muted">做错 / 不会</div>
        </div>
      </div>
      <p v-if="skippedCount" class="small muted summary-skips">本轮跳过 {{ skippedCount }} 题</p>

      <div class="stack-xs">
        <router-link
          v-if="chapterDestination"
          :to="{ path: chapterDestination.path, query: chapterDestination.query }"
          class="btn btn-primary btn-block chapter-next"
        >
          <span>{{ chapterDestination.backToLesson ? '回到本讲' : chapterDestination.title ? '进入下一章' : '返回课程目录' }}</span>
          <span v-if="chapterDestination.title" class="small">{{ chapterDestination.title }}</span>
        </router-link>
        <button type="button" class="btn btn-block" :class="chapterDestination ? 'btn-secondary' : 'btn-primary'" @click="buildQueue">
          再刷一轮
        </button>
        <button
          v-if="Object.keys(store.wrong).length"
          type="button"
          class="btn btn-soft btn-block"
          @click="restartWrongPractice"
        >
          重做错题本 ({{ Object.keys(store.wrong).length }})
        </button>
        <button type="button" class="btn btn-secondary btn-block" @click="router.back()">返回</button>
      </div>
    </section>

    <ImageLightbox :src="lightboxSrc" @close="lightboxSrc = ''" />
  </div>
</template>

<style scoped>
.quiz-progress {
  height: 4px;
  border-radius: 999px;
  background: var(--surface-subtle);
  overflow: hidden;
  margin-top: -6px;
}

.quiz-progress-fill {
  height: 100%;
  background: var(--accent);
  transition: width 160ms ease;
}

.quiz-bottom-bar {
  display: flex;
  gap: 10px;
  padding-top: 4px;
}

.quiz-summary {
  padding: clamp(18px, 4vw, 30px);
  text-align: center;
}

.quiz-summary h2,
.summary-skips {
  margin: 0;
}

.chapter-next {
  flex-direction: column;
  gap: 2px;
  padding-block: 10px;
  line-height: 1.4;
}

.chapter-next .small {
  font-weight: 500;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.stat-box {
  background: var(--surface-subtle);
  border-radius: var(--radius-md);
  padding: 12px 8px;
}

.stat-num {
  font-size: 24px;
  font-weight: 800;
}
</style>
