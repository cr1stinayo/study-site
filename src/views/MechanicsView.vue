<script setup>
import { rememberPlace } from '../lib/studyPlace'
import MechanicsSymbols from '../components/MechanicsSymbols.vue'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import MechanicsFigure from '../components/MechanicsFigure.vue'
import { lessons, concepts, practice, course } from '../lib/mechanics'
import { renderMarkdown } from '../lib/markdown'
const route=useRoute()
const i=computed(()=>Math.max(0,lessons.findIndex((_,j)=>String(j+1)===route.params.no)))
const page=computed(()=>lessons[i.value])
const quiz=computed(()=>page.value.check)
const choice=ref(-1)
const recall=ref(false)
const all=ref(false)
const show=ref(false)
const done=ref([])
const saved=ref(true)
try { done.value=lessons.map((_,j)=>localStorage.getItem('sm:pass:'+j)==='yes') } catch { saved.value=false }
watch(i,()=>{
 rememberPlace({course, lesson:i.value+1})
 choice.value=-1
 recall.value=false
 all.value=false
 show.value=false
 try { localStorage.setItem('sm:last',String(i.value+1)) } catch { saved.value=false }
},{immediate:true})
function answer(j){
 choice.value=j
 if(j===quiz.value.at(-2)){
   done.value[i.value]=true
   try { localStorage.setItem('sm:pass:'+i.value,'yes') } catch { saved.value=false }
 }
}
const chapter=computed(()=>practice(i.value).query.chapter)
const matrix=String.raw`$$\begin{bmatrix}
a&0&0&-a&0&0\\
0&b&c&0&-b&c\\
0&c&d&0&-c&e\\
-a&0&0&a&0&0\\
0&-b&-c&0&b&-c\\
0&c&e&0&-c&d
\end{bmatrix}$$`
</script>
<template>
<article class="guide">
 <header>
  <router-link :to="'/c/'+course">‹ 结构力学Ⅱ</router-link>
  <button @click="show=!show" :aria-expanded="show">第 {{i+1}} / 7 讲　目录 {{show?'▴':'▾'}}</button>
 </header>
 <div class="track" aria-hidden="true"><i v-for="(_,j) in lessons" :key="j" :class="{on:j===i,done:done[j]}"></i></div>
 <div v-if="show" class="menu card">
  <span class="small muted">随堂题已答对 {{done.filter(Boolean).length}} / 7</span>
  <router-link v-for="(l,j) in lessons" :key="j" :to="'/mechanics/'+(j+1)" @click="show=false">{{j+1}}　{{l.title}} {{done[j]?'✓':''}}</router-link>
 </div>
 <div v-if="!saved" class="small muted">此浏览器无法保存进度，可以收藏本页。</div>
 <div :key="i">
  <h1>{{page.title}}</h1>
  <p>{{page.cue}}</p>
  <MechanicsFigure :i="i" :lesson="page"/>
  <p class="gloss"><b>符号速查</b>　{{page.symbols}}</p>
  <section>
   <h2>卷面怎么写</h2>
   <strong class="chain">{{page.chain}}</strong>
   <p>{{page.example}}</p>
   <button class="recall" @click="recall=!recall" :aria-expanded="!recall">{{recall?'对照步骤检查':'盖住答案，自己写一遍'}}</button>
   <ol v-show="!recall"><li v-for="step in page.steps" :key="step[0]"><b>{{step[0]}}</b><div>{{step[1]}}</div></li></ol>
   <p v-show="!recall" class="tip">{{page.pit}}</p>
   <details v-if="i===4">
    <summary>考试要背的六阶表，拆成五个数</summary>
    <p>局部轴沿杆向右，横向朝下，转角顺时针。两端各排轴向、横向、转角。E 是弹性模量，A 是面积，I 是截面惯性矩，L 是杆长。</p>
    <p>a = EA/L，b = 12EI/L³，c = 6EI/L²，d = 4EI/L，e = 2EI/L。先填第 1、4 行的轴向项，再按对称补齐。</p>
    <div class="table" v-html="renderMarkdown(matrix)"></div>
   </details>
   <details v-if="i===4">
    <summary>图解内铰和定向联结，怎么分码？</summary>
    <svg viewBox="0 0 340 130" role="img" aria-label="水平滑道允许水平相对滑动，内铰允许相对转动">
     <g stroke="currentColor" fill="none" stroke-width="3">
      <path d="M15 46H153M187 46H232V40H278M325 46H280V52H232"/>
      <circle cx="84" cy="46" r="7" fill="var(--surface)"/>
      <path stroke="var(--err)" d="M65 34Q84 10 103 34l-9-2M232 26H278l-7-5M232 26l7 5"/>
     </g>
     <text x="84" y="80">内铰 · 转角分开</text><text x="84" y="105">(1,2,3)　(1,2,4)</text>
     <text x="256" y="80">水平滑道 · 水平分开</text><text x="256" y="105">(1,2,3)　(4,2,3)</text>
    </svg>
    每组三个码按水平、竖向、转角排列。两图各自独立编号，若竖直滑道则可写 (1,2,3) 和 (1,4,3)。
   </details>
   <details v-if="i===5">
    <summary>外力没推在质量上？换一般算法</summary>
    <svg viewBox="0 0 340 95" aria-label="外力距左端一米，惯性力在跨中">
     <path d="M22 53H318M22 53l-8 10h16zM318 53l-8 10h16z" stroke="currentColor" fill="none" stroke-width="2"/>
     <path d="M96 23V50l-5-7m5 7 5-7M170 23V50l-5-7m5 7 5-7" stroke="var(--err)" stroke-width="2" fill="none"/>
     <text x="86" y="17">480 N</text><text x="190" y="17">惯性力</text>
     <text x="96" y="77">1 m</text><text x="170" y="77">2 m</text><text x="318" y="77">4 m</text>
    </svg>
    <p>4 m 简支梁，跨中质量 100 kg，刚度 10000 N/m。距左端 1 m 处施加 480 sin(5t) N，已知跨中静位移 0.033 m。</p>
    <p>① ω = 10，μ = 1/(1−0.5²) = 4/3。跨中位移系数 A = μ × 0.033 = 0.044 m。</p>
    <p>② 惯性力系数 = mθ²A = 100 × 25 × 0.044 = 110 N。保留正负号，放回质量处。</p>
    <p>③ 两力一起算。左反力 = (480×3 + 110×2)/4 = 415 N。跨中弯矩幅值 = |415×2 − 480×1| = 350 N·m。最后才取绝对值。</p>
   </details>
   <details v-if="i===6">
    <summary>同一栋楼，两种微分方程怎么列？</summary>
    <p>y₁、y₂ 是两层位移，ÿ₁、ÿ₂ 是加速度。刚度法每行写质量乘加速度，再加这一行的恢复力项。</p>
    <p>ÿ₁ + 3y₁ − y₂ = 0<br>ÿ₂ − y₁ + y₂ = 0</p>
    <p>柔度矩阵是 K 的逆。这里两行为 [0.5,0.5]、[0.5,1.5]。每行用柔度乘对应质量和加速度，再加本层位移。</p>
    <p>0.5ÿ₁ + 0.5ÿ₂ + y₁ = 0<br>0.5ÿ₁ + 1.5ÿ₂ + y₂ = 0</p>
    <p>令 λ（兰姆达）= 1/ω²。频率方程 (0.5−λ)(1.5−λ)−0.25 = 0，解得 λ ≈ 1.707 或 0.293。用 ω = 1/√λ，得到相同的两阶频率。第一行代回，二楼比例 b = (λ−0.5)/0.5。</p>
   </details>
  </section>
  <section class="card quick">
   <h2>换你试一次</h2><p>{{quiz[0]}}</p>
   <button v-for="(opt,j) in quiz.slice(1,-2)" :key="opt" @click="answer(j)" :class="{chosen:choice===j,wrong:choice===j && j!==quiz.at(-2)}">{{String.fromCharCode(65+j)}}　{{opt}}</button>
   <p role="status" v-if="choice>=0"><b>{{choice===quiz.at(-2)?'答对了。':'再试一次。'}}</b>{{quiz.at(-1)}}</p>
   <router-link :to="practice(i)" class="btn btn-soft">练这类题 · {{page.ids.length}} 题</router-link>
  </section>
  <details v-if="page.points.length" class="review">
   <summary>提纲速记 · 本讲 {{page.points.length}} 个考点</summary>
   <div v-for="n in page.points" :key="n" class="point">
    <b>{{n}}　{{concepts[n][0]}}</b>
    <p>{{concepts[n][1]}}</p><router-link :to="practice(i,n)">只练这一点 ›</router-link>
   </div>
  </details>
  <details class="reference">
   <summary>更多资料</summary>
   <MechanicsSymbols :chapter="chapter"/>
   <details>
   <summary>26 个考点总览</summary>
   <button @click="all=!all">{{all?'收起全部答案':'展开全部答案'}}</button>
   <details v-for="(c,j) in concepts.slice(1)" :key="j" :open="all">
    <summary>{{j+1}}　{{c[0]}}</summary>{{c[1]}}
    <router-link :to="practice(lessons.findIndex(l=>l.points.includes(j+1)),j+1)">专项练习 ›</router-link>
   </details>
  </details>
  </details>
  <footer>
   <router-link :to="'/c/'+course+'/'+chapter">看完整讲义</router-link>
   <router-link v-if="i<6" class="btn btn-primary" :to="'/mechanics/'+(i+2)">下一讲 · {{lessons[i+1].short}}</router-link>
   <router-link v-else class="btn btn-primary" :to="'/exam/'+course">做必修自测</router-link>
  </footer>
 </div>
</article>
</template>
<style scoped>
.recall{font-size:14px;font-weight:bold;padding:8px 12px;background:var(--accent-soft);color:var(--accent);border-radius:8px;margin-bottom:8px}
.guide{font-size:16px;line-height:1.8;overflow-wrap:anywhere}
header,nav,footer{display:flex;align-items:center;justify-content:space-between;font-size:14px;gap:6px}
header,footer{min-height:44px}
.track{display:flex;gap:4px;margin-top:4px}
.track i{flex:1;height:4px;background:var(--border);border-radius:3px}
.track .done{background:var(--ok)}
.track .on{background:var(--accent);height:6px;margin-top:-1px}
.menu a{display:block;padding:7px 0}
h1{font-size:clamp(22px,5.9vw,30px);line-height:1.35;margin:24px 0 10px}
h2{margin:0;font-size:19px}
p{margin:8px 0 16px}
.gloss,.point,.tip,details{font-size:15px}
.gloss{color:var(--ink-secondary);margin:12px 0 24px}
.chain{display:block;color:var(--accent);margin:6px 0}
ol{padding-left:26px}
li{padding-left:5px;margin-bottom:16px}
li div{color:var(--ink-secondary)}
li::marker,a,summary,details button{color:var(--accent);font-weight:700}
.tip{background:var(--warn-soft);color:var(--warn);border-left:3px solid;padding:12px}
.quick{margin:24px 0}
.quick button{display:block;width:100%;padding:11px;text-align:left;border:1px solid var(--border-strong);border-radius:9px;margin:8px 0}
.quick .chosen{color:var(--ok);background:var(--ok-soft);border-color:currentColor}
.quick .wrong{color:var(--err);background:var(--err-soft)}
.quick a{margin-top:8px;width:100%}
details{border-top:1px solid var(--border-strong);padding:12px 0}
summary{cursor:pointer;font-size:16px}
details[open]>summary,.point,details button{margin-bottom:12px}
.point p{margin:3px 0}
.table{overflow:auto;text-align:center}
svg{display:block;max-width:420px;width:100%;margin:auto;text-anchor:middle;fill:currentColor;font-size:13px}
footer{margin-top:16px}
</style>
