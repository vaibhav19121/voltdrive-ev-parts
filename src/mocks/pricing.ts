import { type Cart, type CartLine, type CartPricing } from '@/features/cart/types/cart.types'
import { formatCurrency } from '@/shared/lib/formatters'
import { productsDb } from './products-db'

/**
 * Server-side pricing rules for the mock backend. The real backend owns these;
 * the frontend only ever displays the numbers it receives.
 */
export const GST_RATE_PERCENT = 18
/** Flat shipping, free from the threshold upwards. */
export const SHIPPING = { fee: 149, freeFrom: 5_000 }

export const PROMO_CODES: Record<string, { label: string; minSubtotal: number; apply: (subtotal: number) => number }> = {
  VOLT500: { label: '₹500 off orders over ₹5,000', minSubtotal: 5_000, apply: () => 500 },
  GOELECTRIC: { label: '10% off, up to ₹5,000', minSubtotal: 2_000, apply: (subtotal) => Math.min(Math.round(subtotal * 0.1), 5_000) },
}

export const promoMinimumMessage = (code: string) =>
  `${code} needs a cart subtotal of at least ${formatCurrency(PROMO_CODES[code]!.minSubtotal, 'INR')}.`

export interface StoredCartLine {
  id: string
  productId: string
  quantity: number
}

export interface StoredCart {
  lines: StoredCartLine[]
  promoCode: string | null
}

function hash(value: string) {
  let h = 0
  for (let i = 0; i < value.length; i++) h = (Math.imul(31, h) + value.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

/** The promo discount, or 0 when the code is unknown or the subtotal is under its minimum. */
export function promoDiscount(promoCode: string | null, subtotal: number) {
  const promo = promoCode ? PROMO_CODES[promoCode] : undefined
  return promo && subtotal >= promo.minSubtotal ? promo.apply(subtotal) : 0
}

export function priceLines(items: Pick<CartLine, 'lineTotal'>[], promoCode: string | null): CartPricing {
  const subtotal = items.reduce((sum, line) => sum + line.lineTotal, 0)
  const discount = promoDiscount(promoCode, subtotal)
  const tax = Math.round(((subtotal - discount) * GST_RATE_PERCENT) / 100)
  const shipping = subtotal === 0 || subtotal >= SHIPPING.freeFrom ? 0 : SHIPPING.fee
  return { currency: 'INR', subtotal, discount, tax, taxRatePercent: GST_RATE_PERCENT, shipping, total: subtotal - discount + tax + shipping }
}

/** Joins stored lines with the live catalogue and prices the result, like a backend cart service. */
export function buildCart(stored: StoredCart): Cart {
  const warnings: string[] = []
  const items: CartLine[] = []

  for (const line of stored.lines) {
    const product = productsDb.findPublished(line.productId)
    if (!product) {
      warnings.push('An item in your cart is no longer sold and was removed.')
      continue
    }
    if (product.availability === 'out_of_stock') warnings.push(`${product.name} is out of stock. Remove it to continue to checkout.`)
    items.push({
      id: line.id,
      productId: product.id,
      sku: product.sku,
      productName: product.name,
      brand: product.brand,
      category: product.category,
      icon: product.icon,
      tint: product.tint,
      imageUrl: product.imageUrl ?? null,
      quantity: line.quantity,
      unitPrice: product.price,
      lineTotal: product.price * line.quantity,
      availability: product.availability,
    })
  }

  const pricing = priceLines(items, stored.promoCode)
  if (stored.promoCode && PROMO_CODES[stored.promoCode] && pricing.discount === 0 && items.length) {
    warnings.push(`${promoMinimumMessage(stored.promoCode)} It will apply once your cart reaches that amount.`)
  }
  return {
    items,
    itemCount: items.reduce((sum, line) => sum + line.quantity, 0),
    promoCode: stored.promoCode,
    pricing,
    warnings,
    version: hash(JSON.stringify([items.map((i) => [i.id, i.quantity, i.unitPrice]), pricing.total])),
  }
}
