/**
 * 交互控制器服务
 * 管理鼠标点击、拖拽、右键菜单等交互逻辑
 */

import { characterStateMachine, StateEvent } from '../character-state'
import { getRandomTouchPhrase, getRandomProactivePhrase } from '../character/characters'

/** 拖拽检测阈值（像素） */const DRAG_THRESHOLD = 5

/** 主动气泡最小间隔（毫秒） */
const PROACTIVE_MIN_INTERVAL = 5 * 60 * 1000  // 5 分钟
/** 主动气泡最大间隔（毫秒） */
const PROACTIVE_MAX_INTERVAL = 15 * 60 * 1000 // 15 分钟

export type BubbleCallback = (text: string) => void
export type ContextMenuCallback = (x: number, y: number) => void

/**
 * 交互控制器
 * 处理用户与角色之间的所有交互逻辑
 */
export class InteractionController {
  private isDragging = false
  private dragStartX = 0
  private dragStartY = 0
  private windowStartX = 0
  private windowStartY = 0
  private mouseDownTime = 0
  private hasMoved = false

  private proactiveTimer: ReturnType<typeof setTimeout> | null = null
  private isActive = false

  // 回调
  private onBubble: BubbleCallback | null = null
  private onContextMenu: ContextMenuCallback | null = null

  /** 当前角色 ID（用于获取对应短语） */
  private currentCharacterId = 'shizuku'

  /** 设置当前角色 ID */
  setCharacterId(id: string): void {
    this.currentCharacterId = id
  }

  /** 注册气泡文本回调 */
  setBubbleCallback(callback: BubbleCallback): void {
    this.onBubble = callback
  }

  /** 注册右键菜单回调 */
  setContextMenuCallback(callback: ContextMenuCallback): void {
    this.onContextMenu = callback
  }

  /** 初始化交互控制 */
  init(container: HTMLElement): void {
    this.isActive = true

    // 鼠标按下
    container.addEventListener('mousedown', this.handleMouseDown.bind(this))
    // 鼠标移动
    window.addEventListener('mousemove', this.handleMouseMove.bind(this))
    // 鼠标释放
    window.addEventListener('mouseup', this.handleMouseUp.bind(this))
    // 右键菜单
    container.addEventListener('contextmenu', this.handleContextMenu.bind(this))

    // 启动主动气泡定时器
    this.scheduleProactiveBubble()

    console.log('[InteractionController] 交互控制器初始化完成')
  }

  /** 鼠标按下处理 */
  private handleMouseDown(event: MouseEvent): void {
    if (event.button !== 0) return // 只处理左键

    this.isDragging = true
    this.hasMoved = false
    this.dragStartX = event.screenX
    this.dragStartY = event.screenY
    this.mouseDownTime = Date.now()

    // 获取当前窗口位置
    window.electronAPI?.window.getPosition().then(pos => {
      if (pos) {
        this.windowStartX = pos[0]
        this.windowStartY = pos[1]
      }
    })
  }

  /** 鼠标移动处理 */
  private handleMouseMove(event: MouseEvent): void {
    if (!this.isDragging) return

    const deltaX = event.screenX - this.dragStartX
    const deltaY = event.screenY - this.dragStartY

    // 检测是否超过拖拽阈值
    if (Math.abs(deltaX) > DRAG_THRESHOLD || Math.abs(deltaY) > DRAG_THRESHOLD) {
      this.hasMoved = true

      // 移动窗口
      const newX = this.windowStartX + deltaX
      const newY = this.windowStartY + deltaY
      window.electronAPI?.window.setPosition(newX, newY)
    }
  }

  /** 鼠标释放处理 */
  private handleMouseUp(event: MouseEvent): void {
    if (event.button !== 0) return

    const wasClick = !this.hasMoved && (Date.now() - this.mouseDownTime < 300)

    if (wasClick) {
      // 这是一次点击
      this.handleClick()
    }

    this.isDragging = false
    this.hasMoved = false
  }

  /** 点击处理 */
  private handleClick(): void {
    // 记录互动
    characterStateMachine.recordInteraction()

    // 触发点击事件
    characterStateMachine.dispatch(StateEvent.CLICK)

    // 显示角色对应的随机短语气泡
    const phrase = getRandomTouchPhrase(this.currentCharacterId)
    this.showBubble(phrase)
  }

  /** 右键菜单处理 */
  private handleContextMenu(event: MouseEvent): void {
    event.preventDefault()
    event.stopPropagation()

    // 记录互动
    characterStateMachine.recordInteraction()

    if (this.onContextMenu) {
      this.onContextMenu(event.clientX, event.clientY)
    }
  }

  /** 显示气泡文本 */
  showBubble(text: string): void {
    if (this.onBubble) {
      this.onBubble(text)
    }
  }

  /** 安排下一次主动气泡 */
  private scheduleProactiveBubble(): void {
    if (!this.isActive) return

    // 随机间隔 5-15 分钟
    const interval = PROACTIVE_MIN_INTERVAL +
      Math.random() * (PROACTIVE_MAX_INTERVAL - PROACTIVE_MIN_INTERVAL)

    this.proactiveTimer = setTimeout(() => {
      this.triggerProactiveBubble()
      this.scheduleProactiveBubble() // 安排下一次
    }, interval)
  }

  /** 触发主动气泡 */
  private triggerProactiveBubble(): void {
    // 只在 idle 或 resting 状态下触发
    const state = characterStateMachine.getCurrentState()
    if (state !== 'idle' && state !== 'resting') return

    const phrase = getRandomProactivePhrase(this.currentCharacterId)
    this.showBubble(phrase)
  }

  /** 获取随机点击短语 */
  getRandomTouchPhrase(): string {
    return getRandomTouchPhrase(this.currentCharacterId)
  }

  /** 获取随机主动短语 */
  getRandomProactivePhrase(): string {
    return getRandomProactivePhrase(this.currentCharacterId)
  }

  /** 销毁交互控制器 */
  destroy(): void {
    this.isActive = false
    if (this.proactiveTimer) {
      clearTimeout(this.proactiveTimer)
      this.proactiveTimer = null
    }
    this.onBubble = null
    this.onContextMenu = null
    console.log('[InteractionController] 交互控制器已销毁')
  }
}

/** 全局交互控制器实例 */
export const interactionController = new InteractionController()
