import type { AdminProduct, ProductInput } from '@/features/admin/products/types/product-admin.types'
import { categoryTints } from '@/features/catalog/catalog.constants'
import type { Availability, Product } from '@/features/catalog/types/catalog.types'
import { seedPopularity, seedProducts } from './data/products'
import { readStore, writeStore } from './storage'

const PRODUCTS_KEY = 'ev-mock:products:v3'

const seed: AdminProduct[] = [
  ...seedProducts.map((p) => ({
    ...p,
    status: 'published' as const,
    stock: p.availability === 'in_stock' ? 10 + ((seedPopularity[p.id] ?? 0) % 40) : 0,
    unitsSold: (seedPopularity[p.id] ?? 0) * 7,
    updatedAt: p.createdAt,
  })),
  // A draft, to show that unpublished products stay out of the storefront.
  {
    ...seedProducts.find((p) => p.id === 'chg-portable-3kw')!,
    id: 'chg-portable-7kw',
    sku: 'VD-CHG-120',
    name: 'Portable 7.4 kW Charger',
    shortDescription: 'Industrial-socket travel charger, adjustable up to 32 A.',
    price: 24_999,
    rating: 0,
    reviewCount: 0,
    status: 'draft' as const,
    stock: 0,
    unitsSold: 0,
    createdAt: '2026-11-20T00:00:00.000Z',
    updatedAt: '2026-11-25T00:00:00.000Z',
  },
]

const seedImages = new Map(seed.map((p) => [p.id, p.imageUrl ?? null]))

/** Catalogues saved before products had photos get the seed photo; an admin's own choice (even "none") is kept. */
const withSeedImage = (p: AdminProduct): AdminProduct => ('imageUrl' in p ? p : { ...p, imageUrl: seedImages.get(p.id) ?? null })

/** "In stock" with zero units left is really out of stock. */
export const effectiveAvailability = (p: Pick<AdminProduct, 'availability' | 'stock'>): Availability =>
  p.availability === 'in_stock' && p.stock <= 0 ? 'out_of_stock' : p.availability

/** Public view: drops admin-only fields and applies server rules. */
export function toPublicProduct(product: AdminProduct): Product {
  const { status: _s, stock: _st, unitsSold: _u, updatedAt: _up, ...rest } = product
  return {
    ...rest,
    availability: effectiveAvailability(product),
    // An offer only counts if the original price is actually higher.
    compareAtPrice: product.compareAtPrice && product.compareAtPrice > product.price ? product.compareAtPrice : null,
  }
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export const productsDb = {
  all: (): AdminProduct[] => readStore(PRODUCTS_KEY, seed).map(withSeedImage),
  find: (id: string) => productsDb.all().find((p) => p.id === id),
  /** What shoppers can see and buy. */
  published: (): (Product & { unitsSold: number })[] =>
    productsDb
      .all()
      .filter((p) => p.status === 'published')
      .map((p) => ({ ...toPublicProduct(p), unitsSold: p.unitsSold })),
  findPublished: (id: string) => {
    const product = productsDb.find(id)
    return product?.status === 'published' ? toPublicProduct(product) : undefined
  },
  save: (products: AdminProduct[]) => writeStore(PRODUCTS_KEY, products),

  create: (input: ProductInput): AdminProduct => {
    const all = productsDb.all()
    let id = slugify(input.name) || 'product'
    while (all.some((p) => p.id === id)) id = `${id}-${Math.floor(Math.random() * 900 + 100)}`
    const now = new Date().toISOString()
    const product: AdminProduct = {
      ...input,
      id,
      currency: 'INR',
      tint: categoryTints[input.category],
      rating: 0,
      reviewCount: 0,
      unitsSold: 0,
      createdAt: now,
      updatedAt: now,
    }
    productsDb.save([...all, product])
    return product
  },

  update: (id: string, changes: Partial<ProductInput>): AdminProduct | undefined => {
    const all = productsDb.all()
    const existing = all.find((p) => p.id === id)
    if (!existing) return undefined
    const merged = { ...existing, ...changes, id, updatedAt: new Date().toISOString() }
    const updated: AdminProduct = { ...merged, tint: categoryTints[merged.category] }
    productsDb.save(all.map((p) => (p.id === id ? updated : p)))
    return updated
  },

  remove: (id: string) => productsDb.save(productsDb.all().filter((p) => p.id !== id)),
}
