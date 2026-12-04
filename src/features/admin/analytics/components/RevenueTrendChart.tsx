import { useState } from 'react'
import { DataTableDisclosure } from '@/features/admin/dashboard/components/DataTableDisclosure'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { formatCompactCurrency, formatCurrency, formatNumber } from '@/shared/lib/formatters'
import type { RevenueSeries } from '../types/analytics.types'
import { periodLabel } from '../analytics-format'
import { AnalyticsSeriesChart } from './AnalyticsSeriesChart'

type Metric = 'revenue' | 'orders'

/** Revenue or orders per period: different scales, so a toggle rather than two y-axes. */
export function RevenueTrendChart({ data, filtered }: { data: RevenueSeries; filtered: boolean }) {
  const [metric, setMetric] = useState<Metric>('revenue')
  const money = (v: number) => formatCurrency(v, data.currency)
  const fmt = metric === 'revenue' ? money : formatNumber
  const total = data.points.reduce((n, p) => n + p[metric], 0)

  return (
    <section aria-labelledby="trend-h" className="space-y-4 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="trend-h" className="font-medium">
            {metric === 'revenue' ? (filtered ? 'Category revenue' : 'Revenue') : 'Paid orders'} per {data.interval}
          </h2>
          <p className="text-sm text-muted-foreground">{fmt(total)} in this period</p>
        </div>
        <Tabs value={metric} onValueChange={(v) => setMetric(v as Metric)}>
          <TabsList>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <AnalyticsSeriesChart
        points={data.points}
        dataKey={metric}
        interval={data.interval}
        valueLabel={metric}
        format={fmt}
        axisFormat={metric === 'revenue' ? (v) => formatCompactCurrency(v, data.currency) : formatNumber}
      />
      <DataTableDisclosure
        caption="Revenue and orders per period"
        headers={['Period', 'Orders', 'Revenue']}
        rows={[...data.points].reverse().map((p) => [periodLabel(p.period, data.interval, true), p.orders, money(p.revenue)])}
      />
    </section>
  )
}
