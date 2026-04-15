<template>
  <div ref="canvasContainer" class="live2d-container" @mousemove="onMouseMove">
    <!-- Live2D Canvas 将在此渲染 -->
    <div v-if="loadError" class="load-error">
      <span class="error-icon">🌸</span>
      <p>角色加载失败了...</p>
      <p class="error-detail">{{ loadError }}</p>
      <button class="retry-btn" @click="retryLoad">重试</button>
    </div>
    <div v-if="isLoading" class="loading">
      <span class="loading-icon">✨</span>
      <p>角色正在醒来...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch, provide } from 'vue'
import { live2dRenderer } from './Live2DRendererService'
import { useConfigStore } from '../store/configStore'

const canvasContainer = ref<HTMLDivElement>()
const loadError = ref<string>('')
const isLoading = ref(true)
const configStore = useConfigStore()

// 提供渲染器实例给子组件
provide('live2dRenderer', live2dRenderer)

/** 初始化并加载模型 */
async function initRenderer() {
  if (!canvasContainer.value) return

  try {
    isLoading.value = true
    loadError.value = ''

    // 初始化渲染器
    await live2dRenderer.init(canvasContainer.value)

    // 加载模型 - 优先使用配置中的本地模型路径，失败则使用在线示例模型
    const modelPath = configStore.config.currentModelPath
    // 在线示例模型（Shizuku - Live2D 官方示例角色，非常受欢迎）
    const ONLINE_SAMPLE_MODEL = 'https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display/test/assets/shizuku/shizuku.model.json'

    try {
      await live2dRenderer.loadModel(modelPath)
    } catch {
      // 如果配置的模型加载失败，尝试加载在线示例模型
      console.warn('[Live2DRenderer] 本地模型加载失败，尝试加载在线示例模型 (Shizuku)')
      try {
        await live2dRenderer.loadModel(ONLINE_SAMPLE_MODEL)
        console.log('[Live2DRenderer] 在线示例模型加载成功')
      } catch (onlineError) {
        console.error('[Live2DRenderer] 在线示例模型也加载失败:', onlineError)
        loadError.value = '未找到角色模型文件。请将 Live2D 模型放置到 resources/models/ 目录，或检查网络连接'
      }
    }

    // 应用缩放设置
    live2dRenderer.setScale(configStore.config.characterScale)

    isLoading.value = false
  } catch (error) {
    isLoading.value = false
    loadError.value = error instanceof Error ? error.message : '渲染器初始化失败'
    console.error('[Live2DRenderer] 初始化失败:', error)
  }
}

/** 重试加载 */
function retryLoad() {
  loadError.value = ''
  initRenderer()
}

/** 鼠标移动时更新角色视线跟踪 */
function onMouseMove(event: MouseEvent) {
  if (!canvasContainer.value) return
  const rect = canvasContainer.value.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  live2dRenderer.updateMousePosition(x, y)
}

// 监听缩放配置变化
watch(() => configStore.config.characterScale, (newScale) => {
  live2dRenderer.setScale(newScale)
})

onMounted(() => {
  initRenderer()
})

onBeforeUnmount(() => {
  live2dRenderer.destroy()
})

// 暴露方法给父组件
defineExpose({
  renderer: live2dRenderer,
  retryLoad
})
</script>

<style scoped>
.live2d-container {
  width: 100%;
  height: 100%;
  position: relative;
  background: transparent;
  overflow: hidden;
}

.live2d-container :deep(canvas) {
  display: block;
  background: transparent !important;
}

.load-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #9a8a8a;
  font-size: 13px;
  text-align: center;
  padding: 20px;
}

.error-icon {
  font-size: 40px;
  margin-bottom: 12px;
}

.error-detail {
  font-size: 11px;
  color: #c0b0b0;
  margin-top: 6px;
  max-width: 250px;
  line-height: 1.5;
}

.retry-btn {
  margin-top: 16px;
  padding: 6px 20px;
  border: 1px solid rgba(245, 160, 177, 0.4);
  border-radius: 14px;
  background: rgba(245, 160, 177, 0.1);
  color: #f5a0b1;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.retry-btn:hover {
  background: rgba(245, 160, 177, 0.2);
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #c0b0b0;
  font-size: 13px;
}

.loading-icon {
  font-size: 32px;
  margin-bottom: 12px;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.4; transform: scale(0.95); }
  50% { opacity: 1; transform: scale(1.05); }
}
</style>
