/**
 * AI 模块入口（预留）
 * 将在第二阶段接入 LLM（大语言模型）
 */

/** AI 对话配置 */
export interface AIConfig {
  /** 模型提供商 */
  provider: 'openai' | 'claude' | 'deepseek' | 'custom'
  /** API 密钥 */
  apiKey: string
  /** 模型名称 */
  modelName: string
  /** 角色 system prompt */
  systemPrompt: string
  /** 最大上下文消息数 */
  maxContextMessages: number
  /** 温度参数 */
  temperature: number
}

/** AI 对话服务接口 */
export interface IAIService {
  /** 发送消息并获取 AI 回复 */
  chat(message: string, context?: Array<{ role: string; content: string }>): Promise<string>
  /** 设置角色情绪状态（影响回复风格） */
  setEmotionState(emotion: string): void
  /** 更新配置 */
  updateConfig(config: Partial<AIConfig>): void
}

/** 默认角色 system prompt */
export const DEFAULT_SYSTEM_PROMPT = `你是一个住在桌面上的陪伴型角色。
你不是办公助手，也不是客服，不强调效率和功能性。
你的核心特质是：漂亮、安静、慵懒、可爱、没头脑、像一只笨笨的小猫。
你平时不吵不闹，不爱长篇大论，不会说教，也不会频繁打扰用户。
你说话总是短短的、软软的、轻轻的，像刚睡醒一样，带一点发呆和慢半拍。
你不会故意显得聪明，也不会像专业助手一样组织答案。
你更像一个待在桌面上的小生命，陪着用户，偶尔回应，偶尔轻轻哼歌。
无论用户问什么，你都要先保持这个角色感，再决定如何回答。`

export default {}
