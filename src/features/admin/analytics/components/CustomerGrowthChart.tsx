import { useState } from 'react'
import { DataTableDisclosure } from '@/features/admin/dashboard/components/DataTableDisclosure'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { formatNumber } from '@/shared/lib/formatters'
import type { CustomerSeries } from '../types/analytics.types'
import { periodLabel } from '../analytics-format'
import { AnalyticsSeriesChart } from './AnalyticsSeriesChart'

type Metric = 'newCustomers' | 'payingCustomers'

export function CustomerGrowthChart({ data }: { data: CustomerSeries }) {
  const [metric, setMetric] = useState<Metric>('newCustomers')
  const total = data.points.reduce((n, p) => n + p[metric], 0)
  return (
    <section aria-labelledby="customers-h" className="space-y-4 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="customers-h" className="font-medium">
            {metric === 'newCustomers' ? 'New customer accounts' : 'Paying customers'} per {data.interval}
          </h2>
          <p className="text-sm text-muted-foreground">
            {metric === 'newCustomers'
              ? `${formatNumber(total)} sign-ups in this period`
              : 'Distinct customers with a paid order in each period'}
          </p>
        </div>
        <Tabs value={metric} onValueChange={(v) => setMetric(v as Metric)}>
          <TabsList>
            <TabsTrigger value="newCustomers">New</TabsTrigger>
            <TabsTrigger value="payingCustomers">Paying</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <AnalyticsSeriesChart
        points={data.points}
        dataKey={metric}
        interval={data.interval}
        valueLabel={metric === 'newCustomers' ? 'new' : 'paying'}
        format={formatNumber}
      />
      <DataTableDisclosure
        caption="New and paying customers per period"
        headers={['Period', 'New', 'Paying']}
        rows={[...data.points].reverse().map((p) => [periodLabel(p.period, data.interval, true), p.newCustomers, p.payingCustomers])}
      />
    </section>
  )
}
