import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import './styles/global.scss'

// 渲染进程入口
const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.mount('#app')
