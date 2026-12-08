const cache = new Map()

function contentUrl(relPath) {
  const base = import.meta.env.BASE_URL || '/'
  return `${base}content/${relPath.replace(/^\//, '')}`
}

async function fetchJson(relPath, fallback = null) {
  const url = contentUrl(relPath)
  if (cache.has(url)) return cache.get(url)
  try {
    const res = await fetch(url)
    if (!res.ok) return fallback
    const data = await res.json()
    cache.set(url, data)
    return data
  } catch {
    return fallback
  }
}

async function fetchText(relPath, fallback = '') {
  const url = contentUrl(relPath)
  if (cache.has(url)) return cache.get(url)
  try {
    const res = await fetch(url)
    if (!res.ok) return fallback
    const text = await res.text()
    cache.set(url, text)
    return text
  } catch {
    return fallback
  }
}

export async function loadCourses() {
  return (await fetchJson('courses.json', [])) || []
}

export async function loadCourse(courseId) {
  return await fetchJson(`${courseId}/course.json`, null)
}

export async function loadChapterNotes(courseId, chapterId) {
  return await fetchText(`${courseId}/${chapterId}/notes.md`, '')
}

export async function loadChapterExamples(courseId, chapterId) {
  return await fetchJson(`${courseId}/${chapterId}/examples.json`)
}

export async function loadChapterQuestions(courseId, chapterId) {
  const list = (await fetchJson(`${courseId}/${chapterId}/questions.json`, [])) || []
  return list.map((q) => ({ ...q, courseId, chapterId }))
}

export async function loadChapterCards(courseId, chapterId) {
  const list = (await fetchJson(`${courseId}/${chapterId}/cards.json`, [])) || []
  return list.map((c) => ({ ...c, courseId, chapterId }))
}

export async function loadAllCourseData(courseId) {
  const course = await loadCourse(courseId)
  if (!course) return null
  const chapters = await Promise.all(
    (course.chapters || []).map(async (ch) => {
      const [questions, cards] = await Promise.all([
        loadChapterQuestions(courseId, ch.id),
        loadChapterCards(courseId, ch.id)
      ])
      return { ...ch, questions, cards }
    })
  )
  return { ...course, chapters }
}

export async function loadGlobalCatalog() {
  const courses = await loadCourses()
  const details = await Promise.all(
    courses.map(async (meta) => {
      const full = await loadAllCourseData(meta.id)
      return { meta, full }
    })
  )
  return details
}
