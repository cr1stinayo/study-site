<script setup>
import { computed, onMounted, ref } from 'vue'
import { loadGlobalCatalog } from '../lib/content'
import { computeChapterMastery, getDaysLeft, getExamDate } from '../lib/storage'
import ProgressRing from '../components/ProgressRing.vue'

const catalog = ref([])
const loading = ref(true)

onMounted(async () => {
  catalog.value = await loadGlobalCatalog()
  loading.value = false
})

const items = computed(() =>
  catalog.value.map(({ meta, full }) => {
    const chapters = full?.chapters || []
    const mastery = chapters.length
      ? Math.round(
          chapters.reduce((s, ch) => s + computeChapterMastery(ch.questions, ch.cards), 0) /
            chapters.length
        )
      : 0
    const totalQ = chapters.reduce((s, ch) => s + ch.questions.length, 0)
    const totalC = chapters.reduce((s, ch) => s + ch.cards.length, 0)
    const examDate = getExamDate(meta)
    return {
      ...meta,
      chaptersCount: chapters.length,
      totalQ,
      totalC,
      mastery,
      daysLeft: getDaysLeft(examDate)
    }
  })
)
</script>

<template>
  <div class="stack-md">
    <header class="topbar">
      <h1 class="topbar-title" style="font-size: 20px;">全部课程</h1>
    </header>

    <div v-if="loading" class="card muted">加载中...</div>

    <div v-else class="card subjects">
      <div v-for="c in items" :key="c.id" class="subject">
        <router-link :to="'/c/'+c.id" class="entry">
          <ProgressRing :value="c.mastery" :size="44" :stroke="4" />
          <span>
            <strong>{{c.name}}</strong>
            <span class="small muted">{{c.chaptersCount}} 章 · {{c.totalQ}} 题 · {{c.totalC}} 张卡</span>
            <span class="small muted" v-if="c.daysLeft!==null && c.daysLeft>=0">{{c.daysLeft?'距考试 '+c.daysLeft+' 天':'今天考试'}}</span>
          </span>
        </router-link>
        <router-link class="test" :to="'/exam/'+c.id" :aria-label="c.name+'自测'">{{c.id==='advanced-math'?'模考':'自测'}}</router-link>
      </div>
    </div>
  </div>
</template>
<style scoped>
.subjects{padding-block:0}
.subject,.entry{display:flex;align-items:center;gap:12px}
.subject+.subject{border-top:1px solid var(--border)}
.entry{padding:18px 0;flex:1}
.entry>span{display:grid;gap:3px}
.test{font-weight:600;font-size:14px;color:var(--accent);padding:12px 6px}
</style>
