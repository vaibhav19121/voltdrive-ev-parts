import axios, { AxiosError, type InternalAxiosRequestConfig, isAxiosError } from 'axios'
import { env } from '@/app/config/env'
import type { ApiErrorBody } from '@/shared/types/api.types'
import { ApiRequestError } from './event-stream'

/**
 * Access token lives in memory only (never localStorage). The long-lived refresh
 * token is expected to be an HttpOnly cookie set by the backend, which is why
 * requests go out `withCredentials`.
 */
let accessToken: string | null = null
let onSessionExpired: (() => void) | null = null

export const authSession = {
  getToken: () => accessToken,
  setToken: (token: string | null) => {
    accessToken = token
  },
  /** Gets a new access token from the refresh cookie (for requests made outside axios, like streams). */
  refresh: async () => {
    const token = await refreshAccessToken()
    accessToken = token
    if (!token) onSessionExpired?.()
    return token
  },
  /** Called when a refresh fails, so the auth feature can clear user state. */
  onExpired: (handler: () => void) => {
    onSessionExpired = handler
  },
}

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

const AUTH_PATHS_WITHOUT_REFRESH = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout']

let refreshPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  // Share one in-flight refresh between all requests that hit 401 at the same time.
  refreshPromise ??= apiClient
    .post<{ accessToken: string }>('/auth/refresh')
    .then((res) => res.data.accessToken)
    .catch(() => null)
    .finally(() => {
      refreshPromise = null
    })
  return refreshPromise
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean }

apiClient.interceptors.response.use(
  (response) => {
    // With no backend behind /api, the SPA fallback (Vite dev server or the Vercel
    // rewrite) answers with index.html and a 200. Treat that as a failed request
    // instead of handing an HTML string to code that expects JSON.
    const contentType = String(response.headers['content-type'] ?? '')
    if (typeof response.data === 'string' && contentType.includes('text/html')) {
      throw new AxiosError(
        `Expected JSON from ${response.config.url} but got HTML. Is the API running, or should VITE_ENABLE_MOCKS be true?`,
        AxiosError.ERR_BAD_RESPONSE,
        response.config,
        response.request,
        response,
      )
    }
    return response
  },
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined
    const isAuthPath = AUTH_PATHS_WITHOUT_REFRESH.some((p) => config?.url?.startsWith(p))

    if (error.response?.status !== 401 || !config || config._retried || isAuthPath) {
      throw error
    }

    config._retried = true
    const newToken = await refreshAccessToken()
    if (!newToken) {
      accessToken = null
      onSessionExpired?.()
      throw error
    }
    accessToken = newToken
    return apiClient(config)
  },
)

/** Extracts a user-facing message from any thrown API error. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.') {
  if (error instanceof ApiRequestError) return error.body?.message ?? error.message
  if (isAxiosError<ApiErrorBody>(error)) {
    if (error.response?.data?.message) return error.response.data.message
    if (!error.response) return 'Unable to reach the server. Check your connection.'
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}

export function getFieldErrors(error: unknown): Record<string, string> | undefined {
  if (error instanceof ApiRequestError) return error.body?.fieldErrors
  return isAxiosError<ApiErrorBody>(error) ? error.response?.data?.fieldErrors : undefined
}

export function getErrorStatus(error: unknown): number | undefined {
  if (error instanceof ApiRequestError) return error.status
  return isAxiosError(error) ? error.response?.status : undefined
}
