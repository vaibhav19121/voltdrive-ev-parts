import { useQueries } from '@tanstack/react-query'
import { GitCompareArrows, Plus, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { AddToCartButton } from '@/features/cart/components/AddToCartButton'
import { categoryLabels } from '@/features/catalog/catalog.constants'
import { AvailabilityBadge } from '@/features/catalog/components/AvailabilityBadge'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import { productIcons } from '@/features/catalog/components/product-icons'
import { ProductImage } from '@/features/catalog/components/ProductImage'
import type { Product } from '@/features/catalog/types/catalog.types'
import { productQuery } from '@/features/product-details/hooks/useProduct'
import { EmptyState } from '@/shared/components/EmptyState'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatNumber } from '@/shared/lib/formatters'
import { cn } from '@/shared/lib/utils'
import { MAX_COMPARE, useShortlistStore } from '../store/shortlist.store'

interface Row {
  label: string
  value: (p: Product) => ReactNode
  /** Numeric value used to highlight the best product in this row. */
  score?: (p: Product) => number | null
  better?: 'higher' | 'lower'
}

const baseRows: Row[] = [
  { label: 'Price', value: (p) => <PriceTag price={p.price} compareAtPrice={p.compareAtPrice} currency={p.currency} />, score: (p) => p.price, better: 'lower' },
  { label: 'Category', value: (p) => categoryLabels[p.category] },
  { label: 'Brand', value: (p) => p.brand },
  { label: 'Fits', value: (p) => p.compatibility },
  { label: 'Rating', value: (p) => `${p.rating.toFixed(1)} (${formatNumber(p.reviewCount)})`, score: (p) => p.rating, better: 'higher' },
  { label: 'Warranty', value: (p) => (p.warrantyMonths ? `${p.warrantyMonths} months` : 'None'), score: (p) => p.warrantyMonths, better: 'higher' },
  { label: 'Availability', value: (p) => <AvailabilityBadge availability={p.availability} /> },
]

/** Spec rows: every spec label used by any selected product, in first-seen order. */
function specRows(products: Product[]): Row[] {
  const labels = [...new Set(products.flatMap((p) => p.specs.map((s) => s.label)))]
  return labels.map((label) => ({ label, value: (p) => p.specs.find((s) => s.label === label)?.value ?? '—' }))
}

function bestIndex(row: Row, products: Product[]) {
  if (!row.score || products.length < 2) return -1
  const scores = products.map(row.score)
  const valid = scores.filter((s): s is number => s !== null)
  if (valid.length < 2 || new Set(valid).size === 1) return -1
  const target = row.better === 'lower' ? Math.min(...valid) : Math.max(...valid)
  return scores.indexOf(target)
}

export function ComparePage() {
  const compare = useShortlistStore((s) => s.compare)
  const toggle = useShortlistStore((s) => s.toggleCompare)
  const clear = useShortlistStore((s) => s.clearCompare)
  const results = useQueries({ queries: compare.map((id) => productQuery(id)) })
  const loading = results.some((r) => r.isPending)
  const products = results.map((r) => r.data).filter((p): p is Product => !!p)
  const rows = [...baseRows, ...specRows(products)]

  if (!compare.length) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <PageHeader title="Compare products" />
        <EmptyState
          icon={GitCompareArrows}
          title="Nothing to compare yet"
          description={`Use the compare button on up to ${MAX_COMPARE} products to see them side by side.`}
          action={
            <Button asChild>
              <Link to={paths.products}>Browse products</Link>
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <PageHeader
        title="Compare products"
        description="The best value in each row is highlighted."
        actions={
          <Button variant="ghost" onClick={clear}>
            Clear all
          </Button>
        }
      />
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[640px] table-fixed text-sm">
          <caption className="sr-only">Side-by-side comparison of {products.map((p) => p.name).join(', ')}</caption>
          <colgroup>
            <col className="w-40" />
            {compare.map((id) => (
              <col key={id} />
            ))}
            {compare.length < MAX_COMPARE && <col />}
          </colgroup>
          <thead>
            <tr className="border-b align-top">
              <th scope="col" className="p-4 text-left font-medium text-muted-foreground">
                <span className="sr-only">Specification</span>
              </th>
              {compare.map((id, i) => {
                const v = results[i]?.data
                return (
                  <th key={id} scope="col" className="p-4 text-left font-normal">
                    {v ? (
                      <div className="space-y-2">
                        <div className="relative">
                          <ProductImage icon={productIcons[v.icon]} tint={v.tint} src={v.imageUrl} title="" className="border" />
                          <Button variant="secondary" size="icon-xs" className="absolute top-2 right-2 rounded-full" aria-label={`Remove ${v.name}`} onClick={() => toggle(id)}>
                            <X />
                          </Button>
                        </div>
                        <Link to={paths.productDetails(v.id)} className="block font-heading text-base font-semibold hover:underline">
                          {v.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">SKU {v.sku}</p>
                        <AddToCartButton productId={v.id} productName={v.name} availability={v.availability} size="sm" />
                      </div>
                    ) : results[i]?.isError ? (
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <p>This product is no longer available.</p>
                        <Button variant="outline" size="sm" onClick={() => toggle(id)}>
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <Skeleton className="aspect-[4/3] rounded-lg" />
                    )}
                  </th>
                )
              })}
              {compare.length < MAX_COMPARE && (
                <th scope="col" className="p-4 align-middle font-normal">
                  <Link to={paths.products} className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-muted-foreground hover:border-primary hover:text-primary">
                    <Plus className="size-5" aria-hidden /> Add a product
                  </Link>
                </th>
              )}
            </tr>
          </thead>
          {!loading && (
            <tbody className="divide-y">
              {rows.map((row) => {
                const best = bestIndex(row, products)
                return (
                  <tr key={row.label}>
                    <th scope="row" className="p-4 text-left font-medium text-muted-foreground">
                      {row.label}
                    </th>
                    {products.map((p, i) => (
                      <td key={p.id} className={cn('p-4', i === best && 'bg-primary/5 font-medium')}>
                        {row.value(p)}
                        {i === best && <span className="sr-only"> (best)</span>}
                      </td>
                    ))}
                    {compare.length < MAX_COMPARE && <td />}
                  </tr>
                )
              })}
            </tbody>
          )}
        </table>
      </div>
    </div>
  )
}
