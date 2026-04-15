<template>
  <Transition name="panel-slide">
    <div v-if="true" class="settings-panel panel">
      <div class="settings-header">
        <span class="settings-title">⚙️ 设置</span>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>

      <div class="settings-content">
        <!-- 声音开关 -->
        <div class="setting-item">
          <div class="setting-label">
            <span class="setting-icon">🔊</span>
            <span>声音</span>
          </div>
          <label class="toggle">
            <input
              type="checkbox"
              :checked="configStore.config.soundEnabled"
              @change="configStore.toggleSound()"
            />
            <span class="toggle-slider"></span>
          </label>
        </div>

        <!-- 音量调节 -->
        <div class="setting-item setting-item-column">
          <div class="setting-label">
            <span class="setting-icon">🎵</span>
            <span>音量</span>
            <span class="setting-value">{{ configStore.config.volume }}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            :value="configStore.config.volume"
            class="slider"
            @input="onVolumeChange"
          />
        </div>

        <!-- 始终置顶 -->
        <div class="setting-item">
          <div class="setting-label">
            <span class="setting-icon">📌</span>
            <span>始终置顶</span>
          </div>
          <label class="toggle">
            <input
              type="checkbox"
              :checked="configStore.config.alwaysOnTop"
              @change="configStore.toggleAlwaysOnTop()"
            />
            <span class="toggle-slider"></span>
          </label>
        </div>

        <!-- 角色大小 -->
        <div class="setting-item setting-item-column">
          <div class="setting-label">
            <span class="setting-icon">🔍</span>
            <span>角色大小</span>
            <span class="setting-value">{{ Math.round(configStore.config.characterScale * 100) }}%</span>
          </div>
          <input
            type="range"
            min="50"
            max="200"
            :value="configStore.config.characterScale * 100"
            class="slider"
            @input="onScaleChange"
          />
        </div>

        <!-- 位置重置 -->
        <div class="setting-item">
          <div class="setting-label">
            <span class="setting-icon">📍</span>
            <span>角色位置</span>
          </div>
          <button class="action-btn" @click="configStore.resetWindowPosition()">
            重置
          </button>
        </div>

        <!-- 主动发声 -->
        <div class="setting-item">
          <div class="setting-label">
            <span class="setting-icon">💬</span>
            <span>主动发声</span>
          </div>
          <label class="toggle">
            <input
              type="checkbox"
              :checked="configStore.config.proactiveSoundEnabled"
              @change="configStore.toggleProactiveSound()"
            />
            <span class="toggle-slider"></span>
          </label>
        </div>

        <!-- 调试模式 -->
        <div class="setting-item">
          <div class="setting-label">
            <span class="setting-icon">🔧</span>
            <span>调试模式</span>
          </div>
          <label class="toggle">
            <input
              type="checkbox"
              :checked="configStore.config.debugMode"
              @change="onToggleDebug"
            />
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>

      <div class="settings-footer">
        <span class="version-text">LiveLumi v0.1.0</span>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { inject } from 'vue'
import { useConfigStore } from '../store/configStore'

defineEmits<{
  close: []
}>()

const configStore = useConfigStore()
const toggleDebug = inject<() => void>('toggleDebug', () => {})

/** 音量变化处理 */
function onVolumeChange(event: Event) {
  const target = event.target as HTMLInputElement
  configStore.setVolume(parseInt(target.value))
}

/** 缩放变化处理 */
function onScaleChange(event: Event) {
  const target = event.target as HTMLInputElement
  configStore.setCharacterScale(parseInt(target.value) / 100)
}

/** 切换调试模式 */
function onToggleDebug() {
  configStore.toggleDebugMode()
  toggleDebug()
}
</script>

<style scoped>
.settings-panel {
  position: absolute;
  right: 100%;
  top: 50%;
  transform: translateY(-50%);
  width: 270px;
  margin-right: 12px;
  z-index: 150;
  overflow: hidden;
}

.settings-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(245, 160, 177, 0.12);
}

.settings-title {
  font-size: 14px;
  font-weight: 500;
  color: #5a4a4a;
}

.close-btn {
  background: none;
  border: none;
  color: #c0b0b0;
  cursor: pointer;
  font-size: 14px;
  padding: 4px 8px;
  border-radius: 8px;
  transition: all 0.15s ease;
}

.close-btn:hover {
  background: rgba(245, 160, 177, 0.1);
  color: #9a8a8a;
}

.settings-content {
  padding: 8px 12px;
  max-height: 400px;
  overflow-y: auto;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 8px;
  border-radius: 10px;
  transition: background 0.15s ease;
}

.setting-item:hover {
  background: rgba(245, 160, 177, 0.04);
}

.setting-item-column {
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}

.setting-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #5a4a4a;
}

.setting-icon {
  font-size: 15px;
  width: 22px;
  text-align: center;
}

.setting-value {
  margin-left: auto;
  font-size: 12px;
  color: #c0b0b0;
  font-variant-numeric: tabular-nums;
}

/* Toggle 开关 */
.toggle {
  position: relative;
  display: inline-block;
  width: 40px;
  height: 22px;
  flex-shrink: 0;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #e0d8d8;
  border-radius: 22px;
  transition: all 0.25s ease;
}

.toggle-slider::before {
  content: '';
  position: absolute;
  height: 18px;
  width: 18px;
  left: 2px;
  bottom: 2px;
  background: white;
  border-radius: 50%;
  transition: all 0.25s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.toggle input:checked + .toggle-slider {
  background: linear-gradient(135deg, #f5a0b1, #e8899c);
}

.toggle input:checked + .toggle-slider::before {
  transform: translateX(18px);
}

/* Slider 滑块 */
.slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 4px;
  border-radius: 4px;
  background: #e8e0e0;
  outline: none;
  transition: all 0.15s ease;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f5a0b1, #e8899c);
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(245, 160, 177, 0.3);
  transition: all 0.15s ease;
}

.slider::-webkit-slider-thumb:hover {
  transform: scale(1.15);
  box-shadow: 0 2px 8px rgba(245, 160, 177, 0.4);
}

/* 操作按钮 */
.action-btn {
  background: rgba(245, 160, 177, 0.1);
  color: #f5a0b1;
  border: 1px solid rgba(245, 160, 177, 0.2);
  border-radius: 8px;
  padding: 5px 14px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: inherit;
}

.action-btn:hover {
  background: rgba(245, 160, 177, 0.18);
}

.action-btn:active {
  transform: scale(0.97);
}

.settings-footer {
  padding: 8px 16px 12px;
  text-align: center;
  border-top: 1px solid rgba(245, 160, 177, 0.08);
}

.version-text {
  font-size: 11px;
  color: #d0c0c0;
}

/* 面板滑入/滑出动画 */
.panel-slide-enter-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.panel-slide-leave-active {
  transition: all 0.2s ease-in;
}

.panel-slide-enter-from {
  opacity: 0;
  transform: translateY(-50%) translateX(20px);
}

.panel-slide-leave-to {
  opacity: 0;
  transform: translateY(-50%) translateX(20px);
}
</style>
