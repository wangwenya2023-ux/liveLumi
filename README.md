
<p align="center">
  <h1 align="center">✨ LiveLumi — 桌面陪伴角色</h1>
  <p align="center">一个跨平台的 Live2D 桌面人宠 / 看板娘应用，安静、可爱、有陪伴感。</p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS-blue" alt="Platform" />
  <img src="https://img.shields.io/badge/version-0.1.0-green" alt="Version" />
  <img src="https://img.shields.io/badge/license-MIT-orange" alt="License" />
  <img src="https://img.shields.io/badge/Electron-29-9feaf9?logo=electron" alt="Electron" />
  <img src="https://img.shields.io/badge/Vue-3-4fc08d?logo=vue.js" alt="Vue 3" />
</p>

---

## 📖 项目简介

**LiveLumi** 是一个跨平台桌面陪伴角色应用。她不是办公助手，而是一个住在你桌面上的小生命 —— 安静发呆、偶尔眨眼、轻轻哼歌、被点击会软软地回应你。

> *"她是一个住在桌面上的漂亮小废物，像一只没头脑但特别可爱的小猫。"*

---

## ✨ 功能特性

### 🎭 Live2D 角色展示
- 透明无边框窗口，角色自然融入桌面
- 支持 Live2D Cubism 2.x / 3.x / 4.x 模型
- 角色缩放、位置记忆

### 🎬 角色状态系统
- 7 种基础状态：待机 / 眨眼 / 困倦 / 休息 / 被点击 / 哼歌 / 开心
- 有限状态机驱动，状态切换自然流畅
- 支持随机触发与逻辑触发

### 🖱️ 互动系统
- 点击角色触发反馈动画与气泡文本
- 拖拽移动角色位置
- 右键菜单快捷操作
- 角色偶尔主动冒出一句短语

### 💬 聊天面板
- 内置文字聊天入口
- 本地预设回复引擎（角色人设风格）
- 架构预留 LLM 接入接口

### ⚙️ 设置面板
- 声音开关 / 音量调节
- 窗口置顶切换
- 角色缩放调整
- 位置重置
- 主动发声开关
- 调试模式

### 💾 本地配置持久化
- 窗口位置、缩放、音量等自动保存
- 基于 `electron-store` 的配置管理
- 应用重启后自动恢复

---

## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 桌面框架 | Electron 29 |
| 前端框架 | Vue 3 + TypeScript |
| 构建工具 | Vite 5 |
| 状态管理 | Pinia |
| Live2D 渲染 | PixiJS 7 + pixi-live2d-display |
| 样式 | SCSS |
| 配置存储 | electron-store |
| 代码规范 | ESLint + Prettier |
| 打包 | electron-builder |

---

## 📁 项目结构

```
liveLumi/
├── src/
│   ├── main/                          # Electron 主进程
│   │   ├── index.ts                   # 主进程入口（窗口管理、托盘、IPC）
│   │   ├── config-store.ts            # 配置持久化服务
│   │   └── preload.ts                 # 预加载脚本（安全桥接）
│   └── renderer/                      # 渲染进程（Vue 应用）
│       ├── App.vue                    # 根组件
│       ├── main.ts                    # 渲染进程入口
│       ├── modules/
│       │   ├── live2d-renderer/       # Live2D 渲染模块
│       │   ├── character-state/       # 角色状态机模块
│       │   ├── interaction/           # 互动控制模块（拖拽、点击、菜单、气泡）
│       │   ├── chat/                  # 聊天面板模块
│       │   ├── settings/              # 设置面板模块
│       │   ├── store/                 # Pinia 状态管理
│       │   ├── ai/                    # AI 对话模块（预留）
│       │   ├── voice/                 # 语音模块（预留 ASR/TTS）
│       │   └── resource-manager/      # 资源管理模块
│       ├── styles/
│       │   └── global.scss            # 全局样式与设计 Token
│       └── shims/                     # 兼容性垫片
├── resources/
│   └── models/                        # Live2D 模型资源
│       └── default/
│           └── model.json             # 默认模型配置
├── package.json
├── vite.config.ts
├── tsconfig.json
└── electron.d.ts
```

---

## 🚀 快速开始

### 环境要求

- **Node.js** >= 18
- **npm** >= 9

### 安装依赖

```bash
npm install
```

### 开发模式启动

```bash
npm run dev
```

启动后会自动打开 Electron 窗口，角色将显示在桌面上。

### 构建打包

```bash
# 编译 + 打包
npm run electron:build
```

打包产物输出到 `release/` 目录，支持 Windows（NSIS 安装包）和 macOS（DMG）。

---

## 🎨 替换自定义模型

LiveLumi 支持加载自定义 Live2D 模型，步骤如下：

### 1. 准备模型文件

你需要一套完整的 Live2D 模型文件，通常包括：

| 文件类型 | 说明 |
|---------|------|
| `*.model3.json` / `*.model.json` | 模型描述文件（入口） |
| `*.moc3` / `*.moc` | 模型数据文件 |
| `*.png` | 纹理贴图 |
| `*.motion3.json` / `*.mtn` | 动作文件 |
| `*.physics3.json` | 物理模拟配置 |
| `*.exp3.json` | 表情文件 |

### 2. 放置模型

将模型文件夹放入 `resources/models/` 目录下：

```
resources/models/
└── your-model/
    ├── your-model.model3.json    # 模型入口文件
    ├── your-model.moc3
    ├── textures/
    │   └── texture_00.png
    ├── motions/
    │   └── idle.motion3.json
    └── ...
```

### 3. 更新配置

修改 `resources/models/default/model.json`，将路径指向你的模型：

```json
{
  "modelPath": "../your-model/your-model.model3.json"
}
```

### 4. 重启应用

重新运行 `npm run dev`，即可看到你的自定义角色。

---

## 🏗️ 架构设计

```
┌─────────────────────────────────────────────┐
│                 Electron Shell               │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐  │
│  │ 窗口管理  │  │ 系统托盘  │  │ IPC 通信   │  │
│  └──────────┘  └──────────┘  └───────────┘  │
├─────────────────────────────────────────────┤
│              Vue 3 渲染层                     │
│  ┌──────────────────────────────────────┐   │
│  │          Live2D Renderer             │   │
│  │     (PixiJS + pixi-live2d-display)   │   │
│  └──────────────────────────────────────┘   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │ 状态机    │  │ 互动控制  │  │ 聊天面板  │  │
│  │ (FSM)    │  │ (拖拽/   │  │ (本地/   │  │
│  │          │  │  点击/   │  │  AI预留) │  │
│  │          │  │  菜单)   │  │          │  │
│  └──────────┘  └──────────┘  └──────────┘  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │ 设置面板  │  │ 配置存储  │  │ 资源管理  │  │
│  └──────────┘  └──────────┘  └──────────┘  │
│  ┌──────────┐  ┌──────────┐                 │
│  │ AI 模块   │  │ 语音模块  │  ← 预留扩展    │
│  │ (LLM)    │  │(ASR/TTS) │                 │
│  └──────────┘  └──────────┘                 │
└─────────────────────────────────────────────┘
```

---

## 🗺️ 路线图

### ✅ 第一阶段（MVP）— 已完成
- [x] Electron 跨平台桌面外壳
- [x] 透明无边框窗口 + 置顶
- [x] Live2D 角色渲染
- [x] 角色状态机（7 种状态）
- [x] 点击 / 拖拽 / 右键菜单互动
- [x] 聊天面板（本地回复）
- [x] 设置面板
- [x] 本地配置持久化

### 🔜 第二阶段 — 计划中
- [ ] 接入 LLM 大模型（OpenAI / Claude / DeepSeek）
- [ ] 语音识别（ASR）— 麦克风输入
- [ ] 语音合成（TTS）— 角色语音输出
- [ ] 角色情绪系统（时间段变化、冷落感知）
- [ ] 开机自启

### 🔮 远期展望
- [ ] 多角色切换
- [ ] 换装系统 / 节日皮肤
- [ ] 小游戏入口
- [ ] 更丰富的桌面互动行为
- [ ] 插件系统

---

## 📜 可用脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 开发模式启动（Vite + Electron 热重载） |
| `npm run build` | 仅编译前端 |
| `npm run electron:build` | 编译 + 打包桌面应用 |
| `npm run lint` | ESLint 代码检查 |
| `npm run format` | Prettier 代码格式化 |

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

## 📄 许可证

[MIT License](LICENSE)

---

<p align="center">
  <sub>🐱 她不是来帮你把事情做好的，她是来陪你待着的。</sub>
</p>
