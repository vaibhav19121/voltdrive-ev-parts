import { productIcons } from '@/features/catalog/components/product-icons'
import { ProductImage } from '@/features/catalog/components/ProductImage'
import type { OrderLine } from '@/features/orders/types/order.types'

/** Decorative image for a cart/order line (the name is always shown next to it). */
export function LineThumbnail({ line, className }: { line: Pick<OrderLine, 'icon' | 'tint' | 'imageUrl'>; className?: string }) {
  return <ProductImage icon={productIcons[line.icon]} tint={line.tint} src={line.imageUrl} title="" className={className} />
}
