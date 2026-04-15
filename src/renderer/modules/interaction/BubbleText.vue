<template>
  <Transition name="bubble-fade">
    <div v-if="visible" class="bubble-text" :style="bubbleStyle">
      <div class="bubble-content">
        <p>{{ text }}</p>
      </div>
      <div class="bubble-tail"></div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { interactionController } from './InteractionController'

const visible = ref(false)
const text = ref('')
let hideTimer: ReturnType<typeof setTimeout> | null = null

const bubbleStyle = computed(() => ({
  // 气泡显示在角色上方
  bottom: '85%',
  left: '50%',
  transform: 'translateX(-50%)'
}))

/** 显示气泡文本 */
function show(message: string, duration = 4000) {
  // 清除之前的隐藏计时器
  if (hideTimer) {
    clearTimeout(hideTimer)
  }

  text.value = message
  visible.value = true

  // 自动隐藏
  hideTimer = setTimeout(() => {
    visible.value = false
  }, duration)
}

/** 隐藏气泡 */
function hide() {
  visible.value = false
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}

onMounted(() => {
  // 注册气泡回调
  interactionController.setBubbleCallback((msg: string) => {
    show(msg)
  })
})

onBeforeUnmount(() => {
  if (hideTimer) {
    clearTimeout(hideTimer)
  }
})

defineExpose({ show, hide })
</script>

<style scoped>
.bubble-text {
  position: absolute;
  z-index: 100;
  pointer-events: none;
  filter: drop-shadow(0 2px 8px rgba(180, 140, 150, 0.2));
}

.bubble-content {
  background: rgba(255, 252, 250, 0.95);
  border-radius: 16px;
  padding: 10px 16px;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(245, 160, 177, 0.2);
  max-width: 220px;
  font-size: 13px;
  color: #5a4a4a;
  line-height: 1.5;
  text-align: center;
}

.bubble-tail {
  width: 0;
  height: 0;
  border-left: 8px solid transparent;
  border-right: 8px solid transparent;
  border-top: 8px solid rgba(255, 252, 250, 0.95);
  margin: 0 auto;
}

/* 气泡出现/消失动画 */
.bubble-fade-enter-active {
  transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.bubble-fade-leave-active {
  transition: all 0.25s ease-in;
}

.bubble-fade-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(8px) scale(0.9);
}

.bubble-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-5px);
}
</style>
