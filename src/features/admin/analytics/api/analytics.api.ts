import { apiClient } from '@/shared/lib/api-client'
import type { AnalyticsFilters, AnalyticsOverview, CustomerSeries, ProductPerformance, RevenueSeries } from '../types/analytics.types'

const get = <T>(path: string, params: object, signal?: AbortSignal) =>
  apiClient.get<T>(`/admin/analytics/${path}`, { params, signal }).then((r) => r.data)

export const analyticsApi = {
  overview: ({ from, to, category }: AnalyticsFilters, signal?: AbortSignal) =>
    get<AnalyticsOverview>('overview', { from, to, category }, signal),
  revenue: ({ from, to, category, interval }: AnalyticsFilters, signal?: AbortSignal) =>
    get<RevenueSeries>('revenue', { from, to, category, interval }, signal),
  products: ({ from, to, category }: AnalyticsFilters, signal?: AbortSignal) =>
    get<ProductPerformance>('products', { from, to, category }, signal),
  customers: ({ from, to, interval }: AnalyticsFilters, signal?: AbortSignal) =>
    get<CustomerSeries>('customers', { from, to, interval }, signal),
}
