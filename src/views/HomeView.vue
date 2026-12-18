<script setup>
import { computed, onMounted, ref } from 'vue'
import { loadCourses, loadCourse } from '../lib/content'
import { getDaysLeft, getExamDate, store } from '../lib/storage'
import { readPlace } from '../lib/studyPlace'
import { isCardDue, todayStr } from '../lib/srs'
import BridgeScene from '../components/BridgeScene.vue'

const courses = ref([])
const place = readPlace()
const chapter = ref(null)
const waiting = ref(true)
const recent = computed(()=>courses.value.find(c=>c.id===place?.course))
const exams = computed(()=>courses.value.map(c=>{
  const date=getExamDate(c)
  return {...c,date,left:getDaysLeft(date)}
}).filter(c=>c.left!==null && c.left>=0).sort((a,b)=>a.left-b.left))
const active = computed(()=>recent.value || courses.value.find(c=>c.id==='structural-mechanics') || exams.value[0] || courses.value[0])
const guide = computed(()=>active.value?.id==='structural-mechanics' && !chapter.value)
const lesson = computed(()=>Number.isInteger(place?.lesson) && place.lesson>=1 && place.lesson<=7 ? place.lesson : 1)
const target = computed(()=>{
  if(guide.value) return '/mechanics/'+lesson.value
  if(!chapter.value) return '/c/'+active.value.id
  return {path:'/c/'+active.value.id+'/'+chapter.value.id,query:{tab:place.tab}}
})
const due = computed(()=>Object.values(store.cards).filter(c=>isCardDue(c,todayStr())).length)
const wrong = computed(()=>Object.keys(store.wrong).length)
onMounted(async()=>{
  courses.value=await loadCourses()
  if(recent.value && place.chapter){
    const data=await loadCourse(recent.value.id)
    chapter.value=data?.chapters?.find(ch=>ch.id===place.chapter)
  }
  waiting.value=false
})
</script>
<template>
 <div class="desk">
  <header class="row-between"><h1>期末复习</h1><router-link to="/courses">全部课程 ›</router-link></header>
  <p v-if="waiting" class="muted">正在打开复习页…</p>
  <router-link v-else-if="!active" class="card" to="/courses">暂时未能载入，打开课程列表</router-link>
  <template v-else>
   <section class="cover">
    <div class="intro">
     <span>{{recent?'上次学到':'从这里开始'}}</span>
     <h2>{{active.name}}</h2>
     <p>{{guide ? '第 '+lesson+' 讲 · '+['读懂影响线','多跨静定梁','平行弦桁架','最不利位置','矩阵集成','单自由度','双自由度'][lesson-1] : chapter?.title || '章节目录'}}</p>
     <router-link :to="target" class="btn btn-primary">{{recent?'继续学习':'开始学习'}}</router-link>
     <router-link class="contents" :to="{path:'/c/'+active.id,query:chapter && active.id==='structural-mechanics'?{tab:'notes'}:{}}">课程目录</router-link>
    </div>
    <BridgeScene/>
   </section>
   <div class="tools">
    <router-link v-if="wrong" to="/quiz?mode=wrong"><b>重做错题</b><small>{{wrong}} 道待练</small></router-link>
    <router-link v-else :to="{path:'/quiz',query:{course:active.id,mode:'random',scope:'required'}}"><b>随机练习</b><small>{{active.name}}</small></router-link>
    <router-link to="/cards?mode=due"><b>复习闪卡</b><small>{{due ? due+' 张到期':'学习新卡'}}</small></router-link>
    <router-link :to="'/exam/'+active.id"><b>限时自测</b><small>{{active.name}}</small></router-link>
   </div>
   <section class="schedule">
    <div class="row-between"><h2>考试日程</h2><router-link to="/me">设置日期 ›</router-link></div>
    <p v-if="!exams.length" class="muted">暂未设置接下来的考试。</p>
    <router-link class="exam" v-for="c in exams" :key="c.id" :to="'/c/'+c.id">
     <time :datetime="c.date">{{c.date.slice(5).replace('-',' / ')}}</time>
     <strong>{{c.name}}</strong><span>{{c.left ? '还有 '+c.left+' 天':'今天'}}</span>
    </router-link>
   </section>
   <router-link class="all-cards" to="/cards?mode=all">浏览全部闪卡 ›</router-link>
  </template>
 </div>
</template>
<style scoped>
.desk{display:grid;gap:20px;grid-template-areas:"head" "cover" "tools" "schedule" "cards";grid-template-columns:minmax(0,1fr)}
header{grid-area:head}
h1,h2,p{margin:0}
h1{font-size:23px}
h2{font-size:17px}
header a,.schedule div a,.all-cards,.contents{color:var(--accent);font-weight:600;font-size:14px;padding-block:9px}
.cover{grid-area:cover;overflow:hidden;border-radius:22px;background:var(--accent-soft);display:flex;flex-direction:column;justify-content:space-between}
.intro{padding:23px 24px 0;z-index:1}
.intro span,.intro p{color:var(--ink-secondary);font-size:14px}
.intro h2{font-size:28px;margin:5px 0;font-family:var(--font-heading);font-weight:800}
.intro .btn{margin:18px 18px 0 0;min-width:122px;vertical-align:baseline}
.scene{margin-top:-6px}
.tools{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-area:tools}
.tools a{display:grid;gap:5px;text-align:center;font-size:15px;padding:4px 0}
.tools a+a{border-left:1px solid var(--border-strong)}
small{color:var(--ink-muted);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.schedule{grid-area:schedule}
.exam{display:flex;align-items:center;gap:15px;font-size:15px;padding:15px 0;border-bottom:1px solid var(--border)}
time{font-size:14px;color:var(--accent);font-weight:700;font-variant-numeric:tabular-nums}
.exam span{margin-left:auto;color:var(--ink-muted);font-size:13px}
.all-cards{grid-area:cards;justify-self:start}
@media(min-width:800px){
 .desk{grid-template-columns:1.08fr 1fr;grid-template-areas:"head head" "cover schedule" "tools cards";gap:28px 50px}
 .intro{padding:32px 32px 0}
 .exam{padding:22px 0}
}
</style>
