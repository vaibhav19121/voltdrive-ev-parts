import path from 'node:path'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const vars = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    server: {
      // Same-origin /api in development, so the HttpOnly refresh cookie works without CORS.
      // Requests answered by mocks never reach the proxy.
      proxy: {
        '/api': { target: vars.VITE_API_PROXY_TARGET || 'http://localhost:8080', changeOrigin: true },
      },
    },
  }
})
