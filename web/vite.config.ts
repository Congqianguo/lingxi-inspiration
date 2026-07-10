import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@shared': resolve(__dirname, '../shared/src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['vue', 'vue-router', 'pinia'],
          tiptap: ['@tiptap/vue-3', '@tiptap/starter-kit'],
          vis: ['vis-network'],
          export: ['jspdf', 'html2canvas', 'marked'],
        },
      },
    },
  },
  server: {
    port: 5175,
    host: '0.0.0.0',
    allowedHosts: true,
    fs: {
      allow: [
        resolve(__dirname, '.'),
        resolve(__dirname, '../shared'),
      ],
    },
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY || 'http://localhost:8000',
        changeOrigin: true,
      },
      '/ws': {
        target: process.env.VITE_WS_PROXY || 'ws://localhost:8000',
        ws: true,
      },
    },
  },
})
