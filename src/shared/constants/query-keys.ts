/**
 * Central query-key factory. Every TanStack Query key in the app comes from here
 * so mutations can invalidate precisely (e.g. `queryKeys.products.all`).
 */
export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  products: {
    all: ['products'] as const,
    list: (filters: object) => ['products', 'list', filters] as const,
    detail: (productId: string) => ['products', 'detail', productId] as const,
  },
  cart: ['cart'] as const,
  orders: {
    all: ['orders'] as const,
    mine: (params: object) => ['orders', 'mine', params] as const,
    detail: (orderId: string) => ['orders', 'detail', orderId] as const,
  },
  service: {
    types: ['service', 'types'] as const,
    centers: ['service', 'centers'] as const,
    slotsAll: ['service', 'slots'] as const,
    slots: (centerId: string, serviceTypeId: string, date: string) => ['service', 'slots', centerId, serviceTypeId, date] as const,
    myAppointments: ['service', 'appointments', 'mine'] as const,
  },
  admin: {
    all: ['admin'] as const,
    appointments: {
      all: ['admin', 'appointments'] as const,
      list: (params: object) => ['admin', 'appointments', 'list', params] as const,
    },
    dashboard: (days: number) => ['admin', 'dashboard', days] as const,
    analytics: (report: string, filters: object) => ['admin', 'analytics', report, filters] as const,
    users: {
      all: ['admin', 'users'] as const,
      list: (params: object) => ['admin', 'users', 'list', params] as const,
      detail: (userId: string) => ['admin', 'users', 'detail', userId] as const,
    },
    products: {
      all: ['admin', 'products'] as const,
      list: (params: object) => ['admin', 'products', 'list', params] as const,
      detail: (productId: string) => ['admin', 'products', 'detail', productId] as const,
    },
    orders: {
      all: ['admin', 'orders'] as const,
      list: (params: object) => ['admin', 'orders', 'list', params] as const,
      detail: (orderId: string) => ['admin', 'orders', 'detail', orderId] as const,
    },
  },
} as const
