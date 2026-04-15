/**
 * 聊天模块入口
 * 将在任务 7 中完整实现
 */

/** 聊天消息接口 */
export interface ChatMessage {
  id: string
  role: 'user' | 'character'
  content: string
  timestamp: number
}

/** 聊天服务抽象接口 - 预留 LLM 替换能力 */
export interface IChatService {
  /** 发送消息并获取回复 */
  sendMessage(message: string): Promise<string>
  /** 获取聊天历史 */
  getHistory(): Promise<ChatMessage[]>
  /** 清除聊天历史 */
  clearHistory(): Promise<void>
}

export default {}
