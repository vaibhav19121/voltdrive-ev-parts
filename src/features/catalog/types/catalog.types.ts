import type { Paginated } from '@/shared/types/api.types'
import type { ID, ISODateString } from '@/shared/types/common.types'

export const AVAILABILITY = ['in_stock', 'pre_order', 'out_of_stock'] as const
export type Availability = (typeof AVAILABILITY)[number]

/** Product lines the store sells. Order matches the storefront. */
export const PRODUCT_CATEGORIES = ['accessories', 'batteries', 'chargers', 'charging-stations', 'spare-parts'] as const
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]

export const SORT_OPTIONS = ['popular', 'price_asc', 'price_desc', 'top_rated', 'newest'] as const
export type ProductSort = (typeof SORT_OPTIONS)[number]

/** Illustration keys; the client maps each to an icon, shown when a product has no photo. */
export const PRODUCT_ICONS = [
  'helmet', 'cover', 'mat', 'seat', 'phone', 'lock', 'light', 'cleaning',
  'battery', 'battery-pack', 'charger', 'cable', 'adapter', 'station',
  'brake', 'tyre', 'wiper', 'controller', 'motor', 'part',
] as const
export type ProductIcon = (typeof PRODUCT_ICONS)[number]

export interface ProductSummary {
  id: ID
  sku: string
  name: string
  brand: string
  category: ProductCategory
  price: number
  /** Original price when on offer; null otherwise. */
  compareAtPrice: number | null
  currency: string
  rating: number
  reviewCount: number
  availability: Availability
  shortDescription: string
  /** Free-text fit, e.g. "Most 60–72 V electric scooters". */
  compatibility: string
  icon: ProductIcon
  /** Accent colour for the illustration (derived from the category). */
  tint: string
  /** Product photo URL. When missing (or it fails to load) the icon illustration is shown instead. */
  imageUrl?: string | null
  createdAt: ISODateString
}

export interface Product extends ProductSummary {
  description: string
  highlights: string[]
  specs: { label: string; value: string }[]
  inTheBox: string[]
  warrantyMonths: number
}

export interface ProductFilters {
  category?: ProductCategory
  brand?: string
  q?: string
  sort?: ProductSort
  onSale?: boolean
  /** Fetch specific products (favourites). */
  ids?: ID[]
  /** Leave one product out (for "More like this" rows). */
  excludeId?: ID
  page?: number
  pageSize?: number
}

export interface ProductListResponse extends Paginated<ProductSummary> {
  /** Counts across the whole catalogue, regardless of the current filters. */
  facets: {
    categories: { value: ProductCategory; count: number }[]
    brands: { value: string; count: number }[]
  }
}
