import type { KpiValue } from '@/features/admin/dashboard/types/dashboard.types'
import type { ProductCategory } from '@/features/catalog/types/catalog.types'

export type AnalyticsInterval = 'day' | 'week' | 'month'

/** Inclusive store-local (IST) days, as yyyy-MM-dd. */
export interface AnalyticsFilters {
  from: string
  to: string
  category?: ProductCategory
  interval: AnalyticsInterval
}

export interface AnalyticsOverview {
  currency: string
  from: string
  to: string
  category?: ProductCategory
  revenue: KpiValue
  orders: KpiValue
  averageOrderValue: KpiValue
  unitsSold: KpiValue
  newCustomers: KpiValue
  /** Percentage, one decimal. */
  repeatCustomerRate: KpiValue
  /** Metric definitions, written by the server so every view agrees. */
  definitions: Record<string, string>
}

export interface RevenueSeries {
  currency: string
  interval: AnalyticsInterval
  points: { period: string; revenue: number; orders: number }[]
}

export interface ProductPerformance {
  currency: string
  rows: { productId: string; name: string; category: ProductCategory; units: number; revenue: number; revenueShare: number }[]
}

export interface CustomerSeries {
  interval: AnalyticsInterval
  points: { period: string; newCustomers: number; payingCustomers: number }[]
}
