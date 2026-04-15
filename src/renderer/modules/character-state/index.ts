/**
 * 角色状态机系统
 * 基于有限状态机（FSM）架构，管理角色的各种状态和状态转换
 */

import { live2dRenderer } from '../live2d-renderer/Live2DRendererService'

// ===== 状态枚举 =====

/** 角色状态 */
export enum CharacterState {
  IDLE = 'idle',
  BLINK = 'blink',
  SLEEPY = 'sleepy',
  RESTING = 'resting',
  TOUCHED = 'touched',
  HUMMING = 'humming',
  HAPPY = 'happy'
}

/** 状态转换事件 */
export enum StateEvent {
  /** 用户点击 */
  CLICK = 'click',
  /** 空闲超时（长时间无互动） */
  IDLE_TIMEOUT = 'idle_timeout',
  /** 随机触发 */
  RANDOM_TRIGGER = 'random_trigger',
  /** 动画播放结束 */
  ANIMATION_END = 'animation_end',
  /** 用户互动（任何形式） */
  INTERACTION = 'interaction',
  /** 眨眼触发 */
  BLINK_TRIGGER = 'blink_trigger'
}

// ===== 状态配置 =====

/** 状态配置接口 */
interface StateConfig {
  /** 状态对应的 Live2D 动作组名称 */
  motionGroup: string
  /** 动作优先级 (1=idle, 2=normal, 3=force) */
  motionPriority: number
  /** 状态持续时间（毫秒），-1 表示无限 */
  duration: number
  /** 状态结束后回到的默认状态 */
  fallbackState: CharacterState
  /** 是否可被打断 */
  interruptible: boolean
}

/** 各状态的默认配置 */
const STATE_CONFIGS: Record<CharacterState, StateConfig> = {
  [CharacterState.IDLE]: {
    motionGroup: 'idle',
    motionPriority: 1,
    duration: -1,
    fallbackState: CharacterState.IDLE,
    interruptible: true
  },
  [CharacterState.BLINK]: {
    motionGroup: 'blink',
    motionPriority: 1,
    duration: 500,
    fallbackState: CharacterState.IDLE,
    interruptible: true
  },
  [CharacterState.SLEEPY]: {
    motionGroup: 'sleepy',
    motionPriority: 2,
    duration: -1,
    fallbackState: CharacterState.SLEEPY,
    interruptible: true
  },
  [CharacterState.RESTING]: {
    motionGroup: 'resting',
    motionPriority: 1,
    duration: -1,
    fallbackState: CharacterState.RESTING,
    interruptible: true
  },
  [CharacterState.TOUCHED]: {
    motionGroup: 'touched',
    motionPriority: 3,
    duration: 2000,
    fallbackState: CharacterState.IDLE,
    interruptible: false
  },
  [CharacterState.HUMMING]: {
    motionGroup: 'humming',
    motionPriority: 2,
    duration: 5000,
    fallbackState: CharacterState.IDLE,
    interruptible: true
  },
  [CharacterState.HAPPY]: {
    motionGroup: 'happy',
    motionPriority: 2,
    duration: 3000,
    fallbackState: CharacterState.IDLE,
    interruptible: true
  }
}

// ===== 状态转换规则 =====

/** 状态转换规则 */
interface TransitionRule {
  from: CharacterState | '*'  // '*' 表示任意状态
  event: StateEvent
  to: CharacterState
  /** 转换条件（可选） */
  condition?: () => boolean
}

/** 默认状态转换规则 */
const DEFAULT_TRANSITIONS: TransitionRule[] = [
  // 点击 → 被触摸状态
  { from: '*', event: StateEvent.CLICK, to: CharacterState.TOUCHED },

  // 任何互动 → 回到 idle
  { from: CharacterState.SLEEPY, event: StateEvent.INTERACTION, to: CharacterState.IDLE },
  { from: CharacterState.RESTING, event: StateEvent.INTERACTION, to: CharacterState.IDLE },

  // 空闲超时 → 困倦/发呆
  { from: CharacterState.IDLE, event: StateEvent.IDLE_TIMEOUT, to: CharacterState.SLEEPY },

  // 眨眼
  { from: CharacterState.IDLE, event: StateEvent.BLINK_TRIGGER, to: CharacterState.BLINK },

  // 随机触发 → 哼歌/开心
  { from: CharacterState.IDLE, event: StateEvent.RANDOM_TRIGGER, to: CharacterState.HUMMING },
  { from: CharacterState.IDLE, event: StateEvent.RANDOM_TRIGGER, to: CharacterState.HAPPY },

  // 动画结束 → 回到 fallback 状态
  { from: CharacterState.BLINK, event: StateEvent.ANIMATION_END, to: CharacterState.IDLE },
  { from: CharacterState.TOUCHED, event: StateEvent.ANIMATION_END, to: CharacterState.IDLE },
  { from: CharacterState.HUMMING, event: StateEvent.ANIMATION_END, to: CharacterState.IDLE },
  { from: CharacterState.HAPPY, event: StateEvent.ANIMATION_END, to: CharacterState.IDLE }
]

// ===== 状态变更回调类型 =====
type StateChangeCallback = (from: CharacterState, to: CharacterState) => void

// ===== 状态机实现 =====

/**
 * 角色状态机
 * 管理角色状态的转换、定时器和动画触发
 */
export class CharacterStateMachine {
  private currentState: CharacterState = CharacterState.IDLE
  private transitions: TransitionRule[] = [...DEFAULT_TRANSITIONS]
  private stateChangeCallbacks: StateChangeCallback[] = []
  private isRunning = false

  // 定时器
  private blinkTimer: ReturnType<typeof setInterval> | null = null
  private idleTimer: ReturnType<typeof setTimeout> | null = null
  private randomTimer: ReturnType<typeof setInterval> | null = null
  private stateDurationTimer: ReturnType<typeof setTimeout> | null = null

  // 配置
  private lastInteractionTime = Date.now()
  private idleTimeoutMs = 10 * 60 * 1000  // 10 分钟
  private blinkIntervalMs = 3000           // 3 秒眨一次眼
  private randomTriggerIntervalMs = 60000  // 每分钟检查一次随机触发

  /** 获取当前状态 */
  getCurrentState(): CharacterState {
    return this.currentState
  }

  /** 获取状态配置 */
  getStateConfig(state: CharacterState): StateConfig {
    return STATE_CONFIGS[state]
  }

  /** 注册状态变更回调 */
  onStateChange(callback: StateChangeCallback): void {
    this.stateChangeCallbacks.push(callback)
  }

  /** 移除状态变更回调 */
  offStateChange(callback: StateChangeCallback): void {
    this.stateChangeCallbacks = this.stateChangeCallbacks.filter(cb => cb !== callback)
  }

  /** 记录用户互动时间 */
  recordInteraction(): void {
    this.lastInteractionTime = Date.now()
    // 如果当前在困倦/发呆状态，触发互动事件
    if (this.currentState === CharacterState.SLEEPY || this.currentState === CharacterState.RESTING) {
      this.dispatch(StateEvent.INTERACTION)
    }
    // 重置空闲计时器
    this.resetIdleTimer()
  }

  /**
   * 触发状态转换事件
   * @param event 事件类型
   */
  dispatch(event: StateEvent): void {
    if (!this.isRunning) return

    const currentConfig = STATE_CONFIGS[this.currentState]

    // 检查当前状态是否可被打断
    if (!currentConfig.interruptible && event !== StateEvent.ANIMATION_END) {
      return
    }

    // 查找匹配的转换规则
    const matchingRules = this.transitions.filter(rule => {
      const fromMatch = rule.from === '*' || rule.from === this.currentState
      const eventMatch = rule.event === event
      const conditionMatch = !rule.condition || rule.condition()
      return fromMatch && eventMatch && conditionMatch
    })

    if (matchingRules.length === 0) return

    // 如果有多个匹配规则（如随机触发），随机选择一个
    const selectedRule = matchingRules[Math.floor(Math.random() * matchingRules.length)]

    this.transitionTo(selectedRule.to)
  }

  /** 执行状态转换 */
  private transitionTo(newState: CharacterState): void {
    const oldState = this.currentState

    if (oldState === newState && newState !== CharacterState.BLINK) return

    console.log(`[StateMachine] 状态转换: ${oldState} → ${newState}`)

    this.currentState = newState

    // 清除之前的状态持续时间计时器
    if (this.stateDurationTimer) {
      clearTimeout(this.stateDurationTimer)
      this.stateDurationTimer = null
    }

    // 播放新状态的动画
    const config = STATE_CONFIGS[newState]
    live2dRenderer.playMotion(config.motionGroup, undefined, config.motionPriority)

    // 设置状态持续时间计时器
    if (config.duration > 0) {
      this.stateDurationTimer = setTimeout(() => {
        this.dispatch(StateEvent.ANIMATION_END)
      }, config.duration)
    }

    // 通知回调
    this.stateChangeCallbacks.forEach(cb => cb(oldState, newState))
  }

  /** 启动状态机 */
  start(): void {
    if (this.isRunning) return
    this.isRunning = true
    this.lastInteractionTime = Date.now()

    console.log('[StateMachine] 状态机启动')

    // 进入 idle 状态
    this.transitionTo(CharacterState.IDLE)

    // 启动眨眼定时器
    this.startBlinkTimer()

    // 启动空闲检测定时器
    this.resetIdleTimer()

    // 启动随机触发定时器
    this.startRandomTimer()
  }

  /** 停止状态机 */
  stop(): void {
    this.isRunning = false

    if (this.blinkTimer) {
      clearInterval(this.blinkTimer)
      this.blinkTimer = null
    }
    if (this.idleTimer) {
      clearTimeout(this.idleTimer)
      this.idleTimer = null
    }
    if (this.randomTimer) {
      clearInterval(this.randomTimer)
      this.randomTimer = null
    }
    if (this.stateDurationTimer) {
      clearTimeout(this.stateDurationTimer)
      this.stateDurationTimer = null
    }

    console.log('[StateMachine] 状态机停止')
  }

  /** 启动眨眼定时器 */
  private startBlinkTimer(): void {
    this.blinkTimer = setInterval(() => {
      // 只在 idle 状态下触发眨眼
      if (this.currentState === CharacterState.IDLE) {
        // 添加一些随机性（2-5秒间隔）
        const shouldBlink = Math.random() < 0.6
        if (shouldBlink) {
          this.dispatch(StateEvent.BLINK_TRIGGER)
        }
      }
    }, this.blinkIntervalMs)
  }

  /** 重置空闲检测定时器 */
  private resetIdleTimer(): void {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer)
    }
    this.idleTimer = setTimeout(() => {
      if (this.currentState === CharacterState.IDLE) {
        this.dispatch(StateEvent.IDLE_TIMEOUT)
      }
    }, this.idleTimeoutMs)
  }

  /** 启动随机触发定时器 */
  private startRandomTimer(): void {
    this.randomTimer = setInterval(() => {
      // 只在 idle 状态下触发随机事件
      if (this.currentState === CharacterState.IDLE) {
        // 低概率触发（约 15% 每分钟）
        const shouldTrigger = Math.random() < 0.15
        if (shouldTrigger) {
          this.dispatch(StateEvent.RANDOM_TRIGGER)
        }
      }
    }, this.randomTriggerIntervalMs)
  }

  /** 设置空闲超时时间 */
  setIdleTimeout(ms: number): void {
    this.idleTimeoutMs = ms
    if (this.isRunning) {
      this.resetIdleTimer()
    }
  }

  /** 设置眨眼间隔 */
  setBlinkInterval(ms: number): void {
    this.blinkIntervalMs = ms
    if (this.blinkTimer) {
      clearInterval(this.blinkTimer)
      this.startBlinkTimer()
    }
  }

  /** 添加自定义转换规则 */
  addTransition(rule: TransitionRule): void {
    this.transitions.push(rule)
  }
}

/** 全局状态机实例 */
export const characterStateMachine = new CharacterStateMachine()