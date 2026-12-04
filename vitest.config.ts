import path from 'node:path'
import { defineConfig } from 'vitest/config'

/** Unit tests for pure logic (params, formatting, pricing rules). UI flows belong in end-to-end tests. */
export default defineConfig({
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
})
