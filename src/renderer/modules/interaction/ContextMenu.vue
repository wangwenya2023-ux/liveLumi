<template>
  <Transition name="menu-fade">
    <div
      v-if="visible"
      class="context-menu-overlay"
      @click.self="hide"
      @contextmenu.prevent
    >
      <div class="context-menu" :style="menuStyle">
        <div class="menu-item" @click="handleCharacter">
          <span class="menu-icon">🎭</span>
          <span>切换角色</span>
        </div>
        <div class="menu-item" @click="handleChat">
          <span class="menu-icon">💬</span>
          <span>聊天</span>
        </div>
        <div class="menu-item" @click="handleSettings">
          <span class="menu-icon">⚙️</span>
          <span>设置</span>
        </div>
        <div class="menu-item" @click="handleResetPosition">
          <span class="menu-icon">📍</span>
          <span>重置位置</span>
        </div>
        <div class="menu-separator"></div>
        <div class="menu-item menu-item-danger" @click="handleQuit">
          <span class="menu-icon">🚪</span>
          <span>退出</span>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, inject } from 'vue'
import { interactionController } from './InteractionController'
import { useConfigStore } from '../store/configStore'

const visible = ref(false)
const menuPosition = ref({ x: 0, y: 0 })
const configStore = useConfigStore()

const toggleChat = inject<() => void>('toggleChat', () => {})
const toggleSettings = inject<() => void>('toggleSettings', () => {})
const toggleCharacterSelector = inject<() => void>('toggleCharacterSelector', () => {})

const menuStyle = computed(() => ({
  left: `${menuPosition.value.x}px`,
  top: `${menuPosition.value.y}px`
}))

function show(x: number, y: number) {
  menuPosition.value = { x, y }
  visible.value = true
}

function hide() {
  visible.value = false
}

function handleCharacter() {
  toggleCharacterSelector()
  hide()
}

function handleChat() {
  toggleChat()
  hide()
}

function handleSettings() {
  toggleSettings()
  hide()
}

async function handleResetPosition() {
  await configStore.resetWindowPosition()
  hide()
}

async function handleQuit() {
  await window.electronAPI?.app.quit()
}

onMounted(() => {
  // 注册右键菜单回调
  interactionController.setContextMenuCallback((x: number, y: number) => {
    show(x, y)
  })
})

onBeforeUnmount(() => {
  // 清理
})

defineExpose({ show, hide })
</script>

<style scoped>
.context-menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 200;
}

.context-menu {
  position: absolute;
  background: rgba(255, 252, 250, 0.96);
  border-radius: 14px;
  box-shadow: 0 4px 20px rgba(180, 140, 150, 0.2);
  backdrop-filter: blur(24px);
  border: 1px solid rgba(245, 160, 177, 0.15);
  padding: 6px;
  min-width: 150px;
  z-index: 201;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 14px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
  color: #5a4a4a;
  transition: all 0.15s ease;
}

.menu-item:hover {
  background: rgba(245, 160, 177, 0.1);
}

.menu-item:active {
  background: rgba(245, 160, 177, 0.18);
  transform: scale(0.98);
}

.menu-icon {
  font-size: 14px;
  width: 20px;
  text-align: center;
}

.menu-item-danger:hover {
  background: rgba(220, 100, 100, 0.08);
  color: #c06060;
}

.menu-separator {
  height: 1px;
  background: rgba(245, 160, 177, 0.12);
  margin: 4px 10px;
}

/* 菜单出现/消失动画 */
.menu-fade-enter-active {
  transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.menu-fade-leave-active {
  transition: all 0.15s ease-in;
}

.menu-fade-enter-from {
  opacity: 0;
  transform: scale(0.92);
}

.menu-fade-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
