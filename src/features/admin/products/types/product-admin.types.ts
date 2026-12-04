import type { Product } from '@/features/catalog/types/catalog.types'
import type { ISODateString } from '@/shared/types/common.types'

export const PRODUCT_STATUSES = ['draft', 'published', 'archived'] as const
export type ProductStatus = (typeof PRODUCT_STATUSES)[number]

/** Full product record as the admin API returns it. */
export interface AdminProduct extends Product {
  status: ProductStatus
  /** Units available to sell. Never exposed by the public catalogue API. */
  stock: number
  /** Lifetime units sold; drives "Most popular". Server-maintained. */
  unitsSold: number
  updatedAt: ISODateString
}

export type AdminProductSummary = Pick<
  AdminProduct,
  'id' | 'sku' | 'name' | 'brand' | 'category' | 'icon' | 'tint' | 'imageUrl' | 'status' | 'price' | 'currency' | 'availability' | 'stock' | 'unitsSold' | 'updatedAt'
>

/** Writable fields. Ratings, sales and the illustration tint are computed by the server. */
export type ProductInput = Omit<AdminProduct, 'id' | 'createdAt' | 'updatedAt' | 'currency' | 'rating' | 'reviewCount' | 'unitsSold' | 'tint'>

export interface AdminProductFilters {
  q?: string
  status?: ProductStatus
  category?: string
  sort?: string
  page?: number
  pageSize?: number
}
