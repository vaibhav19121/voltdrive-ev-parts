import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadEnv(vars: Record<string, string>) {
  vi.resetModules()
  for (const [k, v] of Object.entries(vars)) vi.stubEnv(k, v)
  const mod = await import('./env')
  return mod.env
}

afterEach(() => vi.unstubAllEnvs())

describe('mocked features switch', () => {
  it('mocks only the listed features', async () => {
    const env = await loadEnv({ VITE_MOCKED_FEATURES: 'cart, orders,unknown' })
    expect(env.isMocked('cart')).toBe(true)
    expect(env.isMocked('orders')).toBe(true)
    expect(env.isMocked('auth')).toBe(false)
    expect(env.enableMocks).toBe(true)
  })

  it('supports all and none', async () => {
    expect((await loadEnv({ VITE_MOCKED_FEATURES: 'all' })).isMocked('admin-analytics')).toBe(true)
    const none = await loadEnv({ VITE_MOCKED_FEATURES: 'none', VITE_ENABLE_MOCKS: 'true' })
    expect(none.enableMocks).toBe(false)
  })

  it('falls back to VITE_ENABLE_MOCKS when no list is given', async () => {
    const env = await loadEnv({ VITE_MOCKED_FEATURES: '', VITE_ENABLE_MOCKS: 'true' })
    expect(env.isMocked('auth')).toBe(true)
  })
})
