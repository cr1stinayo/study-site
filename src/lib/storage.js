import { reactive, watch } from 'vue'

const STORAGE_KEY = 'studysite:v1'

function createDefaultState() {
  return {
    version: 1,
    settings: {
      theme: 'auto', // 'auto' | 'light' | 'dark'
      examDates: {}
    },
    answers: {}, // { [qId]: { last: boolean, history: boolean[], starred: boolean, everWrong: boolean, courseId, chapterId } }
    wrong: {},   // { [qId]: { streak: number, courseId, chapterId, addedAt: string } }
    cards: {},   // { [cId]: { interval: number, ease: number, due: string, reps: number } }
    exams: []    // recent exam summaries
  }
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultState()
    const parsed = JSON.parse(raw)
    const def = createDefaultState()
    return {
      version: 1,
      settings: { ...def.settings, ...(parsed.settings || {}) },
      answers: parsed.answers || {},
      wrong: parsed.wrong || {},
      cards: parsed.cards || {},
      exams: Array.isArray(parsed.exams) ? parsed.exams : []
    }
  } catch {
    return createDefaultState()
  }
}

export const store = reactive(loadInitialState())

watch(
  store,
  (val) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
    } catch {
      // ignore quota errors
    }
  },
  { deep: true }
)

export function applyTheme(themePref = store.settings.theme) {
  const dark = themePref === 'dark' || (themePref === 'auto' && window.matchMedia?.('(prefers-color-scheme: dark)').matches)
  const effective = dark ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', effective)
  const metaTheme = document.querySelector('meta[name="theme-color"]')
  if (metaTheme) {
    metaTheme.setAttribute('content', dark ? '#0B1723' : '#F4F8F2')
  }
}

export function getExamDate(course) {
  if (!course) return ''
  return store.settings.examDates[course.id] || course.examDate || ''
}

export function getDaysLeft(dateStr) {
  if (!dateStr) return null
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const target = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(target.getTime())) return null
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

/**
 * Record an answer result for a question.
 * status: 'correct' | 'wrong' | 'vague'
 * Returns { addedToWrong, removedFromWrong, wrongStreak }
 */
export function recordAnswer(questionId, status, courseId = '', chapterId = '') {
  const isCorrect = status === 'correct'
  const prev = store.answers[questionId] || {
    last: isCorrect,
    history: [],
    starred: false,
    everWrong: false,
    courseId,
    chapterId
  }

  prev.last = isCorrect
  prev.history = [...(prev.history || []).slice(-19), isCorrect]
  if (courseId) prev.courseId = courseId
  if (chapterId) prev.chapterId = chapterId

  let addedToWrong = false
  let removedFromWrong = false
  let wrongStreak = 0

  if (status === 'wrong') {
    prev.everWrong = true
    if (!store.wrong[questionId]) {
      addedToWrong = true
    }
    store.wrong[questionId] = {
      streak: 0,
      courseId: prev.courseId || courseId,
      chapterId: prev.chapterId || chapterId,
      addedAt: new Date().toISOString().slice(0, 10)
    }
  } else if (status === 'vague') {
    prev.everWrong = true
    if (!store.wrong[questionId]) {
      addedToWrong = true
    }
    store.wrong[questionId] = {
      streak: 0,
      courseId: prev.courseId || courseId,
      chapterId: prev.chapterId || chapterId,
      addedAt: new Date().toISOString().slice(0, 10)
    }
  } else if (isCorrect && store.wrong[questionId]) {
    store.wrong[questionId].streak = (store.wrong[questionId].streak || 0) + 1
    wrongStreak = store.wrong[questionId].streak
    if (wrongStreak >= 2) {
      delete store.wrong[questionId]
      removedFromWrong = true
    }
  }

  store.answers[questionId] = prev
  return { addedToWrong, removedFromWrong, wrongStreak }
}

export function toggleStar(questionId, courseId = '', chapterId = '') {
  const prev = store.answers[questionId] || {
    last: null,
    history: [],
    starred: false,
    everWrong: false,
    courseId,
    chapterId
  }
  prev.starred = !prev.starred
  store.answers[questionId] = prev
  return prev.starred
}

export function hasAnsweredQuestion(questionId) {
  return typeof store.answers[questionId]?.last === 'boolean'
}

export function removeWrongManually(questionId) {
  delete store.wrong[questionId]
}

export function recordExamResult(summary) {
  store.exams = [summary, ...(store.exams || [])].slice(0, 20)
}

/**
 * Chapter mastery formula (Plan 8.3):
 * 0.6 * chapter question accuracy (latest answer, unanswered counts as 0)
 * + 0.4 * ratio of flashcards with interval >= 3 days
 */
export function computeChapterMastery(questions = [], cards = []) {
  const qCount = questions.length
  const cCount = cards.length
  if (qCount === 0 && cCount === 0) return 0

  let qRatio = 0
  if (qCount > 0) {
    let correctCount = 0
    for (const q of questions) {
      if (store.answers[q.id]?.last === true) correctCount++
    }
    qRatio = correctCount / qCount
  }

  let cRatio = 0
  if (cCount > 0) {
    let masteredCards = 0
    for (const c of cards) {
      if ((store.cards[c.id]?.interval || 0) >= 3) masteredCards++
    }
    cRatio = masteredCards / cCount
  }

  if (qCount > 0 && cCount > 0) {
    return Math.round((0.6 * qRatio + 0.4 * cRatio) * 100)
  }
  return Math.round((qCount > 0 ? qRatio : cRatio) * 100)
}

export function exportProgressJson() {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      data: store
    },
    null,
    2
  )
}

export function importProgressJson(text) {
  const parsed = JSON.parse(text)
  const payload = parsed?.data ? parsed.data : parsed
  if (!payload || typeof payload !== 'object' || !('answers' in payload) || !('cards' in payload)) {
    throw new Error('文件格式无效，缺少学习记录字段')
  }
  const def = createDefaultState()
  store.settings = { ...def.settings, ...(payload.settings || {}) }
  store.answers = payload.answers || {}
  store.wrong = payload.wrong || {}
  store.cards = payload.cards || {}
  store.exams = Array.isArray(payload.exams) ? payload.exams : []
  applyTheme(store.settings.theme)
}

export function resetProgress() {
  const def = createDefaultState()
  store.settings = def.settings
  store.answers = def.answers
  store.wrong = def.wrong
  store.cards = def.cards
  store.exams = def.exams
  applyTheme('auto')
}
