/** Mock feature keys; each one is a group of MSW handlers in src/mocks/handlers/index.ts. */
export const MOCK_FEATURES = [
  'auth',
  'catalog',
  'cart',
  'orders',
  'account',
  'admin-dashboard',
  'admin-users',
  'admin-products',
  'admin-orders',
  'service',
  'admin-appointments',
  'chat',
  'admin-analytics',
] as const
export type MockFeature = (typeof MOCK_FEATURES)[number]

/**
 * Which features are answered by the in-browser mock API instead of the backend.
 * VITE_MOCKED_FEATURES lists them ("cart,orders"), or says "all" / "none".
 * Without it, VITE_ENABLE_MOCKS=true means all of them (the original behaviour).
 */
function parseMockedFeatures(): ReadonlySet<MockFeature> {
  const list = import.meta.env.VITE_MOCKED_FEATURES?.trim()
  if (list === undefined || list === '') {
    return new Set(import.meta.env.VITE_ENABLE_MOCKS === 'true' ? MOCK_FEATURES : [])
  }
  if (list === 'all') return new Set(MOCK_FEATURES)
  if (list === 'none') return new Set()
  return new Set(
    list
      .split(',')
      .map((s) => s.trim())
      .filter((s): s is MockFeature => MOCK_FEATURES.includes(s as MockFeature)),
  )
}

const mockedFeatures = parseMockedFeatures()

export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api',
  /** True when any feature is mocked, so the mock service worker must start. */
  enableMocks: mockedFeatures.size > 0,
  isMocked: (feature: MockFeature) => mockedFeatures.has(feature),
  isDev: import.meta.env.DEV,
} as const
