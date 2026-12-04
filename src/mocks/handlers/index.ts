import type { RequestHandler } from 'msw'
import { env, type MockFeature } from '@/app/config/env'
import { accountHandlers } from './account.handlers'
import { adminAppointmentsHandlers } from './admin-appointments.handlers'
import { adminAnalyticsHandlers } from './admin-analytics.handlers'
import { adminDashboardHandlers } from './admin-dashboard.handlers'
import { adminOrdersHandlers } from './admin-orders.handlers'
import { adminProductsHandlers } from './admin-products.handlers'
import { adminUsersHandlers } from './admin-users.handlers'
import { authHandlers } from './auth.handlers'
import { cartHandlers } from './cart.handlers'
import { catalogHandlers } from './catalog.handlers'
import { chatHandlers } from './chat.handlers'
import { ordersHandlers } from './orders.handlers'
import { serviceHandlers } from './service.handlers'

const handlerGroups: Record<MockFeature, RequestHandler[]> = {
  auth: authHandlers,
  catalog: catalogHandlers,
  cart: cartHandlers,
  orders: ordersHandlers,
  account: accountHandlers,
  'admin-dashboard': adminDashboardHandlers,
  'admin-users': adminUsersHandlers,
  'admin-products': adminProductsHandlers,
  'admin-orders': adminOrdersHandlers,
  service: serviceHandlers,
  'admin-appointments': adminAppointmentsHandlers,
  chat: chatHandlers,
  'admin-analytics': adminAnalyticsHandlers,
}

/** Only mocked features get handlers; every other request passes through to the real backend. */
export const handlers = Object.entries(handlerGroups)
  .filter(([feature]) => env.isMocked(feature as MockFeature))
  .flatMap(([, group]) => group)
