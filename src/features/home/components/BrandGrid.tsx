import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { catalogHref } from '@/features/catalog/catalog-params'
import type { ProductListResponse } from '@/features/catalog/types/catalog.types'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { SectionHeading } from './SectionHeading'

export function BrandGrid({ facets }: { facets: ProductListResponse['facets'] | undefined }) {
  return (
    <section aria-labelledby="brands-h" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionHeading id="brands-h" title="Shop by brand" viewAll={{ label: 'See all', to: paths.products }} />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {facets
          ? facets.brands.map((brand) => (
              <li key={brand.value}>
                <Link
                  to={catalogHref(paths.products, { brand: brand.value })}
                  className="flex h-full items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-foreground/20 hover:bg-muted/60"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted font-heading text-lg font-medium text-muted-foreground" aria-hidden>
                    {brand.value[0]}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{brand.value}</span>
                    <span className="block text-xs text-muted-foreground tabular-nums">
                      {brand.count} {brand.count === 1 ? 'product' : 'products'}
                    </span>
                  </span>
                </Link>
              </li>
            ))
          : Array.from({ length: 6 }, (_, i) => (
              <li key={i}>
                <Skeleton className="h-[74px] rounded-xl" />
              </li>
            ))}
      </ul>
    </section>
  )
}
