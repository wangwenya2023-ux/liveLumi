/**
 * Live2D 渲染模块入口
 * 将在任务 4 中完整实现
 */

/** Live2D 渲染器接口 */
export interface ILive2DRenderer {
  /** 初始化渲染器 */
  init(container: HTMLElement): Promise<void>
  /** 加载模型 */
  loadModel(modelPath: string): Promise<void>
  /** 播放动作 */
  playMotion(group: string, index?: number): void
  /** 设置表情 */
  setExpression(expressionId: string): void
  /** 设置缩放 */
  setScale(scale: number): void
  /** 销毁渲染器 */
  destroy(): void
  /** 获取当前 FPS */
  getFPS(): number
}

export default {}
