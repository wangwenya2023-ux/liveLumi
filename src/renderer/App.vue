<template>
  <div
    ref="appContainer"
    class="app-container"
    @contextmenu.prevent
  >
    <!-- Live2D 角色渲染区域 -->
    <div class="character-area">
      <Live2DRenderer ref="rendererRef" />
    </div>

    <!-- 气泡文本组件 -->
    <BubbleText ref="bubbleRef" />

    <!-- 右键菜单 -->
    <ContextMenu ref="menuRef" />

    <!-- 聊天面板 -->
    <Transition name="panel-slide-left">
      <ChatPanel v-if="showChat" @close="showChat = false" />
    </Transition>

    <!-- 设置面板 -->
    <Transition name="panel-slide-left">
      <SettingsPanel v-if="showSettings" @close="showSettings = false" />
    </Transition>

    <!-- 角色选择面板 -->
    <CharacterSelector :visible="showCharacterSelector" @close="showCharacterSelector = false" />

    <!-- 调试面板 -->
    <Transition name="fade">
      <DebugPanel v-if="configStore.config.debugMode" />
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, provide, onMounted, onBeforeUnmount } from 'vue'
import Live2DRenderer from './modules/live2d-renderer/Live2DRenderer.vue'
import BubbleText from './modules/interaction/BubbleText.vue'
import ContextMenu from './modules/interaction/ContextMenu.vue'
import ChatPanel from './modules/chat/ChatPanel.vue'
import SettingsPanel from './modules/settings/SettingsPanel.vue'
import DebugPanel from './modules/settings/DebugPanel.vue'
import CharacterSelector from './modules/character/CharacterSelector.vue'
import { useConfigStore } from './modules/store/configStore'
import { characterStateMachine } from './modules/character-state'
import { interactionController } from './modules/interaction/InteractionController'
import { live2dRenderer } from './modules/live2d-renderer/Live2DRendererService'

// 配置存储
const configStore = useConfigStore()

// 组件引用
const appContainer = ref<HTMLDivElement>()
const rendererRef = ref()
const bubbleRef = ref()
const menuRef = ref()

// 面板显示状态
const showChat = ref(false)
const showSettings = ref(false)
const showCharacterSelector = ref(false)

// 提供面板控制方法给子组件
provide('toggleChat', () => {
  showChat.value = !showChat.value
  if (showChat.value) {
    showSettings.value = false
    showCharacterSelector.value = false
  }
})
provide('toggleSettings', () => {
  showSettings.value = !showSettings.value
  if (showSettings.value) {
    showChat.value = false
    showCharacterSelector.value = false
  }
})
provide('toggleCharacterSelector', () => {
  showCharacterSelector.value = !showCharacterSelector.value
  if (showCharacterSelector.value) {
    showChat.value = false
    showSettings.value = false
  }
})
provide('toggleDebug', () => {
  // 调试模式由 configStore 控制
})
provide('showChat', showChat)
provide('showSettings', showSettings)
provide('showCharacterSelector', showCharacterSelector)

/** 初始化应用 */
async function initApp() {
  // 1. 加载配置
  await configStore.loadConfig()

  // 2. 初始化交互控制器
  if (appContainer.value) {
    interactionController.init(appContainer.value)
    // 设置当前角色 ID
    interactionController.setCharacterId(configStore.config.currentCharacterId || 'shizuku')
  }

  // 3. 启动状态机
  characterStateMachine.start()

  // 4. 性能优化：无面板打开时降低帧率
  updateRenderPerformance()

  console.log('[App] 应用初始化完成')
}

/** 处理角色切换事件，同步更新交互控制器的角色 ID */
function onCharacterSwitch(event: Event) {
  const detail = (event as CustomEvent).detail
  if (detail?.characterId) {
    interactionController.setCharacterId(detail.characterId)
  }
}

/** 根据面板状态调整渲染性能 */
function updateRenderPerformance() {
  const hasOpenPanel = showChat.value || showSettings.value
  // 有面板打开时使用正常帧率，否则降低帧率节省资源
  live2dRenderer.setTargetFPS(hasOpenPanel ? 60 : 30)
}

onMounted(() => {
  initApp()
  window.addEventListener('character-switch', onCharacterSwitch)
})

onBeforeUnmount(() => {
  window.removeEventListener('character-switch', onCharacterSwitch)
  characterStateMachine.stop()
  interactionController.destroy()
})
</script>

<style scoped>
.app-container {
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: visible;
  background: transparent;
}

.character-area {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}

/* 面板从右侧滑入动画 */
.panel-slide-left-enter-active {
  transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.panel-slide-left-leave-active {
  transition: all 0.2s ease-in;
}

.panel-slide-left-enter-from {
  opacity: 0;
  transform: translateY(-50%) translateX(20px);
}

.panel-slide-left-leave-to {
  opacity: 0;
  transform: translateY(-50%) translateX(20px);
}

/* 淡入淡出动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
