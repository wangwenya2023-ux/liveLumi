/**
 * Live2D 渲染服务
 * 使用 pixi-live2d-display + PixiJS 实现 Live2D 模型的加载和渲染
 */

import * as PIXI from 'pixi.js'
import { Live2DModel } from 'pixi-live2d-display'

// pixi-live2d-display 需要全局 PIXI 对象
;(window as any).PIXI = PIXI

// 将 PIXI 注册到 Live2D 显示模块
Live2DModel.registerTicker(PIXI.Ticker)

/**
 * PixiJS v7 兼容性补丁
 * pixi-live2d-display v0.4.0 基于 PixiJS v6 开发，
 * 其内部创建的某些显示对象缺少 v7 新增的 isInteractive() 方法，
 * 导致事件系统的 hitTest 报错。这里为 DisplayObject 原型添加兜底实现。
 */
const origIsInteractive = PIXI.DisplayObject.prototype.isInteractive
if (origIsInteractive) {
  // 包装原始方法，确保即使 eventMode 未定义也不会报错
  PIXI.DisplayObject.prototype.isInteractive = function () {
    try {
      return origIsInteractive.call(this)
    } catch {
      return false
    }
  }
} else {
  // 如果原型上没有该方法，添加一个兜底实现
  ;(PIXI.DisplayObject.prototype as any).isInteractive = function () {
    return (this as any).eventMode === 'static' || (this as any).eventMode === 'dynamic'
  }
}

/** Live2D 渲染器配置 */
export interface Live2DRendererConfig {
  /** 模型路径 */
  modelPath: string
  /** 初始缩放 */
  scale: number
  /** 是否启用鼠标跟踪 */
  mouseTracking: boolean
}

/** 动作播放回调 */
export type MotionCallback = (group: string, index: number) => void

/**
 * Live2D 渲染服务类
 * 负责 PixiJS 应用创建、Live2D 模型加载和渲染控制
 */
export class Live2DRendererService {
  private app: PIXI.Application | null = null
  private model: Live2DModel | null = null
  private container: HTMLElement | null = null
  private _fps = 0
  private _fpsCounter = 0
  private _fpsLastTime = 0
  private _onMotionEnd: MotionCallback | null = null
  private _onHitTest: ((hitAreas: string[]) => void) | null = null

  /** 获取当前模型实例 */
  get currentModel(): Live2DModel | null {
    return this.model
  }

  /** 获取当前 FPS */
  get fps(): number {
    return this._fps
  }

  /**
   * 初始化渲染器
   * @param container 渲染容器 DOM 元素
   */
  async init(container: HTMLElement): Promise<void> {
    this.container = container

    // 创建 PixiJS 应用
    this.app = new PIXI.Application({
      width: container.clientWidth,
      height: container.clientHeight,
      backgroundAlpha: 0, // 透明背景
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
      antialias: true
    })

    // 将 Canvas 添加到容器
    container.appendChild(this.app.view as HTMLCanvasElement)

    // FPS 计算
    this.app.ticker.add(() => {
      this._fpsCounter++
      const now = performance.now()
      if (now - this._fpsLastTime >= 1000) {
        this._fps = this._fpsCounter
        this._fpsCounter = 0
        this._fpsLastTime = now
      }
    })

    // 监听窗口大小变化
    const resizeObserver = new ResizeObserver(() => {
      if (this.app && this.container) {
        this.app.renderer.resize(this.container.clientWidth, this.container.clientHeight)
        this.centerModel()
      }
    })
    resizeObserver.observe(container)

    console.log('[Live2DRenderer] 渲染器初始化完成')
  }

  /**
   * 加载 Live2D 模型
   * @param modelPath 模型文件路径（.model3.json 或 .model.json）
   */
  async loadModel(modelPath: string): Promise<void> {
    if (!this.app) {
      throw new Error('渲染器未初始化，请先调用 init()')
    }

    // 移除旧模型
    if (this.model) {
      this.app.stage.removeChild(this.model)
      this.model.destroy()
      this.model = null
    }

    try {
      console.log('[Live2DRenderer] 正在加载模型:', modelPath)

      // 加载 Live2D 模型
      this.model = await Live2DModel.from(modelPath, {
        autoInteract: false, // 手动控制交互
        autoUpdate: true
      })

      // 为 Live2D 模型及其子对象添加 isInteractive 兼容补丁
      this.patchInteractive(this.model)

      // 添加到舞台
      this.app.stage.addChild(this.model)

      // 设置模型锚点为底部中心
      this.model.anchor.set(0.5, 1.0)

      // 居中并适配模型
      this.centerModel()

      // 设置鼠标跟踪
      this.model.tracker = {
        getBounds: () => ({
          x: 0,
          y: 0,
          width: this.app!.renderer.width,
          height: this.app!.renderer.height
        })
      } as any

      // 监听点击事件（hit test）
      this.model.on('hit', (hitAreas: string[]) => {
        if (this._onHitTest) {
          this._onHitTest(hitAreas)
        }
      })

      console.log('[Live2DRenderer] 模型加载成功')
    } catch (error) {
      console.error('[Live2DRenderer] 模型加载失败:', error)
      throw new Error(`模型加载失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  /**
   * 递归为显示对象及其子对象添加 isInteractive 兼容方法
   * 解决 pixi-live2d-display 内部对象缺少 PixiJS v7 isInteractive() 的问题
   */
  private patchInteractive(displayObject: PIXI.DisplayObject): void {
    if (!(displayObject as any).isInteractive) {
      ;(displayObject as any).isInteractive = function () {
        return this.eventMode === 'static' || this.eventMode === 'dynamic'
      }
    }
    // 递归处理子对象
    if ((displayObject as any).children) {
      for (const child of (displayObject as any).children) {
        this.patchInteractive(child)
      }
    }
  }

  /** 将模型居中并适配容器大小 */
  private centerModel(): void {
    if (!this.model || !this.app) return

    const containerWidth = this.app.renderer.width / (window.devicePixelRatio || 1)
    const containerHeight = this.app.renderer.height / (window.devicePixelRatio || 1)

    // 计算适配缩放
    const modelWidth = this.model.width
    const modelHeight = this.model.height
    const scaleX = containerWidth / modelWidth
    const scaleY = containerHeight / modelHeight
    const fitScale = Math.min(scaleX, scaleY) * 0.85 // 留一些边距

    this.model.scale.set(fitScale)

    // 定位到底部中心
    this.model.x = containerWidth / 2
    this.model.y = containerHeight
  }

  /**
   * 设置模型缩放
   * @param scale 缩放比例 (0.5 - 2.0)
   */
  setScale(scale: number): void {
    if (!this.model || !this.app) return

    const containerWidth = this.app.renderer.width / (window.devicePixelRatio || 1)
    const containerHeight = this.app.renderer.height / (window.devicePixelRatio || 1)

    const modelWidth = this.model.width / this.model.scale.x
    const modelHeight = this.model.height / this.model.scale.y
    const scaleX = containerWidth / modelWidth
    const scaleY = containerHeight / modelHeight
    const fitScale = Math.min(scaleX, scaleY) * 0.85

    this.model.scale.set(fitScale * scale)
  }

  /**
   * 播放动作
   * @param group 动作组名称
   * @param index 动作索引（默认随机）
   * @param priority 优先级（1=idle, 2=normal, 3=force）
   */
  playMotion(group: string, index?: number, priority = 2): void {
    if (!this.model) return

    try {
      if (index !== undefined) {
        this.model.motion(group, index, priority)
      } else {
        this.model.motion(group, undefined, priority)
      }
    } catch (error) {
      console.warn(`[Live2DRenderer] 播放动作失败 (${group}):`, error)
    }
  }

  /**
   * 设置表情
   * @param expressionId 表情 ID
   */
  setExpression(expressionId: string): void {
    if (!this.model) return

    try {
      this.model.expression(expressionId)
    } catch (error) {
      console.warn(`[Live2DRenderer] 设置表情失败 (${expressionId}):`, error)
    }
  }

  /**
   * 注册 hit test 回调
   */
  onHitTest(callback: (hitAreas: string[]) => void): void {
    this._onHitTest = callback
  }

  /**
   * 手动触发鼠标跟踪
   * @param x 鼠标 X 坐标
   * @param y 鼠标 Y 坐标
   */
  updateMousePosition(x: number, y: number): void {
    if (!this.model) return
    this.model.focus(x, y)
  }

  /**
   * 执行 hit test
   * @param x 点击 X 坐标
   * @param y 点击 Y 坐标
   * @returns 命中的区域名称数组
   */
  hitTest(x: number, y: number): string[] {
    if (!this.model) return []

    try {
      const hitAreas: string[] = []
      // pixi-live2d-display 的 hit test
      if (this.model.internalModel && this.model.internalModel.hitTest) {
        const areas = this.model.internalModel.hitTest(x, y)
        if (areas) {
          hitAreas.push(...areas)
        }
      }
      return hitAreas
    } catch {
      return []
    }
  }

  /** 获取当前 FPS */
  getFPS(): number {
    return this._fps
  }

  /** 设置渲染帧率（用于性能优化） */
  setTargetFPS(fps: number): void {
    if (!this.app) return
    this.app.ticker.maxFPS = fps
  }

  /** 销毁渲染器 */
  destroy(): void {
    if (this.model) {
      this.model.destroy()
      this.model = null
    }
    if (this.app) {
      this.app.destroy(true, { children: true, texture: true, baseTexture: true })
      this.app = null
    }
    this.container = null
    this._onHitTest = null
    console.log('[Live2DRenderer] 渲染器已销毁')
  }
}

/** 全局渲染器实例 */
export const live2dRenderer = new Live2DRendererService()
