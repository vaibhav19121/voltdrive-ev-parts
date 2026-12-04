import type { ProductFormInput } from './schemas/product-admin.schema'
import type { AdminProduct } from './types/product-admin.types'

export const emptyProduct = (): ProductFormInput => ({
  name: '',
  sku: '',
  brand: '',
  category: 'accessories',
  icon: 'part',
  imageUrl: '',
  status: 'draft',
  price: Number.NaN,
  compareAtPrice: null,
  stock: 0,
  availability: 'in_stock',
  warrantyMonths: 12,
  shortDescription: '',
  description: '',
  compatibility: '',
  highlights: [],
  inTheBox: [],
  specs: [{ label: '', value: '' }],
})

/** Picks the writable fields from a stored product. */
export const toFormValues = (p: AdminProduct): ProductFormInput => ({
  name: p.name,
  sku: p.sku,
  brand: p.brand,
  category: p.category,
  icon: p.icon,
  imageUrl: p.imageUrl ?? '',
  status: p.status,
  price: p.price,
  compareAtPrice: p.compareAtPrice,
  stock: p.stock,
  availability: p.availability,
  warrantyMonths: p.warrantyMonths,
  shortDescription: p.shortDescription,
  description: p.description,
  compatibility: p.compatibility,
  highlights: p.highlights,
  inTheBox: p.inTheBox,
  specs: p.specs,
})
