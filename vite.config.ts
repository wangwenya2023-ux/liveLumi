import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import electron from 'vite-plugin-electron'
import renderer from 'vite-plugin-electron-renderer'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    electron([
      {
        // 主进程入口
        entry: 'src/main/index.ts',
        vite: {
          build: {
            outDir: 'dist-electron/main',
            rollupOptions: {
              external: ['electron', 'electron-store']
            }
          }
        }
      },
      {
        // preload 脚本
        entry: 'src/main/preload.ts',
        onstart(options) {
          options.reload()
        },
        vite: {
          build: {
            outDir: 'dist-electron/preload',
            rollupOptions: {
              external: ['electron']
            }
          }
        }
      }
    ]),
    renderer()
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src/renderer'),
      '@main': resolve(__dirname, 'src/main'),
      // 为 pixi-live2d-display 提供浏览器兼容的 url 模块 polyfill
      'url': resolve(__dirname, 'src/renderer/shims/url-shim.ts')
    }
  },
  // 优化依赖预构建，避免 pixi-live2d-display 的 CJS/ESM 兼容问题
  optimizeDeps: {
    include: ['pixi.js', 'pixi-live2d-display']
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
})
