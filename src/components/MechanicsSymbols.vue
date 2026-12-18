<script setup>
defineProps({ chapter:String })
const symbols = {
 ch08:[
 ['P 或 Fₚ、q','集中力、每米的均布力。下标 k 常指第 k 个轮子。'],
 ['x、L 或 l、a、b','从左端量到车的位置、整跨长度、目标截面到左端和右端的距离。'],
 ['Z、y、Ω','要算的量、影响线竖标、有符号面积。线下方的负值要保留。'],
 ['Rₐ、F_Ay、Rʙ','A 的支反力、A 的竖向反力、B 的支反力。看下标找位置。'],
 ['F_N、F_Q、M','轴力（拉压）、剪力（错动）、弯矩（弯曲）。再加 C 就是 C 截面。'],
 ['h、d、α','桁高、节间长、斜杆与水平线的夹角。sin α = 竖向高度/斜杆长。'],
 ['R左、R右、Fʀ','左坡荷载和、右坡荷载和、合力。注意这里的 R 看的是车轮。']
 ],
 ch09:[
 ['u、v、φ、Δ','水平位移、竖向位移、转角、位移或位移列。杆自身坐标中按轴向、横向、转角读。'],
 ['λ、e、i、j','定位向量、单元号、行号、列号。k 上方的 e 是杆号，下方 ij 是表格位置。'],
 ['k、K','一根杆的刚度表、整个结构的刚度表。刚度衡量推开单位距离需要多大力。'],
 ['E、A、I、l','弹性模量、截面面积、截面惯性矩、杆长。EA 控制拉压，EI 控制弯曲。'],
 ['T、上标 T、横线','坐标变换矩阵、矩阵转置、符号上带横线通常表示杆自己的局部坐标。'],
 ['F、Fₚ、P','力或力列。固端力列是把杆两端锁住得到的约束力，等效荷载列取它的反号后按码合并。题图上的单个 Fₚ 也常指集中力。']
 ],
 ch10:[
 ['m、W 或 G、g','质量 kg、重量 N、重力加速度约 9.8 m/s²。1000 N = 1 kN。'],
 ['k、δ、EI、h','刚度 N/m、柔度 m/N、抗弯刚度、柱高。δᵢⱼ 表示 j 处加单位力，i 处的位移。'],
 ['ω、θ、T、n','自振圆频率、外力圆频率、周期、每分钟转数。圆频率单位 rad/s，除以 2π 才是 Hz。'],
 ['r、μ、ξ、cᵣ','频率比、动力系数、阻尼比、临界阻尼系数。下标 d 常指有阻尼。'],
 ['t、y、ÿ、A、Fɪ','时间、位移、加速度、振幅或带符号的位移系数、惯性力。下标 st 代表先当静力算。'],
 ['M、K、Aᵢⱼ、λ','矩阵方程中的质量表、刚度表、第 j 阶振型在第 i 层的分量、柔度法里常设的 1/ω²。截面上的 M 则指弯矩。']
 ]
}
</script>
<template>
 <details v-if="symbols[chapter]" class="symbol-help">
  <summary>字母是什么意思？</summary>
  <dl><template v-for="[name,note] in symbols[chapter]" :key="name"><dt>{{name}}</dt><dd>{{note}}</dd></template></dl>
 </details>
</template>
<style scoped>
.symbol-help{background:var(--surface-subtle);padding:10px 14px;border-radius:10px;font-size:14px;line-height:1.65}
summary,dt{color:var(--accent);font-weight:700}
summary{cursor:pointer}
dd,dl{margin:0}
dt{margin-top:8px}
</style>
