<script setup>
import { computed, watch, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loadAllCourseData, loadCourses } from '../lib/content'
import { computeChapterMastery, getDaysLeft, getExamDate, hasAnsweredQuestion, store } from '../lib/storage'
import { isCardDue, todayStr } from '../lib/srs'
import { lessons } from '../lib/mechanics'
import CourseReview from '../components/CourseReview.vue'

const route = useRoute()
const router = useRouter()
const courseId = computed(() => route.params.courseId)

const lastLesson = ref(1)
const passed = ref([])
const started = ref(false)
try {
  passed.value=lessons.map((_,j)=>localStorage.getItem('sm:pass:'+j)==='yes')
  started.value=!!localStorage.getItem('sm:last')
  const n = Number(localStorage.getItem('sm:last'))
  if (Number.isInteger(n) && n >= 1 && n <= 7) lastLesson.value = n
} catch { /* First lesson is available without storage. */ }
const loading = ref(true)
const courseData = ref(null)
const courseMeta = ref(null)

watch(courseId, async id => {
  loading.value=true
  const [list, full] = await Promise.all([loadCourses(), loadAllCourseData(courseId.value)])
  if (courseId.value!==id) return
  courseMeta.value = list.find((c) => c.id === courseId.value) || null
  courseData.value = full
  loading.value = false
}, {immediate:true})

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

const review = computed(() => courseData.value?.review)
const mechanics = computed(()=>courseId.value==='structural-mechanics')
const tabs = computed(()=>[
  ...(mechanics.value ? [['guide','七讲速学']] : []),
  ['notes',mechanics.value?'讲义':'章节'],
  ['practice','练题']
])
const active = computed(()=>tabs.value.find(([key])=>key===route.query.tab)?.[0] || tabs.value[0][0])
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
      <span v-if="daysLeft !== null && daysLeft>=0" class="tag tag-accent tabular">剩 {{ Math.max(0, daysLeft) }} 天</span>
    </header>

    <div v-if="loading" class="card muted">正在加载课程章节...</div>

    <template v-else-if="courseData">
      <nav class="tabs" aria-label="课程内容">
        <router-link v-for="[key,label] in tabs" :key="key" class="tab-btn" :class="{active:active===key}"
          :aria-current="active===key?'page':undefined" :to="{path:route.path,query:{tab:key}}" replace>{{label}}</router-link>
      </nav>
      <template v-if="active==='guide'">
        <section class="fast">
          <div class="small muted">{{started?'上次学到':'从这里开始'}} · 第 {{lastLesson}} 讲</div>
          <h2>{{lessons[lastLesson-1].title}}</h2>
          <router-link class="btn btn-primary" :to="'/mechanics/'+lastLesson">{{started?'继续学习':'开始第一讲'}}</router-link>
        </section>
        <div class="row-between">
          <h2 class="section-title">七讲目录</h2>
          <span class="small muted">随堂题答对 {{passed.filter(Boolean).length}} / 7</span>
        </div>
        <div class="card index">
          <router-link v-for="(l,j) in lessons" :key="l.title" class="lesson" :to="'/mechanics/'+(j+1)">
            <span class="number">0{{j+1}}</span>
            <strong>{{l.short}}</strong>
            <span class="state">{{passed[j]?'✓ 已答对':j+1===lastLesson && started?'上次学习':'›'}}</span>
          </router-link>
        </div>
        <CourseReview v-if="review" :course-id="courseId" :review="review" plan/>
      </template>
      <template v-else-if="active==='practice'">
        <CourseReview v-if="review" :course-id="courseId" :review="review"/>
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
        <details v-if="review" class="practice-chapters">
          <summary>按章节练习</summary>
          <div class="card index">
            <router-link v-for="ch in chapterRows.filter(c=>!c.supplementary)" :key="ch.id" class="lesson"
              :to="{path:'/c/'+courseId+'/'+ch.id,query:{tab:'quiz'}}">
              <strong>{{ch.title}}</strong><span class="state">{{ch.doneQ}}/{{ch.questions.length}} ›</span>
            </router-link>
          </div>
        </details>
        <div v-else class="card index">
          <div v-for="ch in chapterRows" :key="ch.id" class="chapter">
            <router-link :to="{path:'/c/'+courseId+'/'+ch.id,query:{tab:'quiz'}}" class="chapter-main">
              <strong>{{ch.title}}</strong>
              <span class="small muted">已做 {{ch.doneQ}}/{{ch.questions.length}} 题 · 待复习 {{ch.dueC}} 张卡</span>
            </router-link>
            <router-link v-if="ch.wrongQ" class="example" :to="{path:'/quiz',query:{course:courseId,chapter:ch.id,mode:'wrong'}}">错题 {{ch.wrongQ}}</router-link>
            <span v-else class="state">›</span>
          </div>
        </div>
      </template>
      <template v-else>
        <details class="exam-info">
          <summary>考试范围与章节重点</summary>
          <p v-if="courseData.examInfo" class="small muted">{{courseData.examInfo}}</p>
          <p v-for="ch in chapterRows" :key="ch.id" class="small">
            <strong>{{ch.title}} · {{ch.priority>=3?'重点':ch.priority===1?'备查':'常规'}}</strong>
            <br>{{ch.subtitle}}
          </p>
        </details>
      <component
        :is="group.supplementary ? 'details' : 'section'"
        v-for="group in chapterGroups"
        :key="group.title"
        :class="group.supplementary ? 'card supplementary' : 'stack-sm'"
      >
        <summary v-if="group.supplementary">{{ group.title }}</summary>
        <h2 v-else class="section-title">{{ group.title }}</h2>
        <div class="index" :class="group.supplementary?'supplementary-body':'card'">
          <p v-if="group.supplementary" class="small muted">第 11–12 章供拓展。考核范围以任课老师通知为准。</p>
          <div v-for="ch in group.chapters" :key="ch.id" class="chapter">
            <router-link :to="'/c/'+courseId+'/'+ch.id" class="chapter-main">
              <strong>{{ch.title}}</strong>
              <span class="small muted">已做 {{ch.doneQ}}/{{ch.questions.length}} 题 · 掌握 {{ch.mastery}}% <span v-if="ch.wrongQ"> · 错 {{ch.wrongQ}} 题</span></span>
            </router-link>
            <router-link v-if="ch.exampleCount" class="example" :to="{path:'/c/'+courseId+'/'+ch.id,query:{tab:'examples'}}">例题 {{ch.exampleCount}}</router-link>
            <span v-else class="state" aria-hidden="true">›</span>
          </div>
        </div>
      </component>
      </template>
    </template>

    <div v-else class="card muted">未找到该课程数据。</div>
  </div>
</template>

<style scoped>
.tab-btn{display:grid;place-items:center}
.fast{background:var(--accent-soft);border-radius:18px;padding:20px}
.fast h2{font-size:21px;margin:6px 0 16px}
.section-title{margin:0;font-size:16px}
.index{padding-block:0}
.lesson,.chapter{display:flex;align-items:center;gap:12px;font-size:15px}
.lesson{min-height:54px}
.number,.state,.example{color:var(--accent);font-size:14px;font-weight:600;flex-shrink:0}
.state{margin-left:auto}
.number{font-family:var(--font-display-numeric);font-size:18px}
.chapter-main{display:grid;flex:1;gap:5px;padding:16px 0}
.example{padding:10px 0}
.lesson+.lesson,.chapter+.chapter{border-top:1px solid var(--border)}
.action-grid{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:6px}
.action-grid .btn{padding:6px;font-size:14px}
summary{font-size:14px;cursor:pointer;color:var(--accent);padding:6px 0;font-weight:600}
</style>
