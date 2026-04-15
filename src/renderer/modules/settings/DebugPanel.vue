<template>
  <Transition name="fade">
    <div v-if="true" class="debug-panel">
      <div class="debug-title">🔧 调试信息</div>
      <div class="debug-item">
        <span class="debug-label">状态：</span>
        <span class="debug-value">{{ currentState }}</span>
      </div>
      <div class="debug-item">
        <span class="debug-label">FPS：</span>
        <span class="debug-value">{{ fps }}</span>
      </div>
      <div class="debug-item">
        <span class="debug-label">位置：</span>
        <span class="debug-value">{{ windowPosition }}</span>
      </div>
      <div class="debug-item">
        <span class="debug-label">缩放：</span>
        <span class="debug-value">{{ Math.round(configStore.config.characterScale * 100) }}%</span>
      </div>
      <div class="debug-item">
        <span class="debug-label">置顶：</span>
        <span class="debug-value">{{ configStore.config.alwaysOnTop ? '是' : '否' }}</span>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { characterStateMachine, CharacterState } from '../character-state'
import { live2dRenderer } from '../live2d-renderer/Live2DRendererService'
import { useConfigStore } from '../store/configStore'

const configStore = useConfigStore()
const currentState = ref<string>(CharacterState.IDLE)
const fps = ref(0)
const windowPosition = ref('--')

let updateTimer: ReturnType<typeof setInterval> | null = null

/** 状态变更回调 */
function onStateChange(_from: CharacterState, to: CharacterState) {
  currentState.value = to
}

/** 定时更新调试信息 */
function startUpdating() {
  updateTimer = setInterval(async () => {
    // 更新 FPS
    fps.value = live2dRenderer.getFPS()

    // 更新窗口位置
    try {
      const pos = await window.electronAPI?.window.getPosition()
      if (pos) {
        windowPosition.value = `${pos[0]}, ${pos[1]}`
      }
    } catch {
      // 忽略
    }
  }, 1000)
}

onMounted(() => {
  characterStateMachine.onStateChange(onStateChange)
  currentState.value = characterStateMachine.getCurrentState()
  startUpdating()
})

onBeforeUnmount(() => {
  characterStateMachine.offStateChange(onStateChange)
  if (updateTimer) {
    clearInterval(updateTimer)
  }
})
</script>

<style scoped>
.debug-panel {
  position: absolute;
  left: 8px;
  bottom: 8px;
  background: rgba(0, 0, 0, 0.65);
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 11px;
  color: #aaffaa;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  z-index: 300;
  pointer-events: none;
  backdrop-filter: blur(8px);
  min-width: 140px;
}

.debug-title {
  font-size: 12px;
  margin-bottom: 6px;
  color: #ffcc66;
  font-weight: 600;
}

.debug-item {
  display: flex;
  gap: 4px;
  line-height: 1.7;
}

.debug-label {
  color: #88aacc;
}

.debug-value {
  color: #aaffaa;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
