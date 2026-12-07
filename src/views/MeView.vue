<script setup>
import { onMounted, ref } from 'vue'
import { loadCourses } from '../lib/content'
import {
  applyTheme,
  exportProgressJson,
  getExamDate,
  importProgressJson,
  resetProgress,
  store
} from '../lib/storage'

const courses = ref([])
const importInput = ref(null)
const notice = ref('')
const showPwaGuide = ref(false)

onMounted(async () => {
  courses.value = await loadCourses()
})

function setTheme(mode) {
  store.settings.theme = mode
  applyTheme(mode)
}

function updateExamDate(courseId, val) {
  store.settings.examDates[courseId] = val
}

function handleExport() {
  const json = exportProgressJson()
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `study-progress-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
  notice.value = '已导出进度文件，建议存到微信文件传输助手或网盘。'
}

function triggerImport() {
  importInput.value?.click()
}

function handleImportFile(e) {
  const file = e.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      importProgressJson(String(reader.result || ''))
      notice.value = '进度恢复成功！'
    } catch (err) {
      notice.value = `导入失败：${err.message}`
    }
    e.target.value = ''
  }
  reader.readAsText(file)
}

function handleReset() {
  if (window.confirm('确定要清空所有做题记录、错题本和闪卡进度吗？建议先点一次导出备份。')) {
    resetProgress()
    notice.value = '已清空本地学习数据。'
  }
}
</script>

<template>
  <div class="stack-md">
    <header class="topbar">
      <h1 class="topbar-title" style="font-size: 20px;">设置与备份</h1>
    </header>

    <div v-if="notice" class="card-subtle" style="border-color: var(--accent); color: var(--accent); font-weight: 600;">
      {{ notice }}
    </div>

    <!-- Theme Switch -->
    <section class="card stack-sm">
      <h2 class="sec-h">外观主题</h2>
      <div class="tabs">
        <button
          v-for="opt in [
            { id: 'auto', label: '跟随系统' },
            { id: 'light', label: '浅色' },
            { id: 'dark', label: '深色' }
          ]"
          :key="opt.id"
          type="button"
          class="tab-btn"
          :class="{ active: store.settings.theme === opt.id }"
          @click="setTheme(opt.id)"
        >
          {{ opt.label }}
        </button>
      </div>
    </section>

    <!-- Exam Dates -->
    <section class="card stack-sm">
      <h2 class="sec-h">考试日期设置</h2>
      <div class="small muted">通知出具体考试日期后可随时修改，首页倒计时与考前 7 天闪卡冲刺频率会自动联动。</div>
      <div v-for="c in courses" :key="c.id" class="row-between" style="padding: 4px 0;">
        <span style="font-weight: 600;">{{ c.name }}</span>
        <input
          type="date"
          class="date-input tabular"
          :value="getExamDate(c)"
          @change="(e) => updateExamDate(c.id, e.target.value)"
        />
      </div>
    </section>

    <!-- Backup & Restore -->
    <section class="card stack-sm">
      <h2 class="sec-h">学习进度备份</h2>
      <div class="small muted">所有刷题与闪卡记录都保存在当前设备浏览器里，每周导出备份一次更稳妥。</div>
      <div class="row" style="gap: 8px;">
        <button type="button" class="btn btn-primary" style="flex: 1;" @click="handleExport">
          导出进度 JSON
        </button>
        <button type="button" class="btn btn-secondary" style="flex: 1;" @click="triggerImport">
          导入恢复
        </button>
        <input ref="importInput" type="file" accept=".json,application/json" hidden @change="handleImportFile" />
      </div>
      <button type="button" class="btn btn-danger btn-sm" @click="handleReset">
        清空全部学习记录
      </button>
    </section>

    <!-- Mobile Install Guide -->
    <section class="card stack-xs">
      <div class="row-between" @click="showPwaGuide = !showPwaGuide" style="cursor: pointer;">
        <h2 class="sec-h">手机添加到桌面（离线可用）</h2>
        <span class="small muted">{{ showPwaGuide ? '收起' : '展开' }}</span>
      </div>
      <div v-if="showPwaGuide" class="stack-xs small muted" style="padding-top: 6px;">
        <div><strong>iPhone (Safari)：</strong>打开网址 → 点底部「分享」按钮 → 选择「添加到主屏幕」。</div>
        <div><strong>安卓 (Chrome / Edge)：</strong>打开网址 → 点右上角菜单 → 选择「添加到主屏幕 / 安装应用」。</div>
        <div>添加到桌面后开启飞行模式也可正常刷题与背闪卡。</div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.sec-h {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
}

.date-input {
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--surface);
  font-size: 14px;
}
</style>
