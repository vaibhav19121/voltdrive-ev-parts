/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_ENABLE_MOCKS?: string
  /** Comma-separated mock feature keys (see src/app/config/env.ts), "all" or "none". */
  readonly VITE_MOCKED_FEATURES?: string
  /** Where the Vite dev server proxies /api to. Defaults to http://localhost:8080. */
  readonly VITE_API_PROXY_TARGET?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
