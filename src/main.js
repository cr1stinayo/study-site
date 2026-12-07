import { createApp } from 'vue'
import './styles/theme.css'
import App from './App.vue'
import router from './router'
import { applyTheme } from './lib/storage'

applyTheme()
createApp(App).use(router).mount('#app')
