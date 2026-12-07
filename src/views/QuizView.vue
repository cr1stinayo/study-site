<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loadAllCourseData, loadChapterQuestions, loadGlobalCatalog } from '../lib/content'
import { recordAnswer, store } from '../lib/storage'
import QuestionCard from '../components/QuestionCard.vue'
import ImageLightbox from '../components/ImageLightbox.vue'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const queue = ref([])
const currentIdx = ref(0)
const sessionStats = ref({ correct: 0, wrong: 0, vague: 0 })
const answeredCurrent = ref(false)
const finished = ref(false)
const lightboxSrc = ref('')

function shuffle(arr) {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

async function buildQueue() {
  loading.value = true
  const { course, chapter, mode = 'order', type = 'all' } = route.query
  let pool = []

  if (course && chapter) {
    pool = await loadChapterQuestions(course, chapter)
  } else if (course) {
    const full = await loadAllCourseData(course)
    for (const ch of full?.chapters || []) {
      pool.push(...ch.questions)
    }
  } else {
    const catalog = await loadGlobalCatalog()
    for (const { full } of catalog) {
      for (const ch of full?.chapters || []) {
        pool.push(...ch.questions)
      }
    }
  }

  if (type && type !== 'all') {
    pool = pool.filter((q) => q.type === type)
  }
  if (mode === 'wrong') {
    pool = pool.filter((q) => Boolean(store.wrong[q.id]))
  } else if (mode === 'starred') {
    pool = pool.filter((q) => Boolean(store.answers[q.id]?.starred))
  }
  if (mode === 'random' || mode === 'wrong') {
    pool = shuffle(pool)
  }

  queue.value = pool
  currentIdx.value = 0
  answeredCurrent.value = false
  finished.value = false
  sessionStats.value = { correct: 0, wrong: 0, vague: 0 }
  loading.value = false
}

onMounted(buildQueue)

const currentQuestion = computed(() => queue.value[currentIdx.value] || null)

function handleAnswered({ question, status, setBanner }) {
  answeredCurrent.value = true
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

function nextQuestion() {
  if (currentIdx.value + 1 < queue.value.length) {
    currentIdx.value += 1
    answeredCurrent.value = false
  } else {
    finished.value = true
  }
}

function prevQuestion() {
  if (currentIdx.value > 0) {
    currentIdx.value -= 1
    answeredCurrent.value = true
  }
}
</script>

<template>
  <div class="stack-md quiz-page">
    <header class="topbar">
      <button type="button" class="topbar-back" @click="router.back()">‹ 返回</button>
      <div class="topbar-title tabular" style="text-align: center;">
        <template v-if="queue.length && !finished">
          第 {{ currentIdx + 1 }} / {{ queue.length }} 题
        </template>
        <template v-else>刷题练习</template>
      </div>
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
      <div class="small muted">可能是错题已经全部清零，或该题型暂无题目。</div>
      <button type="button" class="btn btn-primary" @click="router.back()">返回上一页</button>
    </div>

    <template v-else-if="!finished && currentQuestion">
      <QuestionCard
        :question="currentQuestion"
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
              ? answeredCurrent
                ? '下一题'
                : '先跳过，下一题'
              : '完成本轮练习'
          }}
        </button>
      </div>
    </template>

    <section v-else class="card stack-md" style="text-align: center; padding: 24px 16px;">
      <h2 style="margin: 0; font-size: 20px;">本轮刷题完成</h2>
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

      <div class="stack-xs">
        <button type="button" class="btn btn-primary btn-block" @click="buildQueue">再刷一轮</button>
        <button
          v-if="Object.keys(store.wrong).length"
          type="button"
          class="btn btn-soft btn-block"
          @click="router.replace({ path: '/quiz', query: { mode: 'wrong' } }); buildQueue()"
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
