<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loadChapterExamples } from '../lib/content'
import { renderMarkdown, resolveAssetPath } from '../lib/markdown'
import ImageLightbox from './ImageLightbox.vue'

const props = defineProps({
  courseId: { type: String, required: true },
  chapterId: { type: String, required: true }
})

const route = useRoute()
const router = useRouter()
const examples = ref([])
const loading = ref(true)
const showSolution = ref(true)
const lightboxSrc = ref('')

async function load() {
  loading.value = true
  examples.value = (await loadChapterExamples(props.courseId, props.chapterId)) || []
  loading.value = false
}

onMounted(load)

const index = computed(() => Math.max(0, examples.value.findIndex((item) => item.id === route.query.example)))
const current = computed(() => examples.value[index.value])
const problemHtml = computed(() => renderMarkdown(current.value?.problem, props.courseId, props.chapterId))
const solutionHtml = computed(() => renderMarkdown(current.value?.solution, props.courseId, props.chapterId))

function openExample(id) {
  if (id) router.replace({ query: { ...route.query, example: id } })
}

function imagePath(path) {
  return resolveAssetPath(path, props.courseId, props.chapterId)
}

function handleSolutionClick(event) {
  if (event.target instanceof HTMLImageElement) lightboxSrc.value = event.target.currentSrc
}
</script>

<template>
  <p v-if="loading" class="card muted">正在加载课件例题…</p>
  <div v-else-if="!current" class="card stack-xs">
    <p class="muted">例题加载失败。</p>
    <button type="button" class="btn btn-soft" @click="load">重试</button>
  </div>
  <section v-else class="stack-sm" aria-label="课件例题">
    <div class="example-toolbar">
      <select
        class="example-select"
        aria-label="选择课件例题"
        :value="current.id"
        @change="openExample($event.target.value)"
      >
        <option v-for="item in examples" :key="item.id" :value="item.id">
          例 {{ item.number }}　{{ item.title }}
        </option>
      </select>
      <div class="example-controls">
        <button type="button" class="btn btn-secondary btn-sm" :disabled="index === 0" @click="openExample(examples[index - 1]?.id)">
          上一题
        </button>
        <button type="button" class="btn btn-secondary btn-sm" :disabled="index === examples.length - 1" @click="openExample(examples[index + 1]?.id)">
          下一题
        </button>
        <button
          type="button"
          class="btn btn-soft btn-sm solution-toggle"
          :aria-expanded="showSolution"
          aria-controls="example-solution"
          @click="showSolution = !showSolution"
        >
          {{ showSolution ? '隐藏解答' : '显示解答' }}
        </button>
      </div>
    </div>

    <div class="example-spread" :class="{ 'has-solution': showSolution }">
      <article class="card example-problem">
        <header class="example-title">
          <div class="small muted">课件例 {{ current.number }} · PDF 第{{ current.pages }}页</div>
          <h2>{{ current.title }}</h2>
        </header>
        <div class="md-body example-copy" v-html="problemHtml" />
        <figure v-if="current.figures.length" class="example-figures" :class="{ paired: current.figures.length === 2 }">
          <button
            v-for="figure in current.figures"
            :key="figure.path"
            type="button"
            class="figure-button"
            :aria-label="'放大原图：' + figure.alt"
            @click="lightboxSrc = imagePath(figure.path)"
          >
            <img :src="imagePath(figure.path)" :alt="figure.alt" decoding="async" />
          </button>
          <figcaption class="small muted">课件原图 · 点击放大</figcaption>
        </figure>
      </article>

      <article v-show="showSolution" id="example-solution" class="card example-solution">
        <h3>分步解答</h3>
        <div class="md-body example-copy" v-html="solutionHtml" @click="handleSolutionClick" />
      </article>
      <button v-if="!showSolution" type="button" class="btn btn-primary mobile-reveal" @click="showSolution = true">
        显示解答
      </button>
    </div>
  </section>

  <ImageLightbox :src="lightboxSrc" @close="lightboxSrc = ''" />
</template>

<style scoped>
.example-toolbar,
.example-controls {
  display: flex;
  align-items: stretch;
  flex-wrap: wrap;
  gap: 8px;
}

.example-select {
  flex: 1 1 280px;
  min-width: 0;
  color: var(--ink);
  font: inherit;
  font-weight: 650;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  padding: 8px 10px;
}

.example-controls .btn {
  min-height: 40px;
}

.example-controls .solution-toggle {
  margin-inline-start: auto;
}

.example-spread {
  display: grid;
  gap: 14px;
  align-items: start;
}

.example-spread:not(.has-solution) {
  max-width: 720px;
}

.example-problem,
.example-solution {
  min-width: 0;
}

.example-title h2 {
  margin: 5px 0 14px;
  font-size: clamp(19px, 3.4vw, 25px);
  line-height: 1.3;
}

.example-solution h3 {
  margin: 0 0 12px;
  font-size: 17px;
  color: var(--accent);
}

.example-solution {
  border-top: 3px solid var(--accent);
}

.example-copy :deep(.katex-display) {
  overflow-x: auto;
  overflow-y: hidden;
}

.example-copy :deep(img) {
  background: white;
  cursor: zoom-in;
}

.example-figures {
  display: grid;
  gap: 8px;
  margin: 14px 0 0;
}

.example-figures.paired {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.figure-button {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: #fff;
  min-width: 0;
  padding: 7px;
  cursor: zoom-in;
}

.figure-button img {
  display: block;
  margin: 0 auto;
  max-width: 100%;
  max-height: 270px;
}

.example-figures figcaption {
  grid-column: 1 / -1;
}

@media (max-width: 520px) {
  .example-controls {
    width: 100%;
  }
}

@media (min-width: 850px) {
  .example-spread.has-solution {
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  }

  .has-solution .example-problem {
    position: sticky;
    top: 16px;
    max-height: calc(100dvh - var(--nav-height) - 35px);
    overflow-y: auto;
  }

  .mobile-reveal {
    display: none;
  }
}
</style>
