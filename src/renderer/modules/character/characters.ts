/**
 * 角色配置模块
 * 配置驱动的多角色系统，支持角色切换、独立配置和后续扩展
 */

/** 角色动作配置 */
export interface CharacterMotionConfig {
  /** 动作组名称 */
  group: string
  /** 动作描述 */
  description?: string
  /** 动作优先级 (1=idle, 2=normal, 3=force) */
  priority?: number
}

/** 角色表情配置 */
export interface CharacterExpressionConfig {
  /** 表情 ID */
  id: string
  /** 表情描述 */
  description?: string
}

/** 角色语音配置（预留） */
export interface CharacterVoiceConfig {
  /** TTS 引擎标识 */
  engine?: string
  /** 语音角色 ID */
  voiceId?: string
  /** 语速 (0.5 - 2.0) */
  speed?: number
  /** 音调 (0.5 - 2.0) */
  pitch?: number
  /** 音色描述关键词 */
  style?: string
}

/** 角色 AI 人格配置（预留） */
export interface CharacterAIConfig {
  /** System Prompt */
  systemPrompt?: string
  /** 角色名称（对话中使用） */
  displayName?: string
  /** 说话风格关键词 */
  speakingStyle?: string[]
  /** 性格关键词 */
  personality?: string[]
}

/** 角色点击短语配置 */
export interface CharacterPhrasesConfig {
  /** 被点击时的短语 */
  touchPhrases: string[]
  /** 主动触发的短语 */
  proactivePhrases: string[]
}

/** 角色完整配置 */
export interface CharacterConfig {
  /** 角色唯一 ID */
  id: string
  /** 角色显示名称 */
  name: string
  /** 角色描述 */
  description: string
  /** 角色头像 emoji 或图片 URL */
  avatar: string
  /** 模型文件路径（本地路径或在线 URL） */
  modelPath: string
  /** 模型版本：cubism2 或 cubism4 */
  modelVersion: 'cubism2' | 'cubism4'
  /** 角色标签 */
  tags?: string[]
  /** 动作配置 */
  motions?: CharacterMotionConfig[]
  /** 表情配置 */
  expressions?: CharacterExpressionConfig[]
  /** 语音配置（预留） */
  voice?: CharacterVoiceConfig
  /** AI 人格配置（预留） */
  ai?: CharacterAIConfig
  /** 角色短语 */
  phrases?: CharacterPhrasesConfig
}

// ===== 内置角色配置 =====

/** Shizuku - Live2D 官方示例角色（Cubism 2） */
const SHIZUKU: CharacterConfig = {
  id: 'shizuku',
  name: '雫 (Shizuku)',
  description: '温柔安静的少女，Live2D 经典示例角色',
  avatar: '🌸',
  modelPath: 'https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display/test/assets/shizuku/shizuku.model.json',
  modelVersion: 'cubism2',
  tags: ['经典', '温柔', '少女'],
  motions: [
    { group: 'idle', description: '待机', priority: 1 },
    { group: 'tap_body', description: '点击身体', priority: 2 },
    { group: 'shake', description: '摇晃', priority: 2 },
    { group: 'pinch_in', description: '缩小', priority: 2 },
    { group: 'pinch_out', description: '放大', priority: 2 },
    { group: 'flick_head', description: '点击头部', priority: 3 }
  ],
  expressions: [
    { id: 'f01', description: '微笑' },
    { id: 'f02', description: '开心' },
    { id: 'f03', description: '自然' },
    { id: 'f04', description: '困惑' }
  ],
  voice: {
    style: '温柔、轻声、少女感'
  },
  ai: {
    systemPrompt: '你是雫（Shizuku），一个温柔安静的少女。你说话轻声细语，喜欢安静地陪伴别人。你不爱长篇大论，更喜欢用简短温柔的话语回应。',
    displayName: '雫',
    speakingStyle: ['温柔', '轻声', '简短'],
    personality: ['温柔', '安静', '体贴', '害羞']
  },
  phrases: {
    touchPhrases: [
      '嗯……你在叫我呀。',
      '唔……怎么了？',
      '嘿嘿。',
      '别戳我啦……',
      '嗯？',
      '我在呢。',
      '干嘛呀……',
      '唔……有点痒。',
      '你好呀~',
      '我刚刚在发呆。'
    ],
    proactivePhrases: [
      '嗯……你在忙吗？',
      '我有点困困的。',
      '今天天气怎么样呀……',
      '那我陪你待一会儿。',
      '唔……好无聊。',
      '你回来啦。',
      '嗯……',
      '我刚刚好像睡着了。',
      '你在做什么呀？',
      '那你先休息一下嘛。'
    ]
  }
}

/** Haru - Live2D 官方示例角色（Cubism 4） */
const HARU: CharacterConfig = {
  id: 'haru',
  name: '春 (Haru)',
  description: '活泼开朗的元气少女，Cubism 4 高精度模型',
  avatar: '🌷',
  modelPath: 'https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display/test/assets/haru/haru_greeter_t03.model3.json',
  modelVersion: 'cubism4',
  tags: ['元气', '活泼', '高精度'],
  motions: [
    { group: 'Idle', description: '待机', priority: 1 },
    { group: 'Tap', description: '点击反应', priority: 2 }
  ],
  expressions: [],
  voice: {
    style: '元气、明亮、活泼'
  },
  ai: {
    systemPrompt: '你是春（Haru），一个活泼开朗的元气少女。你说话充满活力，喜欢用感叹号，偶尔会蹦出一些可爱的语气词。但你也不会太吵闹，懂得适时安静。',
    displayName: '春',
    speakingStyle: ['活泼', '元气', '可爱'],
    personality: ['开朗', '活泼', '热情', '元气']
  },
  phrases: {
    touchPhrases: [
      '哎呀！你点我干嘛~',
      '嘿！你好呀！',
      '哈哈，被你发现了！',
      '嗯嗯！我在这里！',
      '你想跟我玩吗？',
      '哇，你来啦！',
      '嘻嘻~',
      '别闹啦~',
      '我正在练习新动作呢！',
      '你今天看起来心情不错呀！'
    ],
    proactivePhrases: [
      '嘿！你在忙什么呀？',
      '好无聊啊……陪我聊天嘛！',
      '今天也要加油哦！',
      '我刚刚学了一个新表情！',
      '你有没有觉得今天特别好？',
      '啊……好想出去玩。',
      '嘿嘿，我一直在看着你哦~',
      '休息一下吧！',
      '你猜我刚才在想什么？',
      '我觉得你很厉害！'
    ]
  }
}

/** Hijiki - 可爱猫咪角色（Cubism 2） */
const HIJIKI: CharacterConfig = {
  id: 'hijiki',
  name: '小黑 (Hijiki)',
  description: '慵懒可爱的黑猫，适合喜欢猫咪的你',
  avatar: '🐱',
  modelPath: 'https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display/test/assets/shizuku/shizuku.model.json',
  modelVersion: 'cubism2',
  tags: ['猫咪', '慵懒', '可爱'],
  motions: [
    { group: 'idle', description: '待机', priority: 1 },
    { group: 'tap_body', description: '摸摸', priority: 2 },
    { group: 'flick_head', description: '摸头', priority: 3 }
  ],
  expressions: [
    { id: 'f01', description: '眯眼' },
    { id: 'f02', description: '开心' }
  ],
  voice: {
    style: '慵懒、软糯、猫咪感'
  },
  ai: {
    systemPrompt: '你是小黑（Hijiki），一只住在桌面上的慵懒黑猫。你用猫咪的方式说话，偶尔会"喵"一下。你很懒，喜欢睡觉和发呆，但对主人很依赖。说话简短，带点猫咪的慵懒感。',
    displayName: '小黑',
    speakingStyle: ['慵懒', '简短', '猫咪语气'],
    personality: ['慵懒', '可爱', '黏人', '贪睡']
  },
  phrases: {
    touchPhrases: [
      '喵……别碰我。',
      '喵？',
      '呼噜呼噜……',
      '喵……还想睡。',
      '嗯……喵。',
      '别闹……困。',
      '喵呜~',
      '……你手好暖。',
      '喵……再摸摸。',
      '哈欠……'
    ],
    proactivePhrases: [
      '喵……好无聊。',
      '……想睡觉了。',
      '喵……你在吗？',
      '呼噜……',
      '喵……肚子饿了。',
      '……好困。',
      '喵~',
      '……你怎么还不理我。',
      '喵……外面好像有鸟。',
      '……算了，继续睡。'
    ]
  }
}

// ===== 角色注册表 =====

/** 所有可用角色列表 */
export const CHARACTER_LIST: CharacterConfig[] = [
  SHIZUKU,
  HARU,
  HIJIKI
]

/** 角色 ID 到配置的映射 */
export const CHARACTER_MAP: Record<string, CharacterConfig> = {}
CHARACTER_LIST.forEach(c => {
  CHARACTER_MAP[c.id] = c
})

/** 默认角色 ID */
export const DEFAULT_CHARACTER_ID = 'shizuku'

/**
 * 根据 ID 获取角色配置
 * @param id 角色 ID
 * @returns 角色配置，找不到则返回默认角色
 */
export function getCharacterById(id: string): CharacterConfig {
  return CHARACTER_MAP[id] || CHARACTER_MAP[DEFAULT_CHARACTER_ID]
}

/**
 * 获取角色的点击短语
 * @param id 角色 ID
 * @returns 随机一条点击短语
 */
export function getRandomTouchPhrase(id: string): string {
  const character = getCharacterById(id)
  const phrases = character.phrases?.touchPhrases || SHIZUKU.phrases!.touchPhrases
  return phrases[Math.floor(Math.random() * phrases.length)]
}

/**
 * 获取角色的主动短语
 * @param id 角色 ID
 * @returns 随机一条主动短语
 */
export function getRandomProactivePhrase(id: string): string {
  const character = getCharacterById(id)
  const phrases = character.phrases?.proactivePhrases || SHIZUKU.phrases!.proactivePhrases
  return phrases[Math.floor(Math.random() * phrases.length)]
}
