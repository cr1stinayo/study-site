<script setup>
import { computed, ref, watch } from 'vue'
import { renderMarkdown, renderInline, resolveAssetPath } from '../lib/markdown'
import { store, toggleStar } from '../lib/storage'

const props = defineProps({
  question: { type: Object, required: true },
  examMode: { type: Boolean, default: false },
  locked: { type: Boolean, default: false }
})

const emit = defineEmits(['answered', 'zoom-image'])

const selectedSingle = ref('')
const selectedMulti = ref([])
const selectedJudge = ref(null)
const blankInputs = ref([])
const userNoteInput = ref('')

const submitted = ref(false)
const selfResult = ref(null) // 'correct' | 'vague' | 'wrong'
const revealedSteps = ref(0)
const showShortAnswer = ref(false)
const feedbackBanner = ref('')

const qTypeLabel = computed(() => {
  const map = {
    single: '单选题',
    multi: '多选题',
    judge: '判断题',
    blank: '填空题',
    short: '简答题',
    calc: '计算题'
  }
  return map[props.question.type] || '练习题'
})

const isAiSource = computed(() => {
  const s = props.question.source || ''
  return s.includes('AI') || s.includes('待核对')
})

const isStarred = computed(() => Boolean(store.answers[props.question.id]?.starred))
const inWrongBook = computed(() => store.wrong[props.question.id] || null)

const imageUrl = computed(() => {
  if (!props.question.image) return ''
  return resolveAssetPath(props.question.image, props.question.courseId, props.question.chapterId)
})

function resetLocalState() {
  selectedSingle.value = ''
  selectedMulti.value = []
  selectedJudge.value = null
  const blankLen = Array.isArray(props.question.answer) ? props.question.answer.length : 1
  blankInputs.value = Array.from({ length: blankLen }, () => '')
  userNoteInput.value = ''
  submitted.value = false
  selfResult.value = null
  revealedSteps.value = 0
  showShortAnswer.value = false
  feedbackBanner.value = ''
}

watch(() => props.question.id, resetLocalState, { immediate: true })

function optionKey(opt, idx) {
  const m = String(opt).match(/^\s*([A-Z])[\.、\s]/)
  return m ? m[1] : String.fromCharCode(65 + idx)
}

function toggleMultiOpt(key) {
  if (submitted.value || props.locked) return
  if (selectedMulti.value.includes(key)) {
    selectedMulti.value = selectedMulti.value.filter((k) => k !== key)
  } else {
    selectedMulti.value = [...selectedMulti.value, key].sort()
  }
}

function normalizeBlank(str) {
  return String(str || '')
    .trim()
    .replace(/\s+/g, '')
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/，/g, ',')
    .toLowerCase()
}

function checkBlankCorrect() {
  const ans = Array.isArray(props.question.answer) ? props.question.answer : [props.question.answer]
  return ans.every((expected, i) => {
    const userVal = normalizeBlank(blankInputs.value[i])
    if (!userVal) return false
    if (Array.isArray(expected)) {
      return expected.some((cand) => normalizeBlank(cand) === userVal)
    }
    return normalizeBlank(expected) === userVal
  })
}

const canSubmitObjective = computed(() => {
  const t = props.question.type
  if (t === 'single') return Boolean(selectedSingle.value)
  if (t === 'multi') return selectedMulti.value.length > 0
  if (t === 'judge') return selectedJudge.value !== null
  if (t === 'blank') return blankInputs.value.some((v) => v.trim().length > 0)
  return false
})

const isObjectiveCorrect = computed(() => {
  if (!submitted.value) return false
  const t = props.question.type
  if (t === 'single') return selectedSingle.value === props.question.answer
  if (t === 'multi') {
    const expected = [...(props.question.answer || [])].sort().join(',')
    return [...selectedMulti.value].sort().join(',') === expected
  }
  if (t === 'judge') return selectedJudge.value === props.question.answer
  if (t === 'blank') return checkBlankCorrect()
  return selfResult.value === 'correct'
})

function submitObjective() {
  if (!canSubmitObjective.value || submitted.value) return
  submitted.value = true
  const ok = isObjectiveCorrect.value
  emit('answered', {
    question: props.question,
    status: ok ? 'correct' : 'wrong',
    setBanner: (msg) => (feedbackBanner.value = msg)
  })
}

function submitSelfGrade(status) {
  if (submitted.value) return
  submitted.value = true
  selfResult.value = status
  emit('answered', {
    question: props.question,
    status,
    setBanner: (msg) => (feedbackBanner.value = msg)
  })
}

function revealNextStep() {
  const total = (props.question.steps || []).length
  if (revealedSteps.value < total) {
    revealedSteps.value += 1
  }
}

function revealAllSteps() {
  revealedSteps.value = (props.question.steps || []).length
  showShortAnswer.value = true
}

function formatBlankExpected(item) {
  return Array.isArray(item) ? item.join(' / ') : String(item)
}

function handleStar() {
  toggleStar(props.question.id, props.question.courseId, props.question.chapterId)
}
</script>

<template>
  <article class="card q-card">
    <header class="q-meta row-between wrap">
      <div class="row wrap" style="gap: 6px;">
        <span class="tag tag-accent">{{ qTypeLabel }}</span>
        <span v-if="question.outlineRef" class="tag">{{ question.outlineRef }}</span>
        <span v-if="question.source" class="tag" :class="isAiSource ? 'tag-warn' : ''">
          {{ question.source }}
        </span>
        <span v-if="inWrongBook" class="tag tag-err tabular">
          错题巩固 {{ inWrongBook.streak }}/2
        </span>
      </div>
      <button
        type="button"
        class="star-btn"
        :class="{ starred: isStarred }"
        @click="handleStar"
        :aria-label="isStarred ? '取消收藏' : '收藏题目'"
      >
        {{ isStarred ? '★ 已收藏' : '☆ 收藏' }}
      </button>
    </header>

    <div class="q-stem md-body" v-html="renderMarkdown(question.stem, question.courseId, question.chapterId)" />

    <div v-if="imageUrl" class="q-img-wrap">
      <img :src="imageUrl" alt="题目配图" class="q-img" @click="$emit('zoom-image', imageUrl)" />
      <div class="small muted" style="text-align: center; margin-top: 4px;">点击图片放大</div>
    </div>

    <!-- Single / Multi Options -->
    <div v-if="question.type === 'single' || question.type === 'multi'" class="q-options stack-xs">
      <button
        v-for="(opt, idx) in question.options"
        :key="idx"
        type="button"
        class="option-btn"
        :class="{
          selected:
            question.type === 'single'
              ? selectedSingle === optionKey(opt, idx)
              : selectedMulti.includes(optionKey(opt, idx)),
          correct:
            submitted &&
            !examMode &&
            (question.type === 'single'
              ? optionKey(opt, idx) === question.answer
              : (question.answer || []).includes(optionKey(opt, idx))),
          wrong:
            submitted &&
            !examMode &&
            (question.type === 'single'
              ? selectedSingle === optionKey(opt, idx) && optionKey(opt, idx) !== question.answer
              : selectedMulti.includes(optionKey(opt, idx)) &&
                !(question.answer || []).includes(optionKey(opt, idx)))
        }"
        @click="
          question.type === 'single'
            ? !submitted && !locked && (selectedSingle = optionKey(opt, idx))
            : toggleMultiOpt(optionKey(opt, idx))
        "
      >
        <span class="option-text" v-html="renderInline(opt, question.courseId, question.chapterId)" />
      </button>
    </div>

    <!-- Judge -->
    <div v-else-if="question.type === 'judge'" class="q-judge">
      <button
        type="button"
        class="option-btn judge-btn"
        :class="{
          selected: selectedJudge === true,
          correct: submitted && !examMode && question.answer === true,
          wrong: submitted && !examMode && selectedJudge === true && question.answer !== true
        }"
        @click="!submitted && !locked && (selectedJudge = true)"
      >
        正确（√）
      </button>
      <button
        type="button"
        class="option-btn judge-btn"
        :class="{
          selected: selectedJudge === false,
          correct: submitted && !examMode && question.answer === false,
          wrong: submitted && !examMode && selectedJudge === false && question.answer !== false
        }"
        @click="!submitted && !locked && (selectedJudge = false)"
      >
        错误（×）
      </button>
    </div>

    <!-- Blank -->
    <div v-else-if="question.type === 'blank'" class="stack-xs">
      <div v-for="(val, i) in blankInputs" :key="i" class="blank-row">
        <label class="small muted tabular" :for="`blank-${question.id}-${i}`">第 {{ i + 1 }} 空</label>
        <input
          :id="`blank-${question.id}-${i}`"
          v-model="blankInputs[i]"
          type="text"
          class="blank-input"
          :disabled="submitted || locked"
          placeholder="输入答案..."
          @keyup.enter="submitObjective"
        />
      </div>
      <div v-if="submitted && !examMode" class="card-subtle small">
        <strong>参考答案：</strong>
        <span v-for="(item, idx) in (Array.isArray(question.answer) ? question.answer : [question.answer])" :key="idx">
          ({{ idx + 1 }}) {{ formatBlankExpected(item) }}&nbsp;
        </span>
      </div>
    </div>

    <!-- Short / Calc -->
    <div v-else class="stack-sm">
      <textarea
        v-if="!submitted"
        v-model="userNoteInput"
        class="scratch-area"
        rows="2"
        placeholder="可在此记下关键式子或思路草稿（也可直接在草稿纸上算）..."
      />

      <!-- Calc steps progressive reveal -->
      <div v-if="question.type === 'calc' && (question.steps || []).length" class="stack-xs">
        <div
          v-for="(step, idx) in question.steps.slice(0, revealedSteps)"
          :key="idx"
          class="step-card"
        >
          <div class="step-title" v-html="renderInline(step.title, question.courseId, question.chapterId)" />
          <div class="md-body" v-html="renderMarkdown(step.content, question.courseId, question.chapterId)" />
        </div>

        <div class="row" v-if="revealedSteps < question.steps.length">
          <button type="button" class="btn btn-soft btn-block" @click="revealNextStep">
            查看下一步解析（{{ revealedSteps + 1 }}/{{ question.steps.length }}）
          </button>
          <button type="button" class="btn btn-secondary" style="white-space: nowrap;" @click="revealAllSteps">
            全展开
          </button>
        </div>
      </div>

      <!-- Short answer reveal -->
      <div v-else-if="question.type === 'short'">
        <button v-if="!showShortAnswer" type="button" class="btn btn-soft btn-block" @click="showShortAnswer = true">
          查看参考答案
        </button>
        <div v-else class="step-card">
          <div class="step-title">参考答案</div>
          <div class="md-body" v-html="renderMarkdown(question.answer, question.courseId, question.chapterId)" />
        </div>
      </div>

      <!-- Self grading buttons after answer is visible -->
      <div
        v-if="
          !submitted &&
          !examMode &&
          ((question.type === 'short' && showShortAnswer) ||
            (question.type === 'calc' && (revealedSteps > 0 || !(question.steps || []).length)))
        "
        class="self-grade-wrap"
      >
        <div class="small muted" style="margin-bottom: 6px;">对照解答后，自己评估掌握情况：</div>
        <div class="self-grade-grid">
          <button type="button" class="btn btn-danger" @click="submitSelfGrade('wrong')">不会（记错题）</button>
          <button type="button" class="btn btn-secondary" @click="submitSelfGrade('vague')">模糊（需巩固）</button>
          <button type="button" class="btn btn-primary" @click="submitSelfGrade('correct')">会了</button>
        </div>
      </div>
    </div>

    <!-- Submit button for objective questions -->
    <div v-if="!submitted && !examMode && ['single', 'multi', 'judge', 'blank'].includes(question.type)" class="q-submit">
      <button
        type="button"
        class="btn btn-primary btn-block"
        :disabled="!canSubmitObjective"
        @click="submitObjective"
      >
        提交答案
      </button>
    </div>

    <!-- Explanation & Feedback -->
    <div v-if="submitted && !examMode" class="q-feedback stack-xs">
      <div
        class="result-pill"
        :class="
          isObjectiveCorrect || selfResult === 'correct'
            ? 'pill-ok'
            : selfResult === 'vague'
              ? 'pill-warn'
              : 'pill-err'
        "
      >
        <span v-if="['single', 'multi', 'judge', 'blank'].includes(question.type)">
          {{ isObjectiveCorrect ? '回答正确' : '回答有误' }}
        </span>
        <span v-else>
          {{
            selfResult === 'correct'
              ? '已标记：会了'
              : selfResult === 'vague'
                ? '已标记：模糊（已纳入错题巩固）'
                : '已标记：不会（已加入错题本）'
          }}
        </span>
        <span v-if="feedbackBanner" class="small" style="margin-left: 8px; opacity: 0.9;">· {{ feedbackBanner }}</span>
      </div>

      <div v-if="question.explanation" class="card-subtle md-body">
        <div class="small" style="font-weight: 700; margin-bottom: 4px; color: var(--ink-secondary);">解析与要点</div>
        <div v-html="renderMarkdown(question.explanation, question.courseId, question.chapterId)" />
      </div>
    </div>
  </article>
</template>

<style scoped>
.q-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.star-btn {
  min-height: 32px;
  padding: 0 10px;
  border-radius: var(--radius-sm);
  font-size: 13px;
  color: var(--ink-secondary);
  border: 1px solid var(--border);
}

.star-btn.starred {
  background: var(--warn-soft);
  color: var(--warn);
  border-color: transparent;
  font-weight: 600;
}

.q-stem {
  font-size: 16px;
  font-weight: 500;
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.q-img-wrap {
  background: #FFFFFF;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 8px;
}

.q-img {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 0 auto;
  cursor: zoom-in;
}

.option-btn {
  width: 100%;
  min-height: 48px;
  padding: 11px 14px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  text-align: left;
  display: flex;
  align-items: center;
  transition: border-color 120ms ease, background-color 120ms ease;
}

.option-btn.selected {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.option-btn.correct {
  border-color: var(--ok);
  background: var(--ok-soft);
}

.option-btn.wrong {
  border-color: var(--err);
  background: var(--err-soft);
}

.q-judge {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.judge-btn {
  justify-content: center;
  font-weight: 600;
}

.blank-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.blank-input,
.scratch-area {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  background: var(--surface);
  color: var(--ink);
  font-size: 15px;
}

.step-card {
  border: 1px solid var(--border);
  border-left: 3px solid var(--accent);
  border-radius: var(--radius-sm);
  padding: 10px 12px;
  background: var(--surface-subtle);
}

.step-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--accent);
  margin-bottom: 4px;
}

.self-grade-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.self-grade-grid .btn {
  padding: 0 8px;
  font-size: 13px;
}

.result-pill {
  padding: 10px 12px;
  border-radius: var(--radius-md);
  font-weight: 600;
  font-size: 14px;
}

.pill-ok {
  background: var(--ok-soft);
  color: var(--ok);
}

.pill-warn {
  background: var(--warn-soft);
  color: var(--warn);
}

.pill-err {
  background: var(--err-soft);
  color: var(--err);
}
</style>
