<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loadAllCourseData } from '../lib/content'
import { renderInline, renderMarkdown, resolveAssetPath } from '../lib/markdown'
import { recordAnswer, recordExamResult } from '../lib/storage'
import ImageLightbox from '../components/ImageLightbox.vue'

const route = useRoute()
const router = useRouter()
const courseId = computed(() => route.params.courseId)
const isFoundationPractice = computed(() => courseId.value !== 'advanced-math')

const loading = ref(true)
const course = ref(null)
const phase = ref('ready') // 'ready' | 'running' | 'review'
const paper = ref([]) // { ...q, chapterTitle, points, userAnswer, selfScore }
const currentIdx = ref(0)
const secondsLeft = ref(120 * 60)
const showDrawer = ref(false)
const lightboxSrc = ref('')
let timer = null

function pickRandom(list, n) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy.slice(0, n)
}

function normalizeBlank(str) {
  return String(str || '').trim().replace(/\s+/g, '').replace(/（/g, '(').replace(/）/g, ')').toLowerCase()
}

function isObjAnsweredCorrect(item) {
  const q = item
  if (q.type === 'single') return item.userAnswer === q.answer
  if (q.type === 'multi') {
    const a = [...(q.answer || [])].sort().join(',')
    const u = [...(item.userAnswer || [])].sort().join(',')
    return a === u
  }
  if (q.type === 'judge') return item.userAnswer === q.answer
  if (q.type === 'blank') {
    const ans = Array.isArray(q.answer) ? q.answer : [q.answer]
    const inputs = Array.isArray(item.userAnswer) ? item.userAnswer : []
    return ans.every((exp, i) => {
      const u = normalizeBlank(inputs[i])
      if (!u) return false
      return Array.isArray(exp) ? exp.some((c) => normalizeBlank(c) === u) : normalizeBlank(exp) === u
    })
  }
  return false
}

onMounted(async () => {
  course.value = await loadAllCourseData(courseId.value)
  loading.value = false
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

function buildPaper() {
  const chapters = (course.value?.chapters || []).filter((ch) => (ch.priority ?? 2) >= 2 || ch.questions.length > 0)
  const pool = []
  for (const ch of chapters) {
    // Prefer priority >= 2 chapters for Structural Mechanics unless pool is small
    for (const q of ch.questions) {
      pool.push({ ...q, chapterTitle: ch.title, priority: ch.priority ?? 2 })
    }
  }
  const corePool = pool.filter((q) => q.priority >= 2)
  const src = corePool.length >= 16 ? corePool : pool

  const byType = (t) => src.filter((q) => q.type === t)
  let selected = []

  if (courseId.value === 'steel-structure') {
    // 2026 Steel Structure exam blueprint: 10 single (2pt), 10 blank (1pt), 4 calc (10pt), 2 short/calc (15pt)
    const singles = pickRandom(byType('single'), 10).map((q) => ({ ...q, points: 2 }))
    const blanks = pickRandom(byType('blank'), 10).map((q) => ({ ...q, points: 1 }))
    const calcs = pickRandom(byType('calc'), 4).map((q) => ({ ...q, points: 10 }))
    const usedIds = new Set([...singles, ...blanks, ...calcs].map((q) => q.id))
    const compPool = [...byType('calc'), ...byType('short')].filter((q) => !usedIds.has(q.id))
    const comps = pickRandom(compPool, 2).map((q) => ({ ...q, points: 15 }))
    selected = [...singles, ...blanks, ...calcs, ...comps]
  } else if (courseId.value === 'advanced-math') {
    // ZZU A1 Calculus blueprint: Ch1 limits (5x6=30), Ch2 deriv (4x5=20), Ch4/5 integrals (4x5=20), Ch3/6 comprehensive (2x10=20), proof/ch3 (1x10=10)
    const byCh = (chs, type = null) => src.filter((q) => chs.includes(q.chapterId) && (!type || q.type === type))
    const lims = pickRandom(byCh(['ch01'], 'calc'), 5).map((q) => ({ ...q, points: 6 }))
    const derivs = pickRandom(byCh(['ch02'], 'calc'), 4).map((q) => ({ ...q, points: 5 }))
    const ints = pickRandom(byCh(['ch04', 'ch05'], 'calc'), 4).map((q) => ({ ...q, points: 5 }))
    const apps = pickRandom(byCh(['ch03', 'ch06'], 'calc'), 3).map((q) => ({ ...q, points: 10 }))
    const used = new Set([...lims, ...derivs, ...ints, ...apps].map((q) => q.id))
    const extraNeeded = 16 - (lims.length + derivs.length + ints.length + apps.length)
    const extras = extraNeeded > 0 ? pickRandom(src.filter((q) => !used.has(q.id)), extraNeeded).map((q) => ({ ...q, points: 5 })) : []
    selected = [...lims, ...derivs, ...ints, ...apps, ...extras]
  } else {
    // Foundation practice across the three courses without a dedicated paper template.
    const singles = pickRandom(byType('single'), 8).map((q) => ({ ...q, points: 3 }))
    const judges = pickRandom(byType('judge'), 5).map((q) => ({ ...q, points: 2 }))
    const blanks = pickRandom(byType('blank'), 5).map((q) => ({ ...q, points: 4 }))
    const shorts = pickRandom(byType('short'), 2).map((q) => ({ ...q, points: 5 }))
    const calcs = pickRandom(byType('calc'), 3).map((q) => ({ ...q, points: 12 }))
    selected = [...singles, ...judges, ...blanks, ...shorts, ...calcs]
  }

  paper.value = selected.map((q) => ({
    ...q,
    userAnswer:
      q.type === 'multi'
        ? []
        : q.type === 'blank'
          ? Array.from({ length: Array.isArray(q.answer) ? q.answer.length : 1 }, () => '')
          : q.type === 'judge'
            ? null
            : '',
    selfScore: null
  }))
  currentIdx.value = 0
  secondsLeft.value = 120 * 60
  phase.value = 'running'
  if (timer) clearInterval(timer)
  timer = setInterval(() => {
    if (secondsLeft.value > 0) secondsLeft.value -= 1
    else submitExam()
  }, 1000)
}

function submitExam() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
  for (const item of paper.value) {
    if (['single', 'multi', 'judge', 'blank'].includes(item.type)) {
      const ok = isObjAnsweredCorrect(item)
      item.selfScore = ok ? item.points : 0
      const answered = Array.isArray(item.userAnswer)
        ? item.userAnswer.some((value) => String(value).trim() !== '')
        : item.userAnswer !== null && String(item.userAnswer).trim() !== ''
      if (!isFoundationPractice.value || answered) {
        recordAnswer(item.id, ok ? 'correct' : 'wrong', item.courseId, item.chapterId)
      }
    } else {
      item.selfScore = null
    }
  }
  phase.value = 'review'
}

const currentItem = computed(() => paper.value[currentIdx.value] || null)

const totalMaxScore = computed(() => paper.value.reduce((s, q) => s + q.points, 0))
const currentScore = computed(() => paper.value.reduce((s, q) => s + (q.selfScore ?? 0), 0))
const ungradedSubjective = computed(() =>
  paper.value.filter((q) => !['single', 'multi', 'judge', 'blank'].includes(q.type) && q.selfScore === null).length
)

const weakChapters = computed(() => {
  const map = new Map()
  for (const q of paper.value) {
    const entry = map.get(q.chapterId) || { title: q.chapterTitle, got: 0, max: 0 }
    entry.max += q.points
    entry.got += q.selfScore ?? 0
    map.set(q.chapterId, entry)
  }
  return [...map.values()]
    .map((e) => ({ ...e, pct: e.max ? Math.round((e.got / e.max) * 100) : 0 }))
    .sort((a, b) => a.pct - b.pct)
})

function setSubjectiveScore(item, ratio) {
  if (isFoundationPractice.value && item.selfScore !== null) return
  item.selfScore = Math.round(item.points * ratio)
  const status = ratio >= 0.8 ? 'correct' : ratio >= 0.4 ? 'vague' : 'wrong'
  recordAnswer(item.id, status, item.courseId, item.chapterId)
  if (ungradedSubjective.value === 0) {
    recordExamResult({
      courseId: courseId.value,
      date: new Date().toISOString().slice(0, 10),
      score: currentScore.value,
      maxScore: totalMaxScore.value
    })
  }
}

function formatTimer(sec) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function optionKey(opt, idx) {
  const m = String(opt).match(/^\s*([A-Z])[\.、\s]/)
  return m ? m[1] : String.fromCharCode(65 + idx)
}
</script>

<template>
  <div class="stack-md">
    <header class="topbar">
      <button type="button" class="topbar-back" @click="router.back()">‹ 返回</button>
      <h1 class="topbar-title">{{ course?.name || '限时练习' }} · {{ isFoundationPractice ? '基础自测' : '模拟卷' }}</h1>
      <span v-if="phase === 'running'" class="tag tag-accent tabular">{{ formatTimer(secondsLeft) }}</span>
    </header>

    <div v-if="loading" class="card muted">正在准备题库...</div>

    <!-- Ready -->
    <section v-else-if="phase === 'ready' && course" class="card stack-md">
      <h2 style="margin: 0; font-size: 18px;">{{ isFoundationPractice ? '基础知识自测' : '考前全真模拟组卷' }}</h2>
      <div class="small muted">
        {{ isFoundationPractice
          ? '从站内题库抽题，限时 120 分钟。客观题自动判分，计算和简答题对照解析自评。交卷后可按章节查看薄弱点。'
          : course.examInfo }}
      </div>
      <button type="button" class="btn btn-primary btn-block" @click="buildPaper">
        {{ isFoundationPractice ? '生成自测并开始计时' : '生成模拟试卷并开始计时' }}
      </button>
    </section>

    <!-- Running -->
    <template v-else-if="phase === 'running' && currentItem">
      <div class="row-between">
        <span class="tag tag-accent tabular">第 {{ currentIdx + 1 }} / {{ paper.length }} 题 · {{ currentItem.points }} 分</span>
        <button type="button" class="btn btn-secondary btn-sm" @click="showDrawer = !showDrawer">
          {{ showDrawer ? '收起题号' : '题号卡' }}
        </button>
      </div>

      <div v-if="showDrawer" class="card drawer-grid tabular">
        <button
          v-for="(item, idx) in paper"
          :key="item.id"
          type="button"
          class="drawer-num"
          :class="{
            current: idx === currentIdx,
            done:
              Array.isArray(item.userAnswer)
                ? item.userAnswer.some((x) => String(x).trim() !== '')
                : item.userAnswer !== '' && item.userAnswer !== null
          }"
          @click="currentIdx = idx; showDrawer = false"
        >
          {{ idx + 1 }}
        </button>
      </div>

      <article class="card stack-sm">
        <div class="md-body" v-html="renderMarkdown(currentItem.stem, currentItem.courseId, currentItem.chapterId)" />
        <img
          v-if="currentItem.image"
          :src="resolveAssetPath(currentItem.image, currentItem.courseId, currentItem.chapterId)"
          alt="试题配图"
          class="exam-img"
          @click="lightboxSrc = resolveAssetPath(currentItem.image, currentItem.courseId, currentItem.chapterId)"
        />

        <div v-if="currentItem.type === 'single'" class="stack-xs">
          <button
            v-for="(opt, i) in currentItem.options"
            :key="i"
            type="button"
            class="opt-btn"
            :class="{ selected: currentItem.userAnswer === optionKey(opt, i) }"
            @click="currentItem.userAnswer = optionKey(opt, i)"
          >
            <span class="md-body" v-html="renderInline(opt, currentItem.courseId, currentItem.chapterId)" />
          </button>
        </div>

        <div v-else-if="currentItem.type === 'judge'" class="row" style="gap: 10px;">
          <button
            type="button"
            class="opt-btn"
            style="flex: 1; justify-content: center;"
            :class="{ selected: currentItem.userAnswer === true }"
            @click="currentItem.userAnswer = true"
          >
            正确（√）
          </button>
          <button
            type="button"
            class="opt-btn"
            style="flex: 1; justify-content: center;"
            :class="{ selected: currentItem.userAnswer === false }"
            @click="currentItem.userAnswer = false"
          >
            错误（×）
          </button>
        </div>

        <div v-else-if="currentItem.type === 'blank'" class="stack-xs">
          <input
            v-for="(v, i) in currentItem.userAnswer"
            :key="i"
            v-model="currentItem.userAnswer[i]"
            type="text"
            class="exam-input"
            :placeholder="`第 ${i + 1} 空答案`"
          />
        </div>

        <div v-else>
          <textarea
            v-model="currentItem.userAnswer"
            rows="4"
            class="exam-input"
            placeholder="在草稿纸上完整演算，可在此写下最终结果或核心步骤方便交卷后对照..."
          />
        </div>
      </article>

      <div class="row" style="gap: 8px;">
        <button type="button" class="btn btn-secondary" :disabled="currentIdx === 0" @click="currentIdx--">
          上一题
        </button>
        <button
          v-if="currentIdx + 1 < paper.length"
          type="button"
          class="btn btn-primary"
          style="flex: 1;"
          @click="currentIdx++"
        >
          下一题
        </button>
        <button type="button" class="btn btn-danger" @click="submitExam">
          交卷评分
        </button>
      </div>
    </template>

    <!-- Review -->
    <template v-else-if="phase === 'review'">
      <section class="card stack-sm">
        <div class="row-between">
          <div>
            <div class="small muted">当前得分 / 卷面总分</div>
            <div class="tabular" style="font-size: 28px; font-weight: 800; color: var(--accent);">
              {{ currentScore }} / {{ totalMaxScore }} 分
            </div>
          </div>
          <span v-if="ungradedSubjective > 0" class="tag tag-warn tabular">
            还有 {{ ungradedSubjective }} 道主观题待自评
          </span>
          <span v-else class="tag tag-ok">已完成全部评分</span>
        </div>

        <div class="stack-xs">
          <div class="small" style="font-weight: 700;">各章得分率（薄弱章节优先显示）</div>
          <div v-for="w in weakChapters" :key="w.title" class="row-between small tabular">
            <span>{{ w.title }}</span>
            <span :style="{ color: w.pct < 60 ? 'var(--err)' : 'var(--ok)', fontWeight: 700 }">
              {{ w.got }}/{{ w.max }} 分 ({{ w.pct }}%)
            </span>
          </div>
        </div>
      </section>

      <div v-for="(item, idx) in paper" :key="item.id" class="card stack-xs">
        <div class="row-between">
          <span class="tag tabular">第 {{ idx + 1 }} 题 · {{ item.points }} 分</span>
          <span
            class="tag tabular"
            :class="item.selfScore === null ? 'tag-warn' : item.selfScore >= item.points * 0.6 ? 'tag-ok' : 'tag-err'"
          >
            {{ item.selfScore === null ? '待自评' : `得 ${item.selfScore} 分` }}
          </span>
        </div>

        <div class="md-body" v-html="renderMarkdown(item.stem, item.courseId, item.chapterId)" />

        <div v-if="item.steps && item.steps.length" class="stack-xs">
          <div v-for="(s, si) in item.steps" :key="si" class="card-subtle md-body small">
            <strong v-html="renderInline(s.title, item.courseId, item.chapterId)" />
            <div v-html="renderMarkdown(s.content, item.courseId, item.chapterId)" />
          </div>
        </div>
        <div v-else-if="item.explanation || item.answer" class="card-subtle md-body small">
          <strong>答案与解析：</strong>
          <div
            v-html="
              renderMarkdown(
                item.explanation || (Array.isArray(item.answer) ? item.answer.join('；') : String(item.answer)),
                item.courseId,
                item.chapterId
              )
            "
          />
        </div>

        <div v-if="!['single', 'multi', 'judge', 'blank'].includes(item.type) && (!isFoundationPractice || item.selfScore === null)" class="row" style="gap: 6px; padding-top: 4px;">
          <button type="button" class="btn btn-danger btn-sm" style="flex: 1;" @click="setSubjectiveScore(item, 0)">
            不会 (0分)
          </button>
          <button type="button" class="btn btn-secondary btn-sm" style="flex: 1;" @click="setSubjectiveScore(item, 0.5)">
            做对一半
          </button>
          <button type="button" class="btn btn-primary btn-sm" style="flex: 1;" @click="setSubjectiveScore(item, 1)">
            全对 ({{ item.points }}分)
          </button>
        </div>
      </div>

      <button type="button" class="btn btn-primary btn-block" @click="buildPaper">再抽一套新卷</button>
    </template>

    <ImageLightbox :src="lightboxSrc" @close="lightboxSrc = ''" />
  </div>
</template>

<style scoped>
.drawer-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 6px;
}

.drawer-num {
  height: 38px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  font-size: 14px;
  font-weight: 600;
}

.drawer-num.done {
  background: var(--accent-soft);
  color: var(--accent);
}

.drawer-num.current {
  border: 2px solid var(--accent);
}

.opt-btn {
  width: 100%;
  min-height: 46px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  text-align: left;
  display: flex;
  align-items: center;
}

.opt-btn.selected {
  border-color: var(--accent);
  background: var(--accent-soft);
  font-weight: 600;
}

.exam-input {
  width: 100%;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-strong);
  background: var(--surface);
}

.exam-img {
  max-width: 100%;
  background: #FFFFFF;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 6px;
  cursor: zoom-in;
}
</style>
