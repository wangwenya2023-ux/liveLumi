import { contextBridge, ipcRenderer } from 'electron'

// Preload 脚本：安全地暴露 Electron API 给渲染进程

/** 窗口控制 API */
const windowAPI = {
  /** 设置窗口是否始终置顶 */
  setAlwaysOnTop: (value: boolean) => ipcRenderer.invoke('window:set-always-on-top', value),
  /** 获取窗口位置 */
  getPosition: () => ipcRenderer.invoke('window:get-position') as Promise<[number, number]>,
  /** 设置窗口位置 */
  setPosition: (x: number, y: number) => ipcRenderer.invoke('window:set-position', x, y),
  /** 获取窗口大小 */
  getSize: () => ipcRenderer.invoke('window:get-size') as Promise<[number, number]>,
  /** 重置窗口位置到默认位置 */
  resetPosition: () => ipcRenderer.invoke('window:reset-position') as Promise<[number, number] | null>,
  /** 设置鼠标事件穿透 */
  setIgnoreMouseEvents: (ignore: boolean, options?: { forward: boolean }) =>
    ipcRenderer.invoke('window:set-ignore-mouse', ignore, options)
}

/** 配置存储 API（后续由 settings-store 模块实现） */
const storeAPI = {
  /** 获取配置项 */
  get: (key: string) => ipcRenderer.invoke('store:get', key),
  /** 设置配置项 */
  set: (key: string, value: unknown) => ipcRenderer.invoke('store:set', key, value),
  /** 获取所有配置 */
  getAll: () => ipcRenderer.invoke('store:get-all'),
  /** 重置配置为默认值 */
  reset: () => ipcRenderer.invoke('store:reset')
}

/** 应用控制 API */
const appAPI = {
  /** 退出应用 */
  quit: () => ipcRenderer.invoke('app:quit'),
  /** 获取应用版本 */
  getVersion: () => ipcRenderer.invoke('app:get-version')
}

// 安全地暴露 API 到渲染进程的 window 对象
contextBridge.exposeInMainWorld('electronAPI', {
  window: windowAPI,
  store: storeAPI,
  app: appAPI
})
