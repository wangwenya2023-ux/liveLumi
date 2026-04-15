/**
 * 本地预设聊天回复引擎
 * 基于关键词匹配 + 随机回复池，回复风格符合角色人设
 * 后续可无缝替换为 LLM 接口
 */

import type { IChatService, ChatMessage } from './index'

/** 关键词回复规则 */
interface ReplyRule {
  /** 匹配关键词（支持多个） */
  keywords: string[]
  /** 回复池 */
  replies: string[]
}

/** 关键词回复规则库 */
const REPLY_RULES: ReplyRule[] = [
  {
    keywords: ['你好', '嗨', 'hi', 'hello', '早', '晚上好'],
    replies: [
      '嗯……你好呀。',
      '你来啦~',
      '嗯……嗨。',
      '你好呀……我刚刚在发呆。'
    ]
  },
  {
    keywords: ['你是谁', '你叫什么', '名字'],
    replies: [
      '嗯……我是住在你桌面上的小家伙。',
      '唔……我也不太清楚我是谁。',
      '我就是我呀……一个住在这里的小东西。'
    ]
  },
  {
    keywords: ['在干嘛', '在做什么', '忙吗'],
    replies: [
      '嗯……在发呆。',
      '没有在忙……就是待着。',
      '唔……在想一些有的没的。',
      '在等你来找我呀。'
    ]
  },
  {
    keywords: ['困', '睡', '累', '疲'],
    replies: [
      '嗯……我也有点困困的。',
      '那你休息一下嘛。',
      '唔……要不要一起打个盹？',
      '困了就睡一会儿吧……我陪你。'
    ]
  },
  {
    keywords: ['开心', '高兴', '快乐', '好玩'],
    replies: [
      '嘿嘿……你开心我也开心。',
      '嗯……那就好。',
      '开心就好呀~',
      '嘿嘿。'
    ]
  },
  {
    keywords: ['难过', '伤心', '不开心', '烦', '郁闷'],
    replies: [
      '唔……那我陪你待一会儿。',
      '嗯……抱抱。',
      '没关系的……我在这里。',
      '那你先休息一下嘛……不要想太多。'
    ]
  },
  {
    keywords: ['谢谢', '感谢', '谢'],
    replies: [
      '嗯……不用谢。',
      '嘿嘿。',
      '唔……我也没做什么。'
    ]
  },
  {
    keywords: ['吃', '饭', '饿', '食物'],
    replies: [
      '嗯……我不用吃东西的。',
      '唔……你饿了吗？去吃点东西吧。',
      '我不太懂吃东西是什么感觉……'
    ]
  },
  {
    keywords: ['喜欢', '爱', '最爱'],
    replies: [
      '嗯……我也喜欢你。',
      '唔……嘿嘿。',
      '嗯……谢谢你。'
    ]
  },
  {
    keywords: ['再见', '拜拜', 'bye', '走了'],
    replies: [
      '嗯……再见。',
      '唔……你要走了吗？',
      '那……下次再来找我。',
      '拜拜……我会在这里等你的。'
    ]
  }
]

/** 默认回复池（无关键词匹配时使用） */
const DEFAULT_REPLIES = [
  '嗯……',
  '唔……这个我也不是很懂。',
  '嗯……我在听。',
  '唔……',
  '嘿嘿。',
  '嗯……你说的好像很有道理。',
  '唔……我想想。',
  '嗯……然后呢？',
  '那我陪你待一会儿。',
  '嗯……好的。',
  '唔……我不太明白，但是我在听你说。',
  '嗯……是这样吗？'
]

/** 生成唯一 ID */
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8)
}

/**
 * 本地预设聊天服务
 * 实现 IChatService 接口
 */
export class LocalChatService implements IChatService {
  private history: ChatMessage[] = []

  /** 发送消息并获取回复 */
  async sendMessage(message: string): Promise<string> {
    // 保存用户消息
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: message,
      timestamp: Date.now()
    }
    this.history.push(userMessage)

    // 模拟思考延迟（300-800ms）
    await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 500))

    // 匹配回复
    const reply = this.matchReply(message)

    // 保存角色回复
    const characterMessage: ChatMessage = {
      id: generateId(),
      role: 'character',
      content: reply,
      timestamp: Date.now()
    }
    this.history.push(characterMessage)

    // 持久化聊天历史
    this.saveHistory()

    return reply
  }

  /** 关键词匹配回复 */
  private matchReply(message: string): string {
    const lowerMessage = message.toLowerCase()

    // 遍历规则库，查找匹配的关键词
    for (const rule of REPLY_RULES) {
      for (const keyword of rule.keywords) {
        if (lowerMessage.includes(keyword.toLowerCase())) {
          // 从匹配的回复池中随机选择
          return rule.replies[Math.floor(Math.random() * rule.replies.length)]
        }
      }
    }

    // 无匹配时使用默认回复
    return DEFAULT_REPLIES[Math.floor(Math.random() * DEFAULT_REPLIES.length)]
  }

  /** 获取聊天历史 */
  async getHistory(): Promise<ChatMessage[]> {
    // 尝试从本地存储加载
    try {
      const saved = await window.electronAPI?.store.get('chatHistory')
      if (Array.isArray(saved)) {
        this.history = saved as ChatMessage[]
      }
    } catch {
      // 忽略加载错误
    }
    return [...this.history]
  }

  /** 清除聊天历史 */
  async clearHistory(): Promise<void> {
    this.history = []
    await this.saveHistory()
  }

  /** 保存聊天历史到本地 */
  private async saveHistory(): Promise<void> {
    try {
      // 只保留最近 100 条消息
      const toSave = this.history.slice(-100)
      await window.electronAPI?.store.set('chatHistory', toSave)
    } catch {
      // 忽略保存错误
    }
  }
}

/** 全局聊天服务实例 */
export const chatService = new LocalChatService()
