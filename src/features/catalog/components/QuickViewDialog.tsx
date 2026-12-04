import { CircleCheck, Star } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { AddToCartButton } from '@/features/cart/components/AddToCartButton'
import { useProduct } from '@/features/product-details/hooks/useProduct'
import { CompareButton, FavoriteButton } from '@/features/shortlist/components/ShortlistButtons'
import { ErrorState } from '@/shared/components/ErrorState'
import { QuantityStepper } from '@/shared/components/QuantityStepper'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatNumber } from '@/shared/lib/formatters'
import { MAX_LINE_QUANTITY } from '@/features/cart/types/cart.types'
import { categoryLabels } from '../catalog.constants'
import { AvailabilityBadge } from './AvailabilityBadge'
import { PriceTag } from './PriceTag'
import { productIcons } from './product-icons'
import { ProductImage } from './ProductImage'

interface QuickViewDialogProps {
  productId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Key details and add-to-cart without leaving the listing. Uses the same cache as the details page. */
export function QuickViewDialog({ productId, open, onOpenChange }: QuickViewDialogProps) {
  const { data: product, isPending, isError, error, refetch } = useProduct(productId)
  const [quantity, setQuantity] = useState(1)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        {isPending ? (
          <div className="grid gap-6 sm:grid-cols-2" aria-busy="true">
            <DialogTitle className="sr-only">Loading product</DialogTitle>
            <Skeleton className="aspect-[4/3] rounded-xl" />
            <div className="space-y-3">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        ) : isError ? (
          <>
            <DialogTitle className="sr-only">Couldn’t load product</DialogTitle>
            <ErrorState title="Couldn’t load this product" error={error} onRetry={() => refetch()} />
          </>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            <ProductImage icon={productIcons[product.icon]} tint={product.tint} src={product.imageUrl} title={product.name} className="border" />
            <div className="space-y-4">
              <DialogHeader className="space-y-1 text-left">
                <p className="text-xs text-muted-foreground">
                  {product.brand} · {categoryLabels[product.category]} · SKU {product.sku}
                </p>
                <DialogTitle className="font-heading text-xl">{product.name}</DialogTitle>
                <DialogDescription>{product.shortDescription}</DialogDescription>
              </DialogHeader>
              <p className="flex items-center gap-1.5 text-sm">
                <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden />
                {product.rating.toFixed(1)} <span className="text-muted-foreground">({formatNumber(product.reviewCount)} reviews)</span>
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <PriceTag price={product.price} compareAtPrice={product.compareAtPrice} currency={product.currency} />
                <AvailabilityBadge availability={product.availability} />
              </div>
              <p className="flex items-start gap-2 text-sm">
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <span>
                  <span className="font-medium">Fits:</span> {product.compatibility}
                </span>
              </p>
              <div className="flex gap-2">
                {product.availability !== 'out_of_stock' && (
                  <QuantityStepper value={quantity} onChange={setQuantity} max={MAX_LINE_QUANTITY} label={product.name} />
                )}
                <AddToCartButton
                  productId={product.id}
                  productName={product.name}
                  availability={product.availability}
                  quantity={quantity}
                  onAdded={() => onOpenChange(false)}
                />
                <FavoriteButton productId={product.id} productName={product.name} className="size-11" />
                <CompareButton productId={product.id} productName={product.name} className="size-11" />
              </div>
              <Link to={paths.productDetails(product.id)} className="inline-block text-sm font-medium text-primary hover:underline" onClick={() => onOpenChange(false)}>
                Full details and specifications
              </Link>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
