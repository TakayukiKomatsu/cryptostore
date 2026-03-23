import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    // WHY: jsdom defaults to 'about:blank' which can't resolve relative fetch
    // paths like '/coingecko/api/v3/...'. Setting url to http://localhost/
    // means fetch('/coingecko/api/v3/ping') → http://localhost/coingecko/api/v3/ping,
    // which matches our MSW handler URLs.
    environmentOptions: { jsdom: { url: 'http://localhost/' } },
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    typecheck: { tsconfig: './tsconfig.app.json' },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
    },
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
