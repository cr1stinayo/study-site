<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { loadGlobalCatalog } from '../lib/content'
import { computeChapterMastery, getDaysLeft, getExamDate, store } from '../lib/storage'
import { isCardDue, todayStr } from '../lib/srs'
import ProgressRing from '../components/ProgressRing.vue'
import ThemePicker from '../components/ThemePicker.vue'

const router = useRouter()
const loading = ref(true)
const catalog = ref([])

onMounted(async () => {
  catalog.value = await loadGlobalCatalog()
  loading.value = false
})

const courseCards = computed(() => {
  const today = todayStr()
  return catalog.value.map(({ meta, full }) => {
    const chapters = full?.chapters || []
    let totalQ = 0
    let totalC = 0
    let dueC = 0
    let masterySum = 0

    for (const ch of chapters) {
      totalQ += ch.questions.length
      totalC += ch.cards.length
      dueC += ch.cards.filter((c) => isCardDue(store.cards[c.id], today)).length
      masterySum += computeChapterMastery(ch.questions, ch.cards)
    }

    const mastery = chapters.length ? Math.round(masterySum / chapters.length) : 0
    const examDate = getExamDate(meta)
    const daysLeft = getDaysLeft(examDate)

    return {
      ...meta,
      chapterCount: chapters.length,
      totalQ,
      totalC,
      dueC,
      mastery,
      examDate,
      daysLeft
    }
  })
})

const nearestExam = computed(() => {
  const upcoming = courseCards.value
    .filter((c) => c.daysLeft !== null && c.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft)
  return upcoming[0] || null
})

const totalDueCards = computed(() => courseCards.value.reduce((s, c) => s + c.dueC, 0))
const totalWrongCount = computed(() => Object.keys(store.wrong || {}).length)

function startTodayReview() {
  if (totalDueCards.value > 0) {
    router.push({ path: '/cards', query: { mode: 'due' } })
  } else if (totalWrongCount.value > 0) {
    router.push({ path: '/quiz', query: { mode: 'wrong' } })
  } else {
    const suggestedCourse = nearestExam.value || courseCards.value[0]
    router.push(suggestedCourse ? `/c/${suggestedCourse.id}` : '/courses')
  }
}
</script>

<template>
  <div class="home-dashboard">
    <header class="home-header">
      <h1>土木期末复习站</h1>
      <ThemePicker />
    </header>

    <section class="study-panel card" aria-label="备考看板">
      <div class="exam-overview">
        <div class="stack-xs">
          <span class="small muted">{{ nearestExam ? '下一场考试' : '备考计划' }}</span>
          <h2 class="exam-subject">{{ nearestExam?.name || (loading ? '正在加载…' : '暂无待考科目') }}</h2>
          <time v-if="nearestExam" :datetime="nearestExam.examDate" class="small muted tabular">
            {{ nearestExam.examDate }}
          </time>
        </div>
        <p v-if="nearestExam" class="countdown-val tabular" aria-label="距离开考">
          <span class="countdown-num">{{ nearestExam.daysLeft }}</span>
          <span class="countdown-unit">天</span>
        </p>
      </div>

      <div class="study-actions stack-md">
        <dl class="review-metrics">
          <div>
            <dt>待复习闪卡</dt>
            <dd class="tabular">{{ loading ? '—' : totalDueCards }}</dd>
          </div>
          <div>
            <dt>待攻克错题</dt>
            <dd class="tabular">{{ totalWrongCount }}</dd>
          </div>
        </dl>

        <div class="row" style="gap: 8px;">
          <button type="button" class="btn btn-primary" style="flex: 1;" :disabled="loading" @click="startTodayReview">
            {{
              totalDueCards > 0
                ? '开始今日复习'
                : totalWrongCount > 0
                  ? '重做错题'
                  : '进入课程复习'
            }}
          </button>
          <button
            v-if="totalDueCards > 0 && totalWrongCount > 0"
            type="button"
            class="btn btn-secondary"
            @click="router.push({ path: '/quiz', query: { mode: 'wrong' } })"
          >
            先刷错题
          </button>
        </div>
      </div>
    </section>

    <section class="course-panel stack-md">
      <div class="row-between">
        <h2 class="section-title">本学期课程</h2>
        <router-link to="/courses" class="course-link small">查看全部</router-link>
      </div>

      <div v-if="loading" class="card muted">正在加载课程数据...</div>

      <div v-else class="card course-list">
        <router-link
          v-for="course in courseCards"
          :key="course.id"
          :to="`/c/${course.id}`"
          class="course-row"
        >
          <div class="course-badge" :style="{ backgroundColor: `${course.color}18`, color: course.color }">
            <span>{{ course.icon || '📘' }}</span>
          </div>

          <div class="course-main">
            <div class="row-between">
              <strong class="course-name">{{ course.name }}</strong>
              <span v-if="course.daysLeft !== null" class="tag tabular">
                {{ course.daysLeft >= 0 ? `剩 ${course.daysLeft} 天` : '已过考试日' }}
              </span>
            </div>
            <div class="small muted tabular">
              {{ course.chapterCount }} 章 · {{ course.totalQ }} 题 · {{ course.totalC }} 张闪卡
            </div>
          </div>

          <ProgressRing :value="course.mastery" :size="46" :stroke="4" />
        </router-link>
      </div>
    </section>

    <section class="study-shortcuts" v-if="courseCards.length" aria-label="学习工具">
      <button
        type="button"
        class="shortcut-card"
        @click="router.push({ path: '/cards', query: { mode: 'all' } })"
      >
        <div class="shortcut-title">全部闪卡速览</div>
        <span aria-hidden="true">›</span>
      </button>
      <button
        type="button"
        class="shortcut-card"
        @click="router.push(`/exam/${nearestExam?.id || courseCards[0].id}`)"
      >
        <div class="shortcut-title">模拟考试测验</div>
        <span aria-hidden="true">›</span>
      </button>
    </section>
  </div>
</template>

<style scoped>
.home-dashboard {
  display: grid;
  grid-template-areas: 'header' 'study' 'courses' 'shortcuts';
  gap: clamp(16px, 3vw, 28px);
}

.home-header {
  grid-area: header;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
}

.home-header h1 {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(26px, 3.75vw, 43px);
  font-weight: 700;
  line-height: 1.22;
  letter-spacing: 0.025em;
}

.study-panel {
  grid-area: study;
  padding: 0;
  overflow: hidden;
}

.exam-overview {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 8px;
  min-height: 145px;
  padding: clamp(18px, 3vw, 28px);
  color: var(--ink);
  background: var(--hero-background);
  border-bottom: 1px solid var(--border);
}

.exam-subject {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(21px, 3vw, 29px);
  font-weight: 700;
  line-height: 1.35;
}

.countdown-val {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin: 0;
  white-space: nowrap;
}

.countdown-num {
  font-family: var(--font-display-numeric);
  font-size: clamp(42px, 6vw, 64px);
  font-weight: 600;
  line-height: 1;
  color: var(--accent);
}

.countdown-unit {
  font-size: 14px;
  color: var(--ink-secondary);
}

.study-actions {
  padding: clamp(16px, 3vw, 24px);
}

.review-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin: 0;
}

.review-metrics > div + div {
  border-inline-start: 1px solid var(--border);
  padding-inline-start: 18px;
}

.review-metrics dt {
  color: var(--ink-secondary);
  font-size: 13px;
}

.review-metrics dd {
  margin: 2px 0 0;
  font-size: 23px;
  font-weight: 650;
  line-height: 1.2;
}

.course-panel {
  grid-area: courses;
  min-width: 0;
}

.section-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
}

.course-link {
  color: var(--accent);
  font-weight: 650;
  white-space: nowrap;
}

.course-link:hover {
  text-decoration: underline;
}

.course-list {
  padding: 0 5px;
}

.course-row {
  display: flex;
  align-items: center;
  gap: clamp(8px, 1.5vw, 14px);
  padding: 12px clamp(7px, 2vw, 16px);
  border-radius: var(--radius-md);
}

.course-row + .course-row {
  border-top: 1px solid var(--border);
  border-start-start-radius: 0;
  border-start-end-radius: 0;
}

.course-row:hover {
  background: var(--surface-subtle);
}

.course-badge {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.course-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.course-name {
  font-size: 16px;
  line-height: 1.35;
}

.course-main .row-between {
  flex-wrap: wrap;
  gap: 3px 8px;
}

.study-shortcuts {
  grid-area: shortcuts;
  display: grid;
  align-content: start;
}

.shortcut-card {
  text-align: left;
  display: flex;
  min-height: 50px;
  justify-content: space-between;
  align-items: center;
  padding-inline: 12px;
  border-block-end: 1px solid var(--border);
  color: var(--ink-secondary);
}

.shortcut-card:hover {
  color: var(--accent);
}

.shortcut-title {
  font-size: 15px;
  font-weight: 600;
}

@media (min-width: 820px) {
  .home-dashboard {
    grid-template-areas: 'header header' 'study courses' 'shortcuts courses';
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    align-items: start;
  }

  .home-header {
    margin-block-end: 12px;
  }
}
</style>
