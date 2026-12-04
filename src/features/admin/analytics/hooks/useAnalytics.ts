import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/shared/constants/query-keys'
import { analyticsApi } from '../api/analytics.api'
import type { AnalyticsFilters } from '../types/analytics.types'

const common = { placeholderData: keepPreviousData, staleTime: 60_000 }

export const useAnalyticsOverview = (f: AnalyticsFilters) =>
  useQuery({ queryKey: queryKeys.admin.analytics('overview', f), queryFn: ({ signal }) => analyticsApi.overview(f, signal), ...common })

export const useRevenueSeries = (f: AnalyticsFilters) =>
  useQuery({ queryKey: queryKeys.admin.analytics('revenue', f), queryFn: ({ signal }) => analyticsApi.revenue(f, signal), ...common })

export const useProductPerformance = (f: AnalyticsFilters) =>
  useQuery({ queryKey: queryKeys.admin.analytics('products', f), queryFn: ({ signal }) => analyticsApi.products(f, signal), ...common })

export const useCustomerSeries = (f: AnalyticsFilters) =>
  useQuery({ queryKey: queryKeys.admin.analytics('customers', f), queryFn: ({ signal }) => analyticsApi.customers(f, signal), ...common })
