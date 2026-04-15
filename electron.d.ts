/** Electron API 类型声明 */

export interface WindowAPI {
  setAlwaysOnTop: (value: boolean) => Promise<boolean>
  getPosition: () => Promise<[number, number]>
  setPosition: (x: number, y: number) => Promise<boolean>
  getSize: () => Promise<[number, number]>
  resetPosition: () => Promise<[number, number] | null>
  setIgnoreMouseEvents: (ignore: boolean, options?: { forward: boolean }) => Promise<boolean>
}

export interface StoreAPI {
  get: (key: string) => Promise<unknown>
  set: (key: string, value: unknown) => Promise<void>
  getAll: () => Promise<Record<string, unknown>>
  reset: () => Promise<void>
}

export interface AppAPI {
  quit: () => Promise<void>
  getVersion: () => Promise<string>
}

export interface ElectronAPI {
  window: WindowAPI
  store: StoreAPI
  app: AppAPI
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
