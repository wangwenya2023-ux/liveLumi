/**
 * 配置存储模块入口
 * 将在任务 3 中完整实现
 */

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
}

/** 默认配置 */
export const DEFAULT_CONFIG: AppConfig = {
  windowPosition: { x: -1, y: -1 }, // -1 表示使用默认位置
  characterScale: 1.0,
  volume: 50,
  soundEnabled: true,
  alwaysOnTop: true,
  proactiveSoundEnabled: true,
  debugMode: false,
  currentModelPath: 'resources/models/default/model.json',
  currentCharacterId: 'shizuku'
}

export default {}
