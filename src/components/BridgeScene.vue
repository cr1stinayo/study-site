<template>
 <svg class="scene" viewBox="0 0 420 163" aria-hidden="true" fill="currentColor">
  <circle cx="325" cy="42" r="25" fill="#dea34c" opacity=".75"/>
  <path opacity=".10" d="M0 100Q40 92 83 99Q113 92 148 92L211 62Q226 54 262 70L302 61 347 77 420 34V124H0Z"/>
  <path opacity=".22" d="M0 110Q52 108 118 96T232 86L302 100 357 77 383 81 420 65V125H0Z"/>
  <path opacity=".32" d="M0 91L49 97 78 108 151 122 115 128H0ZM420 82L376 96 359 105 309 124 420 128Z"/>
  <g fill="none" stroke="currentColor">
   <path d="M22 93H420M25 96H420" stroke-width="2"/>
   <path d="M86 95Q133 92 162 26Q218 157 348 26Q371 69 420 79" stroke-width="1.8"/>
   <path v-for="x in [162,348]" :key="x" :d="'M'+x+' 123V20m-3 74v29h6V94'" stroke-width="3"/>
   <path v-for="j in 15" :key="j" :d="'M'+(162+112*j/16+74*(j/16)**2)+' '+(26+262*(j/16)*(1-j/16))+'V93'"/>
   <path d="M109 87v6M123 78v15M137 65v28M150 48v45M360 45v48M373 58v35M387 68v25M402 75v18M87 96v17M82 96v16M400 96v7"/>
   <path d="M53 126h104m-26 7h72m-13-10h95m-92 18h78m-118 5h59m50-13h87m-80 13h38m-76 8h22m61-28h88" opacity=".5"/>
   <path d="M248 38q7-3 11 2q1-6 9-7m-38-6q5-1 8 2q2-4 7-4" stroke-width="1.5"/>
  </g>
  <path d="M0 112q21-18 56 0t65 10l-25 10H0Zm420-13q-20-1-34 10l-31 12 65 7z"/>
  <path v-for="(x,i) in [8,20,29,45,56,70,388,403,417]" :key="'tree'+x" :d="'M'+x+' 118l-6 0 7 -'+(18+(i*13)%24)+' 6 '+(18+(i*13)%24)+'z'"/>
 </svg>
</template>
<style scoped>
.scene{width:100%;display:block;pointer-events:none;color:var(--accent)}
</style>
