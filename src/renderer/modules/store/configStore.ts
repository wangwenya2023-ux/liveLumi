/**
 * 配置存储 Pinia Store - 渲染进程端
 * 通过 IPC 与主进程的 electron-store 通信
 */

import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { getCharacterById, DEFAULT_CHARACTER_ID } from '../character/characters'

/** 应用配置接口 */
export interface AppConfig {
  windowPosition: { x: number; y: number }
  characterScale: number
  volume: number
  soundEnabled: boolean
  alwaysOnTop: boolean
  proactiveSoundEnabled: boolean
  debugMode: boolean
  currentModelPath: string
  currentCharacterId: string
}

/** 默认配置 */
const DEFAULT_CONFIG: AppConfig = {
  windowPosition: { x: -1, y: -1 },
  characterScale: 1.0,
  volume: 50,
  soundEnabled: true,
  alwaysOnTop: true,
  proactiveSoundEnabled: true,
  debugMode: false,
  currentModelPath: 'resources/models/default/model.json',
  currentCharacterId: 'shizuku'
}

export const useConfigStore = defineStore('config', () => {
  // 响应式配置状态
  const config = ref<AppConfig>({ ...DEFAULT_CONFIG })
  const isLoaded = ref(false)

  /** 从主进程加载所有配置 */
  async function loadConfig(): Promise<void> {
    try {
      const allConfig = await window.electronAPI.store.getAll()
      if (allConfig) {
        config.value = { ...DEFAULT_CONFIG, ...allConfig } as AppConfig
      }
      isLoaded.value = true
      console.log('[ConfigStore] 配置加载完成')
    } catch (error) {
      console.error('[ConfigStore] 配置加载失败，使用默认配置:', error)
      config.value = { ...DEFAULT_CONFIG }
      isLoaded.value = true
    }
  }

  /** 更新单个配置项并同步到主进程 */
  async function updateConfig<K extends keyof AppConfig>(key: K, value: AppConfig[K]): Promise<void> {
    config.value[key] = value
    try {
      await window.electronAPI.store.set(key, value)
    } catch (error) {
      console.error(`[ConfigStore] 同步配置项 ${key} 失败:`, error)
    }
  }

  /** 重置所有配置为默认值 */
  async function resetAllConfig(): Promise<void> {
    try {
      await window.electronAPI.store.reset()
      config.value = { ...DEFAULT_CONFIG }
      console.log('[ConfigStore] 配置已重置')
    } catch (error) {
      console.error('[ConfigStore] 重置配置失败:', error)
    }
  }

  // ===== 便捷的配置修改方法 =====

  /** 设置角色缩放 */
  async function setCharacterScale(scale: number): Promise<void> {
    const clampedScale = Math.max(0.5, Math.min(2.0, scale))
    await updateConfig('characterScale', clampedScale)
  }

  /** 设置音量 */
  async function setVolume(volume: number): Promise<void> {
    const clampedVolume = Math.max(0, Math.min(100, volume))
    await updateConfig('volume', clampedVolume)
  }

  /** 切换声音开关 */
  async function toggleSound(): Promise<void> {
    await updateConfig('soundEnabled', !config.value.soundEnabled)
  }

  /** 切换始终置顶 */
  async function toggleAlwaysOnTop(): Promise<void> {
    const newValue = !config.value.alwaysOnTop
    await updateConfig('alwaysOnTop', newValue)
    await window.electronAPI.window.setAlwaysOnTop(newValue)
  }

  /** 切换主动发声 */
  async function toggleProactiveSound(): Promise<void> {
    await updateConfig('proactiveSoundEnabled', !config.value.proactiveSoundEnabled)
  }

  /** 切换调试模式 */
  async function toggleDebugMode(): Promise<void> {
    await updateConfig('debugMode', !config.value.debugMode)
  }

  /** 重置窗口位置 */
  async function resetWindowPosition(): Promise<void> {
    const newPos = await window.electronAPI.window.resetPosition()
    if (newPos) {
      await updateConfig('windowPosition', { x: newPos[0], y: newPos[1] })
    }
  }

  /** 切换角色 */
  async function switchCharacter(characterId: string): Promise<void> {
    const character = getCharacterById(characterId)
    await updateConfig('currentCharacterId', character.id)
    await updateConfig('currentModelPath', character.modelPath)
    // 触发角色切换事件，由 Live2DRenderer 监听并重新加载模型
    window.dispatchEvent(new CustomEvent('character-switch', { detail: { characterId: character.id } }))
  }

  return {
    config,
    isLoaded,
    loadConfig,
    updateConfig,
    resetAllConfig,
    setCharacterScale,
    setVolume,
    toggleSound,
    toggleAlwaysOnTop,
    toggleProactiveSound,
    toggleDebugMode,
    resetWindowPosition,
    switchCharacter
  }
})
