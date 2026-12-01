/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/proxy/steam': {
        target: 'https://store.steampowered.com',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/proxy\/steam/, ''),
      },
      '/proxy/protondb': {
        target: 'https://www.protondb.com',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/proxy\/protondb/, ''),
      },
      '/proxy/gamerpower': {
        target: 'https://www.gamerpower.com',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/proxy\/gamerpower/, ''),
      },
    },
  },
  preview: {
    proxy: {
      '/proxy/steam': {
        target: 'https://store.steampowered.com',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/proxy\/steam/, ''),
      },
      '/proxy/protondb': {
        target: 'https://www.protondb.com',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/proxy\/protondb/, ''),
      },
      '/proxy/gamerpower': {
        target: 'https://www.gamerpower.com',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/proxy\/gamerpower/, ''),
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
            return 'vendor'
          }
          if (id.includes('node_modules/react-router')) {
            return 'router'
          }
          if (id.includes('node_modules/zustand')) {
            return 'state'
          }
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
  },
})
