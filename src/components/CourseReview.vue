<script setup>
import { computed } from 'vue'
import { hasAnsweredQuestion, store } from '../lib/storage'

const props = defineProps({
  courseId: { type: String, required: true },
  review: { type: Object, required: true }
})

function practiceLink(review) {
  return { path: '/quiz', query: { course: props.courseId, review } }
}

const warmupDone = computed(() => hasAnsweredQuestion(props.review.warmup))
const completedTypes = computed(() =>
  props.review.practice.filter((group) => group.questions.some((id) => store.answers[id]?.last === true)).length
)
</script>

<template>
  <section class="card review stack-sm" aria-labelledby="required-heading">
    <div class="row-between wrap review-heading">
      <h2 id="required-heading">必修复习路线</h2>
      <span class="small muted">第 8–10 章</span>
    </div>
    <div class="warmup stack-xs">
      <strong>从一根 6 m 简支梁开始</strong>
      <p class="small muted">固定截面，移动单位力。先算两个位置的支反力和弯矩，再把点连成影响线。</p>
      <router-link class="btn btn-primary" :to="practiceLink('warmup')">
        {{ warmupDone ? '重做入门小题' : '做一道入门小题' }}
      </router-link>
    </div>

    <details class="study-plan">
      <summary>六周学习计划与课件题号</summary>
      <p class="small muted">建议每周 5 次，每次 60–90 分钟。题号可在对应章节讲义末尾查找。</p>
      <ol class="study-weeks">
        <li v-for="(week, index) in review.weeks" :key="week.title">
          <strong>第 {{ index + 1 }} 周 · {{ week.title }}</strong>
          <p class="small">{{ week.goal }}</p>
          <ol v-if="week.sessions" class="study-sessions small">
            <li v-for="session in week.sessions" :key="session.reading">
              <strong>{{ session.reading }}</strong>
              <p class="muted">{{ session.task }}</p>
            </li>
          </ol>
          <router-link v-if="week.chapter" class="study-link small" :to="`/c/${courseId}/${week.chapter}`">
            打开本章知识点
          </router-link>
          <router-link v-else class="study-link small" :to="practiceLink('mixed')">抽取五类练习题</router-link>
        </li>
      </ol>
    </details>
  </section>

  <section class="card practice stack-xs" aria-labelledby="practice-heading">
    <div class="row-between wrap review-heading">
      <h2 id="practice-heading">提纲五类计算题</h2>
      <span class="small muted tabular">已做对 {{ completedTypes }}/{{ review.practice.length }} 类</span>
    </div>
    <ol class="practice-list">
      <li v-for="group in review.practice" :key="group.id">
        <router-link :to="practiceLink(group.id)" class="practice-link">
          <span class="stack-xs">
            <strong>{{ group.title }}</strong>
            <span class="small muted">{{ group.focus }}</span>
          </span>
          <span class="practice-count small muted">{{ group.questions.length }} 题 <span aria-hidden="true">›</span></span>
        </router-link>
      </li>
    </ol>
    <router-link :to="practiceLink('mixed')" class="btn btn-soft btn-block">五类各抽一题</router-link>
  </section>
</template>

<style scoped>
h2 {
  margin: 0;
  font-size: 16px;
}

p {
  margin: 0;
}

.review {
  background: var(--hero-background);
}

.review-heading {
  gap: 4px 12px;
}

.warmup {
  padding-left: 12px;
  border-left: 2px solid var(--accent);
  align-items: flex-start;
}

.warmup .btn {
  width: fit-content;
  margin-top: 4px;
}

.study-plan {
  border-top: 1px solid var(--border-strong);
}

.study-plan summary {
  cursor: pointer;
  padding-top: 10px;
  font-size: 14px;
  font-weight: 650;
}

.study-plan summary:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 4px;
}

.study-plan > p {
  margin-top: 8px;
}

.study-weeks,
.practice-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.study-weeks > li {
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
}

.study-weeks > li:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.study-sessions {
  padding-inline-start: 24px;
  margin: 6px 0;
}

.study-sessions li {
  padding: 4px 0;
}

.study-link {
  color: var(--accent);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.practice-list li + li {
  border-top: 1px solid var(--border);
}

.practice-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 0;
  font-size: 14px;
}

.practice-link:hover strong {
  color: var(--accent);
}

.practice-count {
  flex-shrink: 0;
}
</style>
