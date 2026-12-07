<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { loadGlobalCatalog } from '../lib/content'
import { computeChapterMastery, getDaysLeft, getExamDate, store } from '../lib/storage'
import { isCardDue, todayStr } from '../lib/srs'
import ProgressRing from '../components/ProgressRing.vue'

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
  return upcoming[0] || courseCards.value[0] || null
})

const totalDueCards = computed(() => courseCards.value.reduce((s, c) => s + c.dueC, 0))
const totalWrongCount = computed(() => Object.keys(store.wrong || {}).length)

function startTodayReview() {
  if (totalDueCards.value > 0) {
    router.push({ path: '/cards', query: { mode: 'due' } })
  } else if (totalWrongCount.value > 0) {
    router.push({ path: '/quiz', query: { mode: 'wrong' } })
  } else if (nearestExam.value) {
    router.push(`/c/${nearestExam.value.id}`)
  }
}
</script>

<template>
  <div class="stack-lg">
    <!-- Engineering Title-Block Exam Dashboard -->
    <section class="title-block" aria-label="备考看板">
      <div class="title-block-grid">
        <div class="title-block-cell">
          <div class="small muted">最近考试科目</div>
          <h1 class="exam-subject">{{ nearestExam ? nearestExam.name : '期末复习计划' }}</h1>
          <div class="small muted tabular" v-if="nearestExam && nearestExam.examDate">
            预计日期：{{ nearestExam.examDate }}
          </div>
        </div>
        <div class="title-block-countdown">
          <span class="small muted">距离开考</span>
          <div class="countdown-val tabular">
            <template v-if="nearestExam && nearestExam.daysLeft !== null">
              <span class="countdown-num">{{ Math.max(0, nearestExam.daysLeft) }}</span>
              <span class="countdown-unit">天</span>
            </template>
            <template v-else>--</template>
          </div>
        </div>
      </div>

      <div class="title-block-actions">
        <div class="review-metrics">
          <div class="metric-item">
            <span class="metric-num tabular">{{ totalDueCards }}</span>
            <span class="small muted">张待复习闪卡</span>
          </div>
          <div class="metric-divider" />
          <div class="metric-item">
            <span class="metric-num tabular" :style="{ color: totalWrongCount ? 'var(--err)' : 'var(--ok)' }">
              {{ totalWrongCount }}
            </span>
            <span class="small muted">道待攻克错题</span>
          </div>
        </div>

        <div class="row" style="gap: 8px;">
          <button type="button" class="btn btn-primary" style="flex: 1;" @click="startTodayReview">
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

    <!-- Course Mastery List -->
    <section class="stack-sm">
      <div class="row-between">
        <h2 class="section-title">本学期课程</h2>
        <router-link to="/courses" class="small" style="color: var(--accent); font-weight: 600;">
          全部课程与扩展说明
        </router-link>
      </div>

      <div v-if="loading" class="card muted">正在加载课程数据...</div>

      <div v-else class="stack-sm">
        <router-link
          v-for="course in courseCards"
          :key="course.id"
          :to="`/c/${course.id}`"
          class="card course-row"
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

          <ProgressRing :value="course.mastery" :color="course.color || 'var(--accent)'" :size="52" :stroke="5" />
        </router-link>
      </div>
    </section>

    <!-- Quick Study Shortcuts -->
    <section class="grid-two" v-if="courseCards.length">
      <button
        type="button"
        class="card shortcut-card"
        @click="router.push({ path: '/cards', query: { mode: 'all' } })"
      >
        <div class="shortcut-title">全部闪卡速览</div>
        <div class="small muted">公式与概念记忆卡片</div>
      </button>
      <button
        type="button"
        class="card shortcut-card"
        @click="router.push(`/exam/${nearestExam?.id || courseCards[0].id}`)"
      >
        <div class="shortcut-title">模拟考试测验</div>
        <div class="small muted">按题型抽卷与薄弱分析</div>
      </button>
    </section>
  </div>
</template>

<style scoped>
.exam-subject {
  margin: 4px 0 4px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
}

.countdown-val {
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.countdown-num {
  font-size: 34px;
  font-weight: 800;
  line-height: 1;
  color: var(--accent);
}

.countdown-unit {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink-secondary);
}

.review-metrics {
  display: flex;
  align-items: center;
  gap: 16px;
}

.metric-item {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.metric-num {
  font-size: 22px;
  font-weight: 700;
}

.metric-divider {
  width: 1px;
  height: 18px;
  background: var(--border);
}

.section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
}

.course-row {
  display: flex;
  align-items: center;
  gap: 14px;
  transition: border-color 120ms ease;
}

.course-row:hover {
  border-color: var(--accent);
}

.course-badge {
  width: 46px;
  height: 46px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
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
}

.grid-two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.shortcut-card {
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-height: 74px;
}

.shortcut-card:hover {
  border-color: var(--accent);
}

.shortcut-title {
  font-size: 15px;
  font-weight: 700;
}
</style>
