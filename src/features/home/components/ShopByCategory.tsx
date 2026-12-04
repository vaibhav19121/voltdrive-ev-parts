import { ArrowRight, LayoutGrid } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { categoryIcons } from '@/features/catalog/components/product-icons'
import { useProducts } from '@/features/catalog/hooks/useProducts'
import { categoryLabels } from '@/features/catalog/catalog.constants'
import { catalogHref } from '@/features/catalog/catalog-params'
import { PRODUCT_CATEGORIES } from '@/features/catalog/types/catalog.types'
import { ScrollButtons } from '@/shared/components/ScrollButtons'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { useScrollRow } from '@/shared/hooks/useScrollRow'
import { SectionHeading } from './SectionHeading'

// 5 tiles per frame on desktop (4 gaps of 1rem), 3 on tablets, ~2 with a peek on phones.
const tileWidth = 'w-[calc((100%-1rem)/2.25)] sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-4rem)/5)]'
const tileClass =
  'group flex h-full flex-col items-center gap-3 rounded-xl border bg-card p-5 text-center transition-colors hover:border-foreground/20 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none'

/** Product, battery, charger, station and spare-part categories as a horizontal carousel. */
export function ShopByCategory() {
  // pageSize 1: we only need the category counts from the facets.
  const { data } = useProducts({ pageSize: 1 })
  const counts = data?.facets.categories
  const total = counts?.reduce((sum, c) => sum + c.count, 0)
  const { ref: rowRef, onScroll, canPrev, canNext, scroll } = useScrollRow<HTMLUListElement>()

  const countLabel = (count: number | undefined) =>
    count === undefined ? <Skeleton className="h-3 w-16" /> : <span className="text-xs text-muted-foreground tabular-nums">{count} {count === 1 ? 'product' : 'products'}</span>

  return (
    <section aria-labelledby="shop-category-h" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionHeading id="shop-category-h" title="Shop by category" description="Everything for your EV, from helmets to charging stations.">
        <ScrollButtons label="categories" canPrev={canPrev} canNext={canNext} onScroll={scroll} />
      </SectionHeading>
      <ul
        ref={rowRef}
        onScroll={onScroll}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
      >
        {PRODUCT_CATEGORIES.map((category) => {
          const Icon = categoryIcons[category]
          return (
            <li key={category} className={`${tileWidth} shrink-0 snap-start`}>
              <Link to={catalogHref(paths.products, { category })} className={tileClass}>
                <span
                  className="flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:text-foreground"
                  aria-hidden
                >
                  <Icon className="size-7" strokeWidth={1.5} />
                </span>
                <span className="font-medium">{categoryLabels[category]}</span>
                {countLabel(counts?.find((c) => c.value === category)?.count)}
              </Link>
            </li>
          )
        })}
        <li className={`${tileWidth} shrink-0 snap-start`}>
          <Link to={paths.products} className={`${tileClass} border-dashed`}>
            <span className="flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:text-foreground" aria-hidden>
              <LayoutGrid className="size-7" strokeWidth={1.5} />
            </span>
            <span className="flex items-center gap-1 font-medium">
              See all <ArrowRight className="size-4" aria-hidden />
            </span>
            {countLabel(total)}
          </Link>
        </li>
      </ul>
    </section>
  )
}
