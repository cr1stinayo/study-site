<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loadAllCourseData, loadChapterCards, loadCourses, loadGlobalCatalog } from '../lib/content'
import { renderMarkdown } from '../lib/markdown'
import { isCardDue, previewIntervals, reviewCard, todayStr } from '../lib/srs'
import { getDaysLeft, getExamDate, store } from '../lib/storage'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const deck = ref([])
const flipped = ref(false)
const reviewedCount = ref(0)
const courseDaysMap = ref({})

async function loadDeck() {
  loading.value = true
  const { course, chapter, mode = 'due', scope } = route.query
  const courses = await loadCourses()
  const map = {}
  for (const c of courses) {
    map[c.id] = getDaysLeft(getExamDate(c))
  }
  courseDaysMap.value = map

  let pool = []
  if (course && chapter) {
    pool = await loadChapterCards(course, chapter)
  } else if (course) {
    const full = await loadAllCourseData(course)
    for (const ch of full?.chapters || []) {
      if (scope === 'required' && ch.supplementary) continue
      pool.push(...ch.cards.map((card) => ({ ...card, chapterTitle: ch.title })))
    }
  } else {
    const catalog = await loadGlobalCatalog()
    for (const { meta, full } of catalog) {
      for (const ch of full?.chapters || []) {
        pool.push(...ch.cards.map((card) => ({ ...card, courseName: meta.name, chapterTitle: ch.title })))
      }
    }
  }

  const today = todayStr()
  if (mode === 'due') {
    pool = pool.filter((c) => isCardDue(store.cards[c.id], today))
  }

  deck.value = pool
  flipped.value = false
  reviewedCount.value = 0
  loading.value = false
}

onMounted(loadDeck)

const currentCard = computed(() => deck.value[0] || null)
const currentDaysLeft = computed(() => {
  if (!currentCard.value) return null
  return courseDaysMap.value[currentCard.value.courseId] ?? null
})
const nextLabels = computed(() => {
  if (!currentCard.value) return {}
  return previewIntervals(store.cards[currentCard.value.id], currentDaysLeft.value)
})

function grade(level) {
  if (!currentCard.value) return
  const card = currentCard.value
  const nextState = reviewCard(store.cards[card.id], level, currentDaysLeft.value)
  store.cards[card.id] = nextState
  reviewedCount.value += 1

  const rest = deck.value.slice(1)
  if (level === 'again') {
    // Re-queue in the same session so user gets another shot today
    deck.value = [...rest, card]
  } else {
    deck.value = rest
  }
  flipped.value = false
}
</script>

<template>
  <div class="stack-md">
    <header class="topbar">
      <button type="button" class="topbar-back" @click="router.back()">‹ 返回</button>
      <h1 class="topbar-title" style="text-align: center;">闪卡记忆</h1>
      <span class="tag tabular">余 {{ deck.length }} 张</span>
    </header>

    <div v-if="loading" class="card muted">正在准备闪卡...</div>

    <div v-else-if="!currentCard" class="card stack-md" style="text-align: center; padding: 32px 16px;">
      <strong style="font-size: 18px;">
        {{ reviewedCount > 0 ? '本轮闪卡复习完成！' : '今天没有到期的闪卡了' }}
      </strong>
      <div class="small muted tabular">
        <template v-if="reviewedCount > 0">
          本次共复习 {{ reviewedCount }} 次，已按记忆曲线安排下次出现时间。
        </template>
        <template v-else>
          可以点击下方按钮浏览全部闪卡，或回到首页攻克错题。
        </template>
      </div>
      <div class="stack-xs">
        <button
          v-if="route.query.mode !== 'all'"
          type="button"
          class="btn btn-soft btn-block"
          @click="router.replace({ path: '/cards', query: { ...route.query, mode: 'all' } }); loadDeck()"
        >
          浏览全部闪卡
        </button>
        <button type="button" class="btn btn-primary btn-block" @click="router.back()">返回</button>
      </div>
    </div>

    <template v-else>
      <div
        class="card flashcard"
        role="button"
        tabindex="0"
        @click="flipped = !flipped"
        @keyup.enter="flipped = !flipped"
        @keyup.space.prevent="flipped = !flipped"
      >
        <div class="row-between wrap" style="width: 100%;">
          <div class="row wrap" style="gap: 6px;">
            <span v-if="currentCard.courseName" class="tag">{{ currentCard.courseName }}</span>
            <span v-for="t in currentCard.tags || []" :key="t" class="tag tag-accent">{{ t }}</span>
          </div>
          <span class="small muted">{{ flipped ? '背面 · 解析' : '正面 · 点击翻面' }}</span>
        </div>

        <div class="flashcard-body">
          <div class="md-body flashcard-front" v-html="renderMarkdown(currentCard.front, currentCard.courseId, currentCard.chapterId)" />

          <div v-if="flipped" class="flashcard-divider" />

          <div
            v-if="flipped"
            class="md-body flashcard-back"
            v-html="renderMarkdown(currentCard.back, currentCard.courseId, currentCard.chapterId)"
          />
          <div v-else class="tap-hint muted small">轻触卡片任意位置查看答案</div>
        </div>
      </div>

      <div v-if="!flipped" class="action-area">
        <button type="button" class="btn btn-primary btn-block" @click="flipped = true">
          显示答案
        </button>
      </div>

      <div v-else class="grade-grid">
        <button type="button" class="grade-btn g-again" @click="grade('again')">
          <strong>忘了</strong>
          <span class="small">{{ nextLabels.again }}</span>
        </button>
        <button type="button" class="grade-btn g-hard" @click="grade('hard')">
          <strong>困难</strong>
          <span class="small tabular">{{ nextLabels.hard }}</span>
        </button>
        <button type="button" class="grade-btn g-good" @click="grade('good')">
          <strong>记得</strong>
          <span class="small tabular">{{ nextLabels.good }}</span>
        </button>
        <button type="button" class="grade-btn g-easy" @click="grade('easy')">
          <strong>简单</strong>
          <span class="small tabular">{{ nextLabels.easy }}</span>
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.flashcard {
  min-height: 300px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  cursor: pointer;
  user-select: none;
}

.flashcard-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 14px;
  padding: 8px 0;
}

.flashcard-front {
  font-size: 18px;
  font-weight: 600;
}

.flashcard-divider {
  height: 1px;
  background: var(--border);
}

.flashcard-back {
  color: var(--ink);
  background: var(--surface-subtle);
  padding: 12px 14px;
  border-radius: var(--radius-md);
}

.tap-hint {
  text-align: center;
  padding-top: 16px;
}

.grade-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.grade-btn {
  min-height: 58px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  font-size: 14px;
}

.g-again { background: var(--err-soft); color: var(--err); border-color: transparent; }
.g-hard  { background: var(--warn-soft); color: var(--warn); border-color: transparent; }
.g-good  { background: var(--accent-soft); color: var(--accent); border-color: transparent; }
.g-easy  { background: var(--ok-soft); color: var(--ok); border-color: transparent; }
</style>
