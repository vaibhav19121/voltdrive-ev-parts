import type { Availability, ProductCategory, ProductIcon } from '@/features/catalog/types/catalog.types'
import type { ID } from '@/shared/types/common.types'

/** Max units of one product per order. Server enforces the same limit. */
export const MAX_LINE_QUANTITY = 10

export interface CartLine {
  id: ID
  productId: ID
  sku: string
  productName: string
  brand: string
  category: ProductCategory
  icon: ProductIcon
  tint: string
  /** Missing on orders placed before product photos existed. */
  imageUrl?: string | null
  quantity: number
  /** Current price from the catalogue — re-read by the server on every cart fetch. */
  unitPrice: number
  lineTotal: number
  availability: Availability
}

/** All money is computed server-side. The client never adds these numbers up itself. */
export interface CartPricing {
  currency: string
  subtotal: number
  discount: number
  /** GST on (subtotal − discount). */
  tax: number
  taxRatePercent: number
  shipping: number
  total: number
}

export interface Cart {
  items: CartLine[]
  itemCount: number
  promoCode: string | null
  pricing: CartPricing
  /** Server-side notices, e.g. "Alarm Disc Lock is out of stock". */
  warnings: string[]
  /** Changes whenever contents or prices change; checkout sends it back to detect stale carts. */
  version: string
}

export interface AddToCartPayload {
  productId: ID
  quantity: number
}
