import { Link } from 'react-router'
import { categoryLabels } from '@/features/catalog/catalog.constants'
import { EmptyState } from '@/shared/components/EmptyState'
import { formatCurrency, formatNumber } from '@/shared/lib/formatters'
import type { ProductPerformance } from '../types/analytics.types'

/** Top 20 products by revenue; the share bar is decoration, the number carries the meaning. */
export function ProductPerformanceTable({ data, productHref }: { data: ProductPerformance; productHref: (id: string) => string }) {
  return (
    <section aria-labelledby="perf-h" className="space-y-4 rounded-xl border bg-card p-5">
      <div>
        <h2 id="perf-h" className="font-medium">
          Product performance
        </h2>
        <p className="text-sm text-muted-foreground">Top 20 by line revenue (before discount, GST and shipping)</p>
      </div>
      {data.rows.length === 0 ? (
        <EmptyState title="No sales in this period" className="border-none py-10" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-muted-foreground">
              <tr className="border-b">
                <th className="py-2 pr-3 font-medium">Product</th>
                <th className="px-3 py-2 font-medium">Category</th>
                <th className="px-3 py-2 text-right font-medium">Units</th>
                <th className="px-3 py-2 text-right font-medium">Revenue</th>
                <th className="w-40 py-2 pl-3 text-right font-medium">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.rows.map((row) => (
                <tr key={row.productId}>
                  <td className="py-2 pr-3">
                    <Link to={productHref(row.productId)} className="font-medium hover:underline">
                      {row.name}
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{categoryLabels[row.category] ?? row.category}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatNumber(row.units)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatCurrency(row.revenue, data.currency)}</td>
                  <td className="py-2 pl-3">
                    <div className="flex items-center justify-end gap-2">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted" aria-hidden>
                        <div className="h-full bg-[var(--chart-1)]" style={{ width: `${Math.min(100, row.revenueShare)}%` }} />
                      </div>
                      <span className="w-12 text-right tabular-nums">{row.revenueShare.toFixed(1)}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
