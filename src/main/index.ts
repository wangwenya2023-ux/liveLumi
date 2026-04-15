import { app, BrowserWindow, screen, ipcMain, Tray, Menu, nativeImage, powerMonitor } from 'electron'
import { join } from 'path'
import { initConfigStore, configStore, getConfig, setConfig, getAllConfig, resetConfig } from './config-store'

// Electron 主进程入口

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null

/** 获取默认窗口位置（桌面右下角） */
function getDefaultPosition(width: number, height: number) {
  const primaryDisplay = screen.getPrimaryDisplay()
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize
  return {
    x: screenWidth - width - 50,
    y: screenHeight - height - 50
  }
}

/** 检测窗口位置是否在可见屏幕范围内 */
function isPositionVisible(x: number, y: number, width: number, height: number): boolean {
  const displays = screen.getAllDisplays()
  for (const display of displays) {
    const { x: dx, y: dy, width: dw, height: dh } = display.bounds
    // 窗口至少有 50px 在某个显示器范围内
    if (x + width > dx + 50 && x < dx + dw - 50 && y + height > dy + 50 && y < dy + dh - 50) {
      return true
    }
  }
  return false
}

/** 根据配置获取窗口初始位置 */
function getInitialPosition(width: number, height: number): { x: number; y: number } {
  const config = getAllConfig()
  const savedPos = config.windowPosition

  // 如果有保存的位置且在可见范围内，使用保存的位置
  if (savedPos.x !== -1 && savedPos.y !== -1) {
    if (isPositionVisible(savedPos.x, savedPos.y, width, height)) {
      return savedPos
    }
  }

  // 否则使用默认位置（桌面右下角）
  return getDefaultPosition(width, height)
}

/** 创建主窗口 */
function createWindow() {
  const config = getAllConfig()
  const windowWidth = 350
  const windowHeight = 500
  const initialPos = getInitialPosition(windowWidth, windowHeight)

  mainWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    x: initialPos.x,
    y: initialPos.y,
    transparent: true,
    frame: false,
    resizable: false,
    alwaysOnTop: config.alwaysOnTop,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      preload: join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false // 开发模式允许加载外部资源（CDN Live2D 模型）
    }
  })

  // 设置窗口在 macOS 上的层级
  if (process.platform === 'darwin') {
    mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
  }

  // 开发模式加载 Vite 开发服务器，生产模式加载打包文件
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    // 开发模式下自动打开 DevTools（方便调试）
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    mainWindow.loadFile(join(__dirname, '../../dist/index.html'))
  }

  // 窗口移动时保存位置
  mainWindow.on('moved', () => {
    if (mainWindow) {
      const [x, y] = mainWindow.getPosition()
      setConfig('windowPosition', { x, y })
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // 系统休眠/唤醒处理
  powerMonitor.on('resume', () => {
    // 唤醒后检查窗口位置是否仍在可见范围
    if (mainWindow) {
      const [x, y] = mainWindow.getPosition()
      const [w, h] = mainWindow.getSize()
      if (!isPositionVisible(x, y, w, h)) {
        const defaultPos = getDefaultPosition(w, h)
        mainWindow.setPosition(defaultPos.x, defaultPos.y)
        setConfig('windowPosition', defaultPos)
      }
      mainWindow.show()
    }
  })
}

/** 创建系统托盘 */
function createTray() {
  // 创建一个 16x16 的简单图标
  const icon = nativeImage.createFromBuffer(
    Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAAbwAAAG8B8aLcQwAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAADPSURBVDiNpZMxDoJAEEX/LhRaGBILe/EKXsAbeANv4BW8gTfwBt7AK3gDj2BhYWFBYjELLLuA+pLJZGfm/5mdWfhXKOAMPIAFcANuQAJcgRhYAi/gBKyBLbADDkAKnIEYWAEv4AisgQ2wA/ZACpyAGFgBL+AIrIENsAP2QAqcgBhYAS/gCKyBDbAD9kAKnIAYWAEv4AisgQ2wA/ZACpyAGFgBL+AIrIENsAP2QAqcgBhYAS/gCKyBDbAD9kAKnIAYWAEv4AisgQ2wA/ZACpz+AV/bMxEQSkfJAAAAAElFTkSuQmCC',
      'base64'
    )
  )
  tray = new Tray(icon)
  tray.setToolTip('LiveLumi - 桌面陪伴角色')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示角色',
      click: () => {
        mainWindow?.show()
        mainWindow?.focus()
      }
    },
    {
      label: '隐藏角色',
      click: () => {
        mainWindow?.hide()
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        app.quit()
      }
    }
  ])

  tray.setContextMenu(contextMenu)
  tray.on('click', () => {
    mainWindow?.show()
    mainWindow?.focus()
  })
}

// ===== IPC 通信处理 =====

// --- 窗口控制 ---

ipcMain.handle('window:set-always-on-top', (_event, value: boolean) => {
  mainWindow?.setAlwaysOnTop(value)
  setConfig('alwaysOnTop', value)
  return true
})

ipcMain.handle('window:get-position', () => {
  return mainWindow?.getPosition()
})

ipcMain.handle('window:set-position', (_event, x: number, y: number) => {
  mainWindow?.setPosition(Math.round(x), Math.round(y))
  setConfig('windowPosition', { x: Math.round(x), y: Math.round(y) })
  return true
})

ipcMain.handle('window:get-size', () => {
  return mainWindow?.getSize()
})

ipcMain.handle('window:reset-position', () => {
  const size = mainWindow?.getSize()
  if (size) {
    const pos = getDefaultPosition(size[0], size[1])
    mainWindow?.setPosition(pos.x, pos.y)
    setConfig('windowPosition', pos)
    return [pos.x, pos.y]
  }
  return null
})

ipcMain.handle('window:set-ignore-mouse', (_event, ignore: boolean, options?: { forward: boolean }) => {
  mainWindow?.setIgnoreMouseEvents(ignore, options)
  return true
})

// --- 配置存储 ---

ipcMain.handle('store:get', (_event, key: string) => {
  return getConfig(key)
})

ipcMain.handle('store:set', (_event, key: string, value: unknown) => {
  setConfig(key, value)
  return true
})

ipcMain.handle('store:get-all', () => {
  return getAllConfig()
})

ipcMain.handle('store:reset', () => {
  resetConfig()
  return true
})

// --- 应用控制 ---

ipcMain.handle('app:quit', () => {
  app.quit()
})

ipcMain.handle('app:get-version', () => {
  return app.getVersion()
})

// ===== 应用生命周期 =====

app.whenReady().then(() => {
  // 初始化配置存储
  initConfigStore()

  createWindow()
  createTray()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// 应用退出前保存窗口位置
app.on('before-quit', () => {
  if (mainWindow) {
    const [x, y] = mainWindow.getPosition()
    setConfig('windowPosition', { x, y })
  }
})

