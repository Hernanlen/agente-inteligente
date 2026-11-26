import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => {
  const singleFile = mode === 'singlefile'
  return {
    base: './',
    plugins: [react(), ...(singleFile ? [viteSingleFile()] : [])],
    build: {
      outDir: singleFile ? 'dist-offline' : 'dist',
      emptyOutDir: true,
      target: 'es2020',
      cssCodeSplit: !singleFile,
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
        },
      },
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts'],
    },
  }
})
