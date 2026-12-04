import { ShoppingCart } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/hooks/useAuth'
import type { Availability } from '@/features/catalog/types/catalog.types'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/lib/utils'
import { useAddToCart } from '../hooks/useCart'

interface AddToCartButtonProps {
  productId: string
  /** Shown in the confirmation toast. */
  productName: string
  availability: Availability
  quantity?: number
  size?: ComponentProps<typeof Button>['size']
  variant?: ComponentProps<typeof Button>['variant']
  className?: string
  /** Called after a successful add (e.g. to close a quick-view dialog). */
  onAdded?: () => void
}

export function AddToCartButton({ productId, productName, availability, quantity = 1, size = 'lg', variant, className, onAdded }: AddToCartButtonProps) {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const addToCart = useAddToCart()

  const outOfStock = availability === 'out_of_stock'
  const label = outOfStock ? 'Out of stock' : availability === 'pre_order' ? 'Pre-order' : 'Add to cart'

  const handleClick = () => {
    if (!isAuthenticated) {
      // Come back to the same page after signing in.
      navigate(paths.login, { state: { from: location.pathname + location.search } })
      return
    }
    addToCart.mutate(
      { productId, quantity },
      {
        onSuccess: () => {
          toast.success(`${quantity > 1 ? `${quantity} × ` : ''}${productName} added to your cart`, {
            action: { label: 'View cart', onClick: () => navigate(paths.cart) },
          })
          onAdded?.()
        },
      },
    )
  }

  return (
    <Button size={size} variant={variant} className={cn('w-full', size === 'lg' && 'h-11', className)} disabled={outOfStock || addToCart.isPending} onClick={handleClick}>
      <ShoppingCart data-icon="inline-start" />
      {addToCart.isPending ? 'Adding…' : label}
    </Button>
  )
}
