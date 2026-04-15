/**
 * 配置存储模块 - 主进程端
 * 使用 electron-store 实现本地配置持久化
 */

import Store from 'electron-store'

/** 应用配置接口 */
export interface AppConfig {
  /** 窗口位置 */
  windowPosition: { x: number; y: number }
  /** 角色缩放比例 (0.5 - 2.0) */
  characterScale: number
  /** 音量 (0 - 100) */
  volume: number
  /** 声音开关 */
  soundEnabled: boolean
  /** 始终置顶 */
  alwaysOnTop: boolean
  /** 允许角色主动发声 */
  proactiveSoundEnabled: boolean
  /** 调试模式 */
  debugMode: boolean
  /** 当前角色模型路径 */
  currentModelPath: string
  /** 当前角色 ID（多角色系统） */
  currentCharacterId: string
  /** 聊天历史 */
  chatHistory: Array<{
    id: string
    role: 'user' | 'character'
    content: string
    timestamp: number
  }>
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
  currentCharacterId: 'shizuku',
  chatHistory: []
}

/** 配置存储实例 */
export let configStore: Store<AppConfig> | null = null

/** 初始化配置存储 */
export function initConfigStore(): void {
  try {
    configStore = new Store<AppConfig>({
      name: 'livelumi-config',
      defaults: DEFAULT_CONFIG,
      // 配置文件损坏时自动重置为默认值
      clearInvalidConfig: true
    })
    console.log('[ConfigStore] 配置存储初始化成功')
    console.log('[ConfigStore] 配置文件路径:', configStore.path)
  } catch (error) {
    console.error('[ConfigStore] 配置存储初始化失败，使用默认配置:', error)
    // 如果初始化失败，创建一个内存中的配置对象
    configStore = null
  }
}

/** 获取配置项 */
export function getConfig(key: string): unknown {
  if (!configStore) {
    return (DEFAULT_CONFIG as Record<string, unknown>)[key]
  }
  try {
    return configStore.get(key as keyof AppConfig)
  } catch {
    return (DEFAULT_CONFIG as Record<string, unknown>)[key]
  }
}

/** 设置配置项 */
export function setConfig(key: string, value: unknown): void {
  if (!configStore) return
  try {
    configStore.set(key as keyof AppConfig, value as never)
  } catch (error) {
    console.error(`[ConfigStore] 设置配置项 ${key} 失败:`, error)
  }
}

/** 获取所有配置 */
export function getAllConfig(): AppConfig {
  if (!configStore) {
    return { ...DEFAULT_CONFIG }
  }
  try {
    return configStore.store
  } catch {
    return { ...DEFAULT_CONFIG }
  }
}

/** 重置配置为默认值 */
export function resetConfig(): void {
  if (!configStore) return
  try {
    configStore.clear()
    // 重新设置默认值
    Object.entries(DEFAULT_CONFIG).forEach(([key, value]) => {
      configStore!.set(key as keyof AppConfig, value as never)
    })
    console.log('[ConfigStore] 配置已重置为默认值')
  } catch (error) {
    console.error('[ConfigStore] 重置配置失败:', error)
  }
}
