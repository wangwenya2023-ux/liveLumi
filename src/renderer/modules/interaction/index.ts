/**
 * 交互控制模块入口
 * 将在任务 6 中完整实现
 */

/** 交互事件类型 */
export enum InteractionEvent {
  CLICK = 'click',
  DRAG_START = 'drag_start',
  DRAG_MOVE = 'drag_move',
  DRAG_END = 'drag_end',
  RIGHT_CLICK = 'right_click',
  HOVER = 'hover'
}

/** 交互控制器接口 */
export interface IInteractionController {
  /** 初始化交互控制 */
  init(): void
  /** 注册交互事件回调 */
  on(event: InteractionEvent, callback: (...args: unknown[]) => void): void
  /** 销毁交互控制 */
  destroy(): void
}

export default {}
