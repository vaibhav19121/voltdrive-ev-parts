import { ArrowLeft, CircleCheck, PackageX, ShieldCheck, Star, Truck } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { paths } from '@/app/router/paths'
import { AddToCartButton } from '@/features/cart/components/AddToCartButton'
import { MAX_LINE_QUANTITY } from '@/features/cart/types/cart.types'
import { categoryLabels } from '@/features/catalog/catalog.constants'
import { catalogHref } from '@/features/catalog/catalog-params'
import { discountPercent } from '@/features/catalog/catalog.utils'
import { AvailabilityBadge } from '@/features/catalog/components/AvailabilityBadge'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import { ProductCard } from '@/features/catalog/components/ProductCard'
import { productIcons } from '@/features/catalog/components/product-icons'
import { ProductImage } from '@/features/catalog/components/ProductImage'
import { useProducts } from '@/features/catalog/hooks/useProducts'
import type { Product } from '@/features/catalog/types/catalog.types'
import { CompareButton, FavoriteButton } from '@/features/shortlist/components/ShortlistButtons'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { QuantityStepper } from '@/shared/components/QuantityStepper'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Separator } from '@/shared/components/ui/separator'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { getErrorStatus } from '@/shared/lib/api-client'
import { formatNumber } from '@/shared/lib/formatters'
import { useProduct } from '../hooks/useProduct'

function RelatedProducts({ product }: { product: Product }) {
  const { data } = useProducts({ category: product.category, excludeId: product.id, pageSize: 4 })
  if (!data?.items.length) return null
  return (
    <section aria-labelledby="related-h" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="related-h" className="font-heading text-xl font-semibold">
          More in {categoryLabels[product.category]}
        </h2>
        <Link to={catalogHref(paths.products, { category: product.category })} className="text-sm font-medium text-primary hover:underline">
          See all
        </Link>
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {data.items.map((item) => (
          <li key={item.id} className="flex">
            <ProductCard product={item} className="w-full" />
          </li>
        ))}
      </ul>
    </section>
  )
}

function Details({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1)
  const off = discountPercent(product.price, product.compareAtPrice)

  return (
    <>
      <title>{`${product.name} | VoltDrive`}</title>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative lg:sticky lg:top-24 lg:self-start">
          <ProductImage
            icon={productIcons[product.icon]}
            tint={product.tint}
            src={product.imageUrl}
            title={product.name}
            className="rounded-2xl border bg-card"
          />
          {off > 0 && <Badge className="absolute top-4 left-4 bg-red-600 text-white">−{off}%</Badge>}
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              {product.brand} · SKU {product.sku} ·{' '}
              <Link to={catalogHref(paths.products, { category: product.category })} className="hover:underline">
                {categoryLabels[product.category]}
              </Link>
            </p>
            <h1 className="font-heading text-3xl font-bold tracking-tight">{product.name}</h1>
            <p className="flex items-center gap-1.5 text-sm">
              <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden />
              <span className="font-medium">{product.rating.toFixed(1)}</span>
              <span className="sr-only">out of 5,</span>
              <span className="text-muted-foreground">({formatNumber(product.reviewCount)} reviews)</span>
            </p>
          </div>

          <p className="text-muted-foreground">{product.description}</p>

          <div className="space-y-4 rounded-2xl border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <PriceTag price={product.price} compareAtPrice={product.compareAtPrice} currency={product.currency} />
              <AvailabilityBadge availability={product.availability} />
            </div>
            <p className="flex items-start gap-2 text-sm">
              <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              <span>
                <span className="font-medium">Fits:</span> {product.compatibility}
              </span>
            </p>
            <div className="flex gap-3">
              {product.availability !== 'out_of_stock' && (
                <QuantityStepper value={quantity} onChange={setQuantity} max={MAX_LINE_QUANTITY} label={product.name} />
              )}
              <AddToCartButton
                productId={product.id}
                productName={product.name}
                availability={product.availability}
                quantity={quantity}
                onAdded={() => setQuantity(1)}
              />
              <FavoriteButton productId={product.id} productName={product.name} className="size-11 shrink-0" />
              <CompareButton productId={product.id} productName={product.name} className="size-11 shrink-0" />
            </div>
            <p className="text-xs text-muted-foreground">GST and shipping are calculated at checkout.</p>
          </div>

          <ul className="grid gap-3 text-sm sm:grid-cols-2">
            <li className="flex items-center gap-2 rounded-lg bg-muted/50 p-3">
              <ShieldCheck className="size-5 shrink-0 text-primary" aria-hidden />
              {product.warrantyMonths > 0 ? `${product.warrantyMonths}-month warranty` : 'Consumable — no warranty'}
            </li>
            <li className="flex items-center gap-2 rounded-lg bg-muted/50 p-3">
              <Truck className="size-5 shrink-0 text-primary" aria-hidden />
              Free shipping on orders of ₹5,000 or more
            </li>
          </ul>

          <section aria-labelledby="highlights-h" className="space-y-2">
            <h2 id="highlights-h" className="font-heading font-semibold">
              Highlights
            </h2>
            <ul className="space-y-1.5 text-sm">
              {product.highlights.map((h) => (
                <li key={h} className="flex gap-2">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  {h}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <Separator className="my-12" />

      <div className="grid gap-10 md:grid-cols-2">
        <section aria-labelledby="specs-h" className="space-y-3">
          <h2 id="specs-h" className="font-heading text-xl font-semibold">
            Specifications
          </h2>
          <dl className="divide-y rounded-xl border">
            {[...product.specs, { label: 'Brand', value: product.brand }].map((spec) => (
              <div key={spec.label} className="flex justify-between gap-4 px-4 py-3 text-sm">
                <dt className="text-muted-foreground">{spec.label}</dt>
                <dd className="text-right font-medium">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="box-h" className="space-y-3">
          <h2 id="box-h" className="font-heading text-xl font-semibold">
            In the box
          </h2>
          <ul className="list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
            {product.inTheBox.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <Separator className="my-12" />
      <RelatedProducts product={product} />
    </>
  )
}

export function ProductDetailsPage() {
  const { productId = '' } = useParams()
  const { data: product, isPending, isError, error, refetch } = useProduct(productId)

  let content
  if (isPending) {
    content = (
      <div className="grid gap-10 lg:grid-cols-2" aria-busy="true" aria-label="Loading product">
        <Skeleton className="aspect-[4/3] rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      </div>
    )
  } else if (isError && getErrorStatus(error) === 404) {
    content = (
      <EmptyState
        icon={PackageX}
        title="Product not found"
        description="This product may have been discontinued, or the link is wrong."
        action={
          <Button asChild>
            <Link to={paths.products}>Browse all products</Link>
          </Button>
        }
      />
    )
  } else if (isError || !product) {
    content = <ErrorState title="Couldn’t load this product" error={error} onRetry={() => refetch()} />
  } else {
    // Keyed so the quantity resets when moving to a related product.
    content = <Details key={product.id} product={product} />
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Button asChild variant="ghost" size="sm" className="mb-6 -ml-2">
        <Link to={product ? catalogHref(paths.products, { category: product.category }) : paths.products}>
          <ArrowLeft data-icon="inline-start" /> {product ? `All ${categoryLabels[product.category].toLowerCase()}` : 'All products'}
        </Link>
      </Button>
      {content}
    </div>
  )
}
