import { CircleCheck, Eye, Star } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { AddToCartButton } from '@/features/cart/components/AddToCartButton'
import { usePrefetchProduct } from '@/features/product-details/hooks/useProduct'
import { CompareButton, FavoriteButton } from '@/features/shortlist/components/ShortlistButtons'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { formatNumber } from '@/shared/lib/formatters'
import { cn } from '@/shared/lib/utils'
import { categoryLabels } from '../catalog.constants'
import { discountPercent } from '../catalog.utils'
import type { ProductSummary } from '../types/catalog.types'
import { AvailabilityBadge } from './AvailabilityBadge'
import { PriceTag } from './PriceTag'
import { productIcons } from './product-icons'
import { ProductImage } from './ProductImage'
import { QuickViewDialog } from './QuickViewDialog'

export function ProductCard({ product, className }: { product: ProductSummary; className?: string }) {
  const prefetch = usePrefetchProduct()
  const [quickView, setQuickView] = useState(false)
  const off = discountPercent(product.price, product.compareAtPrice)

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-xl border bg-card transition-colors hover:border-foreground/20 focus-within:ring-2 focus-within:ring-ring/50',
        className,
      )}
      onMouseEnter={() => prefetch(product.id)}
    >
      <div className="relative overflow-hidden">
        <ProductImage
          icon={productIcons[product.icon]}
          tint={product.tint}
          src={product.imageUrl}
          title=""
          className="rounded-none"
        />
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {off > 0 && <Badge className="bg-foreground text-background tabular-nums">−{off}%</Badge>}
          {product.availability !== 'in_stock' && <AvailabilityBadge availability={product.availability} />}
        </div>
        {/* Above the card's full-size link (z-10). Visible on hover/focus with a pointer, always on touch. */}
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100">
          <FavoriteButton productId={product.id} productName={product.name} />
          <CompareButton productId={product.id} productName={product.name} />
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            aria-label={`Quick view ${product.name}`}
            title="Quick view"
            onClick={() => setQuickView(true)}
            className="rounded-full bg-background/90 shadow-sm backdrop-blur"
          >
            <Eye />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate">
              {product.brand} · {categoryLabels[product.category]}
            </span>
            <span className="flex shrink-0 items-center gap-1">
              <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
              {product.rating.toFixed(1)}
              <span className="sr-only">out of 5,</span> ({formatNumber(product.reviewCount)}
              <span className="sr-only"> reviews</span>)
            </span>
          </div>
          <h3 className="font-heading leading-snug font-medium">
            <Link to={paths.productDetails(product.id)} onFocus={() => prefetch(product.id)} className="outline-none after:absolute after:inset-0">
              {product.name}
            </Link>
          </h3>
          <p className="line-clamp-2 text-sm text-muted-foreground">{product.shortDescription}</p>
        </div>
        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <CircleCheck className="mt-px size-3.5 shrink-0" aria-hidden />
          <span>
            <span className="sr-only">Fits: </span>
            {product.compatibility}
          </span>
        </p>
        <div className="mt-auto space-y-3">
          <PriceTag price={product.price} compareAtPrice={product.compareAtPrice} currency={product.currency} />
          <div className="relative z-10">
            <AddToCartButton productId={product.id} productName={product.name} availability={product.availability} size="default" variant="outline" />
          </div>
        </div>
      </div>
      {quickView && <QuickViewDialog productId={product.id} open={quickView} onOpenChange={setQuickView} />}
    </article>
  )
}
