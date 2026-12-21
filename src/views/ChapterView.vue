<script setup>
import { rememberPlace } from '../lib/studyPlace'
import MechanicsSymbols from '../components/MechanicsSymbols.vue'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loadChapterCards, loadChapterNotes, loadChapterQuestions, loadCourse } from '../lib/content'
import { renderInline, renderMarkdown } from '../lib/markdown'
import { computeChapterMastery, hasAnsweredQuestion, store } from '../lib/storage'
import { isCardDue, todayStr } from '../lib/srs'
import ImageLightbox from '../components/ImageLightbox.vue'
import ChapterExamples from '../components/ChapterExamples.vue'

const route = useRoute()
const router = useRouter()

const courseId = computed(() => route.params.courseId)
const chapterId = computed(() => route.params.chapterId)

const loading = ref(true)
const course = ref(null)
const notesRaw = ref('')
const questions = ref([])
const cards = ref([])
const selectedType = ref('all')
const lightboxSrc = ref('')

let fetchId = 0
async function fetchChapter() {
  const key = ++fetchId
  loading.value = true
  const [c, n, q, cardsData] = await Promise.all([
    loadCourse(courseId.value),
    loadChapterNotes(courseId.value, chapterId.value),
    loadChapterQuestions(courseId.value, chapterId.value),
    loadChapterCards(courseId.value, chapterId.value)
  ])
  if (key !== fetchId) return
  course.value = c
  notesRaw.value = n
  questions.value = q
  cards.value = cardsData
  loading.value = false
}

onMounted(fetchChapter)
watch([courseId, chapterId], fetchChapter)
watch([courseId, chapterId, () => route.query.tab], () => {
  selectedType.value = 'all'
})

const chapterMeta = computed(() =>
  (course.value?.chapters || []).find((ch) => ch.id === chapterId.value)
)
const activeTab = computed(() => {
  const tab = route.query.tab
  if (tab === 'examples' && chapterMeta.value?.exampleCount) return tab
  return tab === 'quiz' || tab === 'cards' ? tab : 'notes'
})

watch([chapterMeta,activeTab,loading], ([ch,tab,busy])=>{
  if(ch && !busy) rememberPlace({course:courseId.value,chapter:ch.id,tab})
})
const toc = ref(null)

function showTab(tab) {
  router.replace({ query: { tab: tab === 'notes' ? undefined : tab } })
}

const headings = computed(() => {
  const list = []
  const lines = String(notesRaw.value || '').split(/\r?\n/)
  lines.forEach((line, idx) => {
    const m = line.match(/^##\s+(.+)$/)
    if (m) {
      list.push({ id: `sec-${idx}`, text: m[1].trim() })
    }
  })
  return list
})

const notesHtml = computed(() => {
  const html = renderMarkdown(notesRaw.value, courseId.value, chapterId.value)
  // Inject matching ids into <h2> tags for quick TOC anchor jumping
  let i = 0
  return html.replace(/<h2>/g, () => {
    const target = headings.value[i]
    i += 1
    return target ? `<h2 id="${target.id}">` : '<h2>'
  })
})

function handleNotesClick(e) {
  if (e.target && e.target.tagName === 'IMG') {
    lightboxSrc.value = e.target.getAttribute('src') || ''
  }
}

function jumpToHeading(id) {
  if(toc.value) toc.value.open=false
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const quizStats = computed(() => {
  const total = questions.value.length
  const done = questions.value.filter((q) => hasAnsweredQuestion(q.id)).length
  const correct = questions.value.filter((q) => store.answers[q.id]?.last === true).length
  const wrong = questions.value.filter((q) => store.wrong[q.id]).length
  const mastery = computeChapterMastery(questions.value, cards.value)
  return { total, done, correct, wrong, mastery }
})

const practiceCounts = computed(() => {
  const selected = questions.value.filter((q) => selectedType.value === 'all' || q.type === selectedType.value)
  return {
    total: selected.length,
    unanswered: selected.filter((q) => !hasAnsweredQuestion(q.id)).length,
    wrong: selected.filter((q) => store.wrong[q.id]).length,
    starred: selected.filter((q) => store.answers[q.id]?.starred).length
  }
})

const typeCounts = computed(() => {
  const map = { single: 0, multi: 0, judge: 0, blank: 0, short: 0, calc: 0 }
  for (const q of questions.value) {
    if (map[q.type] !== undefined) map[q.type] += 1
  }
  return map
})

const cardStats = computed(() => {
  const today = todayStr()
  let due = 0
  let mastered = 0
  let unlearned = 0
  for (const c of cards.value) {
    const st = store.cards[c.id]
    if (!st) unlearned += 1
    if (isCardDue(st, today)) due += 1
    if ((st?.interval || 0) >= 3) mastered += 1
  }
  return { total: cards.value.length, due, mastered, unlearned }
})

function startQuiz(mode) {
  router.push({
    path: '/quiz',
    query: {
      course: courseId.value,
      chapter: chapterId.value,
      mode,
      type: selectedType.value
    }
  })
}

function startCards(mode) {
  router.push({
    path: '/cards',
    query: {
      course: courseId.value,
      chapter: chapterId.value,
      mode
    }
  })
}
</script>

<template>
  <div class="stack-md">
    <header class="topbar">
      <button type="button" class="topbar-back" @click="router.push({path:`/c/${courseId}`,query:courseId==='structural-mechanics'?{tab:'notes'}:{}})">
        ‹ {{ course?.name || '返回' }}
      </button>
      <h1 class="topbar-title">{{ chapterMeta?.title || chapterId }}</h1>
      <span class="tag tag-accent tabular">{{ quizStats.mastery }}%</span>
    </header>

    <div class="tabs" role="tablist">
      <button type="button" class="tab-btn" :class="{ active: activeTab === 'notes' }" @click="showTab('notes')">
        知识点
      </button>
      <button
        v-if="chapterMeta?.exampleCount"
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === 'examples' }"
        @click="showTab('examples')"
      >
        例题 ({{ chapterMeta.exampleCount }})
      </button>
      <button type="button" class="tab-btn" :class="{ active: activeTab === 'quiz' }" @click="showTab('quiz')">
        刷题 ({{ quizStats.total }})
      </button>
      <button type="button" class="tab-btn" :class="{ active: activeTab === 'cards' }" @click="showTab('cards')">
        闪卡 ({{ cardStats.total }})
      </button>
    </div>

    <div v-if="loading" class="card muted">正在加载本章内容...</div>

    <ChapterExamples v-else-if="activeTab === 'examples'" :key="chapterId" :course-id="courseId" :chapter-id="chapterId" />

    <!-- Tab 1: Notes -->
    <template v-else-if="activeTab === 'notes'">
      <details ref="toc" v-if="headings.length" class="card-subtle toc-box">
        <summary>本章目录 · {{headings.length}} 节</summary>
        <div class="toc-list">
          <button
            v-for="h in headings"
            :key="h.id"
            type="button"
            class="toc-chip"
            @click="jumpToHeading(h.id)"
            v-html="renderInline(h.text, courseId, chapterId)"
          />
        </div>
      </details>

      <MechanicsSymbols v-if="courseId==='structural-mechanics'" :chapter="chapterId"/>
      <article v-if="notesRaw" class="card md-body" v-html="notesHtml" @click="handleNotesClick" />
      <div v-else class="card muted">本章暂无笔记。</div>
    </template>

    <!-- Tab 2: Quiz Launcher -->
    <template v-else-if="activeTab === 'quiz'">
      <section class="card stack-md">
        <div class="stats-grid tabular">
          <div class="stat-box">
            <div class="stat-num">{{ quizStats.done }}/{{ quizStats.total }}</div>
            <div class="small muted">已做题数</div>
          </div>
          <div class="stat-box">
            <div class="stat-num" style="color: var(--ok);">{{ quizStats.correct }}</div>
            <div class="small muted">最近做对</div>
          </div>
          <div class="stat-box">
            <div class="stat-num" style="color: var(--err);">{{ quizStats.wrong }}</div>
            <div class="small muted">待改错题</div>
          </div>
        </div>

        <div class="stack-xs">
          <div class="small muted">按题型筛选</div>
          <div class="row wrap" style="gap: 6px;">
            <button
              type="button"
              class="filter-chip"
              :class="{ active: selectedType === 'all' }"
              @click="selectedType = 'all'"
            >
              全部 ({{ quizStats.total }})
            </button>
            <button
              v-for="(label, key) in { single: '单选', multi: '多选', judge: '判断', blank: '填空', short: '简答', calc: '计算' }"
              :key="key"
              v-show="typeCounts[key] > 0"
              type="button"
              class="filter-chip tabular"
              :class="{ active: selectedType === key }"
              @click="selectedType = key"
            >
              {{ label }} ({{ typeCounts[key] }})
            </button>
          </div>
        </div>

        <div class="stack-xs">
          <button type="button" class="btn btn-primary btn-block" :disabled="!practiceCounts.total" @click="startQuiz('order')">
            顺序刷题
          </button>
          <button
            v-if="practiceCounts.unanswered"
            type="button"
            class="btn btn-soft btn-block"
            @click="startQuiz('unanswered')"
          >
            只刷未做题 ({{ practiceCounts.unanswered }})
          </button>
          <div class="row" style="gap: 8px;">
            <button type="button" class="btn btn-soft" style="flex: 1;" :disabled="!practiceCounts.total" @click="startQuiz('random')">
              随机打乱
            </button>
            <button
              type="button"
              class="btn btn-secondary"
              style="flex: 1;"
              :disabled="practiceCounts.wrong === 0"
              @click="startQuiz('wrong')"
            >
              只刷错题 ({{ practiceCounts.wrong }})
            </button>
          </div>
          <button
            v-if="practiceCounts.starred > 0"
            type="button"
            class="btn btn-secondary btn-block"
            @click="startQuiz('starred')"
          >
            复习收藏题 ({{ practiceCounts.starred }})
          </button>
        </div>
      </section>
    </template>

    <!-- Tab 3: Flashcards -->
    <template v-else>
      <section class="card stack-md">
        <div class="stats-grid tabular">
          <div class="stat-box">
            <div class="stat-num" style="color: var(--accent);">{{ cardStats.due }}</div>
            <div class="small muted">今日到期</div>
          </div>
          <div class="stat-box">
            <div class="stat-num">{{ cardStats.unlearned }}</div>
            <div class="small muted">尚未学习</div>
          </div>
          <div class="stat-box">
            <div class="stat-num" style="color: var(--ok);">{{ cardStats.mastered }}</div>
            <div class="small muted">已熟记(≥3天)</div>
          </div>
        </div>

        <div class="row" style="gap: 8px;">
          <button
            type="button"
            class="btn btn-primary"
            style="flex: 1;"
            :disabled="cardStats.due === 0"
            @click="startCards('due')"
          >
            复习到期闪卡 ({{ cardStats.due }})
          </button>
          <button
            type="button"
            class="btn btn-secondary"
            style="flex: 1;"
            :disabled="cardStats.total === 0"
            @click="startCards('all')"
          >
            浏览全部 ({{ cardStats.total }})
          </button>
        </div>
      </section>

      <section class="stack-xs" v-if="cards.length">
        <div class="small muted">本章闪卡清单</div>
        <div v-for="c in cards" :key="c.id" class="card stack-xs">
          <div class="md-body" style="font-weight: 600;" v-html="renderInline(c.front, courseId, chapterId)" />
          <div class="md-body small muted" v-html="renderInline(c.back, courseId, chapterId)" />
        </div>
      </section>
    </template>

    <ImageLightbox :src="lightboxSrc" @close="lightboxSrc = ''" />
  </div>
</template>

<style scoped>
.toc-box summary{cursor:pointer;font-weight:650;color:var(--accent);font-size:14px}
.toc-box[open] summary{margin-bottom:10px}
.topbar{flex-wrap:wrap}
.topbar-title{flex-basis:100%;order:3}
@media(max-width:460px){.tabs .tab-btn{font-size:13px;padding-inline:0}}

.toc-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.toc-chip {
  padding: 5px 10px;
  border-radius: var(--radius-sm);
  background: var(--surface);
  border: 1px solid var(--border);
  font-size: 13px;
  color: var(--ink-secondary);
  text-align: left;
}

.toc-chip:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.stat-box {
  background: var(--surface-subtle);
  border-radius: var(--radius-md);
  padding: 10px;
  text-align: center;
}

.stat-num {
  font-size: 20px;
  font-weight: 700;
}

.filter-chip {
  min-height: 34px;
  padding: 0 11px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  font-size: 13px;
  color: var(--ink-secondary);
}

.filter-chip.active {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent);
  font-weight: 600;
}
</style>
