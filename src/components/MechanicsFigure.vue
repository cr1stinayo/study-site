<script setup>
import { ref, computed } from 'vue'
import { course } from '../lib/mechanics'
const props = defineProps({ i:Number, lesson:Object })
const x = ref(2)
const target = ref(0)
const shearJump = computed(()=>target.value===2 && x.value===4)
const y = computed(()=>[
 (8-x.value)/8,
 Math.min(x.value,8-x.value)/2,
 (x.value<4?0:1)-x.value/8
][target.value])
const baseline = computed(()=>target.value===2?128:164)
const dot = computed(()=>baseline.value-y.value*(target.value===1?36:72))
const ratio = ref(0.6)
const position = ref(1)
const mode = ref(1)
const hill = p => Math.max(0, Math.min(0.6*p,0.4*(10-p)))
const moment = computed(()=> (30*hill(position.value)+50*hill(position.value+3)).toFixed(1))
const mu = computed(()=>1/(1-ratio.value**2))
const src = computed(()=>import.meta.env.BASE_URL+'content/'+course+'/ch08/img/'+props.lesson.art+'.svg')
const cell = ref(0)
</script>
<template>
<figure>
 <img v-if="lesson.art" :src="src" :alt="lesson.short+'结构及影响线，数值见下方步骤'">
 <template v-else-if="i===0">
 <svg viewBox="0 0 360 188" aria-label="单位荷载与影响线竖标同步移动">
  <path class="line" d="M40 60H320M40 60l-8 11h16zM320 60l-8 11h16z"/>
  <text x="22" y="57">A</text><text x="338" y="57">B</text>
  <g v-if="target">
   <text x="180" y="79">C</text>
   <path stroke="currentColor" d="M180 54V66"/>
  </g>
  <path v-if="target===0" class="area" d="M40 92V164H320Z"/>
  <path v-else-if="target===1" class="area" d="M40 164L180 92 320 164Z"/>
  <g v-else>
   <path class="area" d="M40 128L180 164V128ZM180 128V92L320 128Z"/>
   <text x="223" y="93">+0.5</text><text x="142" y="167">−0.5</text>
  </g>
  <text v-if="!target" x="23" y="96">1</text><text x="335" :y="baseline+4">0</text>
  <text x="40" y="182">0 m</text><text x="320" y="182">8 m</text>
  <g :transform="'translate('+(40+x*35)+' 0)'">
   <text y="20" class="hot">1</text>
   <path class="hot" d="M0 26V55m-6-8 6 8 6-8"/>
   <path stroke="currentColor" stroke-dasharray="3 4" :d="'M0 64V'+Math.max(dot,baseline)"/>
   <path class="hot" :d="'M0 '+baseline+'V'+dot"/>
   <circle v-if="shearJump" cy="164" r="5" fill="var(--err)"/>
   <circle :cy="dot" r="5" fill="var(--err)"/>
   <text v-if="target!==2" :x="x>5?-52:52" :y="dot-8" class="hot">y = {{y}}</text>
  </g>
 </svg>
 <div class="tabs"><button v-for="(name,j) in ['A 反力','跨中弯矩','跨中剪力']" :key="name" :aria-pressed="target===j" @click="target=j">{{name}}</button></div>
 <label>拖动单位力，距 A {{x}} m <input type="range" min="0" max="8" step="0.5" v-model.number="x"></label>
 <figcaption v-if="target===1">竖标 {{y}} m。车在正中间 C 时弯矩最大。</figcaption>
 <figcaption v-else-if="target===2">{{shearJump?'正好压在 C，左极限 −0.5，右极限 +0.5。':'竖标 '+y+'。车向右越过 C 时，剪力跳高 1。'}}</figcaption>
 <figcaption v-else>左支座分到 {{(8-x)*12.5}}%，右支座分到 {{x*12.5}}%。</figcaption>
 </template>
 <template v-else-if="i===3">
 <svg viewBox="0 0 360 173" aria-label="两轮压在三角形弯矩影响线上">
  <path class="area" d="M30 136L150 52 330 136Z"/>
  <text x="30" y="157">A</text><text x="150" y="157">C</text><text x="330" y="157">B</text>
  <path d="M150 52V136" stroke="currentColor" stroke-dasharray="3 3"/>
  <g v-for="(p,j) in [position,position+3]" :key="j" :transform="'translate('+(30+30*p)+' 0)'">
   <text y="20">{{j?50:30}} kN</text>
   <path class="hot" d="M0 25V46m-5-7 5 7 5-7"/>
   <path :d="'M0 47V'+(136-hill(p)*35)" stroke="var(--err)" stroke-dasharray="3 3"/>
   <path class="hot" :d="'M0 136V'+(136-hill(p)*35)"/>
   <circle :cy="136-hill(p)*35" r="4" fill="var(--err)"/>
  </g>
 </svg>
 <div class="tabs"><button @click="position=1" :aria-pressed="position===1">右轮压峰</button><button @click="position=4" :aria-pressed="position===4">左轮压峰</button></div>
 <label>左轮位置 {{position}} m<input type="range" min="0" max="7" step="0.1" v-model.number="position"></label>
 <figcaption>30 × {{+hill(position).toFixed(2)}} + 50 × {{+hill(position+3).toFixed(2)}} = {{moment}} kN·m</figcaption>
 </template>
 <template v-else-if="i===4">
 <svg viewBox="0 0 360 188" aria-label="连续梁编号和刚度矩阵对应位置">
  <path class="line" d="M30 32V72M30 54H330M180 54l-8 11h16zM330 54l-8 11h16z"/>
  <path class="hot" d="M105 27v22l-5-7m5 7 5-7M255 27v22l-5-7m5 7 5-7"/>
  <text x="105" y="21">8 kN</text><text x="255" y="21">4 kN</text>
  <text x="31" y="91">A · 0</text><text x="180" y="91">B · 1</text><text x="327" y="91">C · 2</text>
  <path stroke="var(--accent)" stroke-width="6" :d="cell===0?'M30 54H180':'M180 54H330'"/>
  <text x="78" y="135">总表 K</text><text x="78" y="160">{{cell===0?'AB (0,1)':'BC (1,2)'}}</text>
  <path class="line" d="M150 107h-7v70h7M302 107h7v70h-7"/>
  <text x="194" y="132"><tspan :class="{hot:cell===0}">k¹₂₂</tspan> + <tspan :class="{hot:cell===1}">k²₁₁</tspan></text>
  <g :class="{hot:cell===1}"><text x="274" y="132">k²₁₂</text><text x="194" y="163">k²₂₁</text><text x="274" y="163">k²₂₂</text></g>
 </svg>
 <div class="tabs"><button v-for="(name,j) in ['看 AB','看 BC']" :key="name" :aria-pressed="cell===j" @click="cell=j">{{name}}</button></div>
 <figcaption>{{cell?'BC 的四项都保留，左上角要与 AB 相加。':'AB 只有右端能转，红色这一项进入总表。'}}</figcaption>
 </template>
 <template v-else-if="i===5">
 <svg viewBox="0 0 360 178" aria-label="门架受水平力及动力系数幅值随频率比变化曲线">
  <path class="line" d="M36 134V65H122V134M23 134H49M109 134H135M172 24V134H340"/>
  <rect x="49" y="43" width="60" height="22" rx="3" fill="var(--accent)"/>
  <text x="79" y="59" fill="var(--on-accent)">m</text><text x="78" y="96">刚度 k</text>
  <path class="hot" d="M6 54H45l-8-5m8 5-8 5"/>
  <text x="79" y="158">单层刚架</text><text x="197" y="17">|μ|</text>
  <path d="M252 20V134" stroke="var(--err)" stroke-dasharray="4 3"/>
  <text x="252" y="153">1</text><text x="172" y="153">0</text><text x="332" y="153">2</text>
  <text x="252" y="172">频率比</text>
  <polyline v-for="start in [0,1.1]" :key="start" :points="Array.from({length:91},(_,n)=>start+n/100).map(r=>(172+r*80)+','+(134-20/Math.abs(1-r*r))).join(' ')" class="line"/>
  <circle v-if="ratio!==1" :cx="172+80*ratio" :cy="134-20*Math.abs(mu)" r="5" fill="var(--err)"/>
 </svg>
 <label>拖动频率比 θ/ω = {{ratio}}<input type="range" min="0" max="2" step="0.1" v-model.number="ratio"></label>
 <figcaption>{{ratio===1?'共振！没有有限稳态幅值。':'μ = '+mu.toFixed(3)+(mu<0?'，与外力反相':'，与外力同相')}}</figcaption>
 </template>
 <template v-else>
 <svg viewBox="0 0 360 186" aria-label="两层剪切型刚架和两阶振型">
  <path class="line" d="M32 155V45H122V155M32 100H122M17 155H137"/>
  <text x="77" y="36">二楼 m₂</text><text x="77" y="91">一楼 m₁</text>
  <text x="19" y="76">k₂</text><text x="19" y="134">k₁</text>
  <path d="M231 25V155M168 45H337M168 100H337" stroke="currentColor" stroke-dasharray="4 5"/>
  <path class="hot" :d="mode===1?'M231 155L267 100 318 45':'M231 155L267 100 216 45'"/>
  <text x="267" y="91">1</text><text :x="mode===1?313:216" y="34">{{mode===1?'2.414':'−0.414'}}</text>
  <text x="231" y="176">静止位置</text>
 </svg>
 <div class="tabs"><button v-for="j in [1,2]" :key="j" :aria-pressed="mode===j" @click="mode=j">第{{j}}振型</button></div>
 <figcaption>{{mode===1?'同向。楼下右移 1，楼上右移约 2.414。':'反向。楼下右移 1，楼上左移约 0.414。'}}</figcaption>
 </template>
</figure>
</template>
<style scoped>
figure{margin:0;background-color:var(--surface);background-image:linear-gradient(90deg,var(--surface-subtle) 1px,transparent 1px),linear-gradient(var(--surface-subtle) 1px,transparent 1px);background-size:20px 20px;border:1px solid var(--border);border-radius:14px;overflow:hidden;text-align:center;padding:12px 0}
svg,img{display:block;width:100%;max-width:430px;margin:auto;fill:var(--ink);font:14px var(--font-sans);text-anchor:middle}
.line,.hot,.area{stroke:var(--accent);stroke-width:2;fill:none;stroke-linejoin:round}
.area{fill:var(--accent-soft)}
.hot{stroke:var(--err);stroke-width:3}
text.hot,tspan.hot,.hot text{stroke:none;fill:var(--err);font-weight:bold}
label,figcaption{display:block;font-size:14px;font-weight:600;padding:6px 12px 0}
input{display:block;width:90%;max-width:390px;accent-color:var(--accent);margin:0 auto;height:34px}
figcaption{color:var(--accent);font-variant-numeric:tabular-nums}
.tabs{display:flex;justify-content:center;gap:6px}
button{border-radius:9px;font-size:14px;background:var(--surface-subtle);padding:9px 12px}
button[aria-pressed=true]{background:var(--accent);color:var(--on-accent)}
</style>
