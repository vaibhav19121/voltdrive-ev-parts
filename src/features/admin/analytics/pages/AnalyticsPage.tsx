import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { paths } from '@/app/router/paths'
import { RevenueCard } from '@/features/admin/dashboard/components/RevenueCard'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { categoryLabels } from '@/features/catalog/catalog.constants'
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/features/catalog/types/catalog.types'
import { ErrorState } from '@/shared/components/ErrorState'
import { FilterSelect } from '@/shared/components/FilterSelect'
import { PageHeader } from '@/shared/components/PageHeader'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatCompactCurrency, formatCurrency, formatNumber } from '@/shared/lib/formatters'
import { cn } from '@/shared/lib/utils'
import { RANGE_PRESETS, readAnalyticsParams } from '../analytics-params'
import { CustomerGrowthChart } from '../components/CustomerGrowthChart'
import { ProductPerformanceTable } from '../components/ProductPerformanceTable'
import { RevenueTrendChart } from '../components/RevenueTrendChart'
import { useAnalyticsOverview, useCustomerSeries, useProductPerformance, useRevenueSeries } from '../hooks/useAnalytics'
import type { AnalyticsInterval } from '../types/analytics.types'

const INTERVALS = [
  { value: 'day', label: 'Daily' },
  { value: 'week', label: 'Weekly' },
  { value: 'month', label: 'Monthly' },
] as const satisfies readonly { value: AnalyticsInterval; label: string }[]

const CATEGORY_OPTIONS = PRODUCT_CATEGORIES.map((c) => ({ value: c, label: categoryLabels[c] }))

function Panel({ query, height, children }: { query: { isError: boolean; error: unknown; refetch: () => unknown; isPending: boolean }; height: string; children: () => ReactNode }) {
  if (query.isError) return <ErrorState title="Couldn’t load this chart" error={query.error} onRetry={() => query.refetch()} />
  if (query.isPending) return <Skeleton className={cn('rounded-xl', height)} />
  return <>{children()}</>
}

export function AnalyticsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { preset, ...filters } = readAnalyticsParams(searchParams)
  const { hasRole } = useAuth()
  const overview = useAnalyticsOverview(filters)
  const revenue = useRevenueSeries(filters)
  const products = useProductPerformance(filters)
  const customers = useCustomerSeries(filters)

  const update = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams)
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    setSearchParams(next, { replace: true })
  }

  const o = overview.data
  const period = preset ? RANGE_PRESETS.find((p) => p.value === preset)!.label.replace('Last ', '') : 'period'
  const stale = overview.isPlaceholderData || revenue.isPlaceholderData

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Paid orders only, by order date in store time (IST)."
        className="pb-0"
        actions={
          <div className="flex flex-wrap gap-2">
            <Select
              value={preset ?? 'custom'}
              onValueChange={(v) => update({ range: v === '30' ? undefined : v, from: undefined, to: undefined, interval: undefined })}
            >
              <SelectTrigger className="w-full sm:w-44" aria-label="Date range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {!preset && (
                  <SelectItem value="custom" disabled>
                    {filters.from} – {filters.to}
                  </SelectItem>
                )}
                {RANGE_PRESETS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FilterSelect<ProductCategory>
              label="Category"
              value={filters.category}
              options={CATEGORY_OPTIONS}
              allLabel="All categories"
              onChange={(v) => update({ category: v })}
            />
            <FilterSelect<AnalyticsInterval>
              label="Group by"
              value={filters.interval}
              options={INTERVALS}
              allLabel="Auto"
              onChange={(v) => update({ interval: v })}
              className="sm:w-32"
            />
          </div>
        }
      />

      <div className={cn('space-y-6 transition-opacity', stale && 'opacity-60')}>
        {overview.isError ? (
          <ErrorState title="Couldn’t load analytics" error={overview.error} onRetry={() => overview.refetch()} />
        ) : !o ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading metrics">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <RevenueCard
              label={filters.category ? `${categoryLabels[filters.category]} revenue` : 'Revenue'}
              value={formatCompactCurrency(o.revenue.value, o.currency)}
              kpi={o.revenue}
              periodLabel={period}
            />
            <RevenueCard label="Paid orders" value={formatNumber(o.orders.value)} kpi={o.orders} periodLabel={period} />
            <RevenueCard
              label="Average order value"
              value={formatCurrency(o.averageOrderValue.value, o.currency)}
              kpi={o.averageOrderValue}
              periodLabel={period}
            />
            <RevenueCard label="Units sold" value={formatNumber(o.unitsSold.value)} kpi={o.unitsSold} periodLabel={period} />
            <RevenueCard label="New customers" value={formatNumber(o.newCustomers.value)} kpi={o.newCustomers} periodLabel={period} />
            <RevenueCard
              label="Repeat customer rate"
              value={`${o.repeatCustomerRate.value.toFixed(1)}%`}
              kpi={o.repeatCustomerRate}
              periodLabel={period}
            />
          </div>
        )}

        <Panel query={revenue} height="h-96">
          {() => <RevenueTrendChart data={revenue.data!} filtered={!!filters.category} />}
        </Panel>

        <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
          <Panel query={products} height="h-96">
            {() => (
              <ProductPerformanceTable
                data={products.data!}
                productHref={(id) => (hasRole('admin') ? paths.admin.productEdit(id) : paths.productDetails(id))}
              />
            )}
          </Panel>
          <Panel query={customers} height="h-96">
            {() => <CustomerGrowthChart data={customers.data!} />}
          </Panel>
        </div>

        {o && (
          <details className="rounded-xl border bg-card p-5 text-sm">
            <summary className="cursor-pointer font-medium">How these numbers are calculated</summary>
            <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-[max-content_1fr]">
              {Object.entries(o.definitions).map(([key, text]) => (
                <div key={key} className="contents">
                  <dt className="text-muted-foreground">{key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </details>
        )}
      </div>
    </div>
  )
}
