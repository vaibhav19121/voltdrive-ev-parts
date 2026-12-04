import type { ReactNode } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTooltip } from '@/features/admin/dashboard/components/ChartTooltip'
import { periodLabel } from '../analytics-format'
import type { AnalyticsInterval } from '../types/analytics.types'

interface Props<T> {
  points: T[]
  dataKey: keyof T & string
  interval: AnalyticsInterval
  valueLabel: string
  format: (v: number) => string
  axisFormat?: (v: number) => string
  children?: ReactNode
}

/** One measure over time, one hue. Shared by the revenue and customer charts. */
export function AnalyticsSeriesChart<T extends { period: string }>({ points, dataKey, interval, valueLabel, format: fmt, axisFormat }: Props<T>) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} accessibilityLayer>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="period"
            tickFormatter={(p: string) => periodLabel(p, interval)}
            tickLine={false}
            axisLine={false}
            minTickGap={24}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
          />
          <YAxis
            tickFormatter={axisFormat ?? fmt}
            tickLine={false}
            axisLine={false}
            width={64}
            allowDecimals={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
          />
          <Tooltip
            cursor={{ stroke: 'var(--muted-foreground)', strokeWidth: 1 }}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <ChartTooltip title={periodLabel(String(label), interval, true)} value={fmt(Number(payload[0]!.value))} label={valueLabel} />
              ) : null
            }
          />
          <Area
            type="monotone"
            dataKey={dataKey as string}
            stroke="var(--chart-1)"
            strokeWidth={2}
            fill="var(--chart-1)"
            fillOpacity={0.1}
            activeDot={{ r: 4, fill: 'var(--chart-1)', stroke: 'var(--card)', strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
