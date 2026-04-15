/**
 * 资源管理模块入口
 * 管理 Live2D 模型、动作、语音、表情等资源
 * 预留多角色切换、换装系统、节日皮肤等扩展能力
 */

/** 角色模型资源信息 */
export interface CharacterModel {
  /** 模型唯一标识 */
  id: string
  /** 模型名称 */
  name: string
  /** 模型文件路径（.model3.json） */
  modelPath: string
  /** 缩略图路径 */
  thumbnailPath?: string
  /** 模型描述 */
  description?: string
}

/** 资源管理器接口 */
export interface IResourceManager {
  /** 获取所有可用角色模型 */
  getAvailableModels(): Promise<CharacterModel[]>
  /** 获取当前角色模型 */
  getCurrentModel(): CharacterModel | null
  /** 切换角色模型 */
  switchModel(modelId: string): Promise<void>
  /** 获取模型文件的完整路径 */
  resolveModelPath(relativePath: string): string
}

export default {}
