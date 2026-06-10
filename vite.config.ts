/// <reference types="vitest" />
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      thresholds: {
        statements: 65,
        branches: 45,
        functions: 65,
        lines: 65,
      },
      exclude: [
        'node_modules/**',
        'dist/**',
        'coverage/**',
        'eslint.config.js',
        'tailwind.config.js',
        'postcss.config.js',
        'src/tests/**',
        'src/pages/**',
        'src/components/**',
        'src/App.tsx',
        'src/main.tsx',
        'src/assets/**',
      ]
    }
  }
})
