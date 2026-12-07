<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { loadGlobalCatalog } from '../lib/content'
import { renderInline } from '../lib/markdown'
import { removeWrongManually, store, toggleStar } from '../lib/storage'

const router = useRouter()
const loading = ref(true)
const allQuestions = ref([])
const coursesList = ref([])

const tab = ref('wrong') // 'wrong' | 'ever' | 'starred'
const filterCourse = ref('all')

onMounted(async () => {
  const catalog = await loadGlobalCatalog()
  coursesList.value = catalog.map((c) => c.meta)
  const list = []
  for (const { meta, full } of catalog) {
    for (const ch of full?.chapters || []) {
      for (const q of ch.questions) {
        list.push({ ...q, courseName: meta.name, chapterTitle: ch.title })
      }
    }
  }
  allQuestions.value = list
  loading.value = false
})

const filtered = computed(() => {
  return allQuestions.value.filter((q) => {
    if (filterCourse.value !== 'all' && q.courseId !== filterCourse.value) return false
    if (tab.value === 'wrong') return Boolean(store.wrong[q.id])
    if (tab.value === 'ever') return Boolean(store.answers[q.id]?.everWrong)
    if (tab.value === 'starred') return Boolean(store.answers[q.id]?.starred)
    return false
  })
})

function startPractice() {
  const query = { mode: tab.value === 'starred' ? 'starred' : 'wrong' }
  if (filterCourse.value !== 'all') query.course = filterCourse.value
  router.push({ path: '/quiz', query })
}
</script>

<template>
  <div class="stack-md">
    <header class="topbar">
      <h1 class="topbar-title" style="font-size: 20px;">错题与收藏</h1>
      <span class="tag tabular">共 {{ filtered.length }} 题</span>
    </header>

    <div class="tabs">
      <button type="button" class="tab-btn" :class="{ active: tab === 'wrong' }" @click="tab = 'wrong'">
        待攻克 ({{ Object.keys(store.wrong).length }})
      </button>
      <button type="button" class="tab-btn" :class="{ active: tab === 'ever' }" @click="tab = 'ever'">
        曾做错
      </button>
      <button type="button" class="tab-btn" :class="{ active: tab === 'starred' }" @click="tab = 'starred'">
        我的收藏
      </button>
    </div>

    <div class="row wrap" style="gap: 6px;">
      <button
        type="button"
        class="filter-chip"
        :class="{ active: filterCourse === 'all' }"
        @click="filterCourse = 'all'"
      >
        全部课程
      </button>
      <button
        v-for="c in coursesList"
        :key="c.id"
        type="button"
        class="filter-chip"
        :class="{ active: filterCourse === c.id }"
        @click="filterCourse = c.id"
      >
        {{ c.name }}
      </button>
    </div>

    <button
      v-if="filtered.length && tab !== 'ever'"
      type="button"
      class="btn btn-primary btn-block"
      @click="startPractice"
    >
      {{ tab === 'wrong' ? `一键重做当前错题 (${filtered.length})` : `刷收藏题 (${filtered.length})` }}
    </button>

    <div v-if="loading" class="card muted">加载中...</div>

    <div v-else-if="!filtered.length" class="card stack-xs" style="text-align: center; padding: 28px 16px;">
      <strong>{{ tab === 'wrong' ? '目前没有待攻克错题' : '这里还是空的' }}</strong>
      <div class="small muted">
        {{
          tab === 'wrong'
            ? '做错的题会自动收进这里，连续做对 2 次后自动移出。'
            : '刷题时做错或点击右上角收藏的题目会显示在这里。'
        }}
      </div>
    </div>

    <div v-else class="stack-sm">
      <article v-for="q in filtered" :key="q.id" class="card stack-xs">
        <div class="row-between wrap">
          <div class="row wrap" style="gap: 6px;">
            <span class="tag">{{ q.courseName }}</span>
            <span class="tag">{{ q.chapterTitle }}</span>
            <span v-if="store.wrong[q.id]" class="tag tag-err tabular">
              连对 {{ store.wrong[q.id].streak }}/2
            </span>
          </div>
          <button
            v-if="tab === 'wrong'"
            type="button"
            class="small"
            style="color: var(--ink-muted);"
            @click="removeWrongManually(q.id)"
          >
            移出
          </button>
          <button
            v-else-if="tab === 'starred'"
            type="button"
            class="small"
            style="color: var(--warn);"
            @click="toggleStar(q.id, q.courseId, q.chapterId)"
          >
            取消收藏
          </button>
        </div>

        <div class="md-body" v-html="renderInline(q.stem, q.courseId, q.chapterId)" />
      </article>
    </div>
  </div>
</template>

<style scoped>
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
