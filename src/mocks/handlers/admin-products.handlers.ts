import { http, HttpResponse } from 'msw'
import type { AdminProduct, AdminProductSummary, ProductInput } from '@/features/admin/products/types/product-admin.types'
import { productInputSchema } from '@/features/admin/products/schemas/product-admin.schema'
import { auditDb } from '@/mocks/audit-db'
import { commerceDb } from '@/mocks/commerce-db'
import { effectiveAvailability, productsDb } from '@/mocks/products-db'
import { api, apiError, compareBy, networkDelay, paginate, parseSort, requireRole } from './utils'

const ADMIN = ['admin']

function toSummary(p: AdminProduct): AdminProductSummary {
  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    brand: p.brand,
    category: p.category,
    icon: p.icon,
    tint: p.tint,
    imageUrl: p.imageUrl ?? null,
    status: p.status,
    price: p.price,
    currency: p.currency,
    availability: effectiveAvailability(p),
    stock: p.stock,
    unitsSold: p.unitsSold,
    updatedAt: p.updatedAt,
  }
}

/** Same Zod schema as the admin form — validated again on the "server". */
function validate(body: unknown) {
  const result = productInputSchema.safeParse(body)
  if (result.success) return { data: result.data as ProductInput }
  const fieldErrors = Object.fromEntries(result.error.issues.map((i) => [i.path.join('.'), i.message]))
  return { error: apiError(422, 'Some product fields are invalid.', fieldErrors) }
}

/** SKUs must be unique across all products, including drafts and archived ones. */
const skuTaken = (sku: string, exceptId?: string) =>
  productsDb.all().some((p) => p.id !== exceptId && p.sku.toLowerCase() === sku.trim().toLowerCase())
const skuError = () => apiError(422, 'That SKU is already used by another product.', { sku: 'SKU already in use.' })

export const adminProductsHandlers = [
  http.get(api('/admin/products'), async ({ request }) => {
    await networkDelay()
    const auth = requireRole(request, ADMIN)
    if ('error' in auth) return auth.error
    const url = new URL(request.url)
    const q = url.searchParams.get('q')?.trim().toLowerCase()
    const status = url.searchParams.get('status')
    const category = url.searchParams.get('category')
    const [field, dir] = parseSort(url.searchParams.get('sort'), ['name', 'price', 'updatedAt', 'stock', 'unitsSold'], ['updatedAt', 'desc'])

    const rows = productsDb
      .all()
      .map(toSummary)
      .filter(
        (p) =>
          (!q || [p.name, p.brand, p.id, p.sku].some((v) => v.toLowerCase().includes(q))) &&
          (!status || p.status === status) &&
          (!category || p.category === category),
      )
      .sort(compareBy((p) => p[field as 'name' | 'price' | 'updatedAt' | 'stock' | 'unitsSold'], dir))

    return HttpResponse.json(paginate(rows, url))
  }),

  http.get(api('/admin/products/:productId'), async ({ request, params }) => {
    await networkDelay()
    const auth = requireRole(request, ADMIN)
    if ('error' in auth) return auth.error
    const product = productsDb.find(String(params.productId))
    return product ? HttpResponse.json(product) : apiError(404, 'Product not found.')
  }),

  http.post(api('/admin/products'), async ({ request }) => {
    await networkDelay()
    const auth = requireRole(request, ADMIN)
    if ('error' in auth) return auth.error
    const result = validate(await request.json())
    if (result.error) return result.error
    if (skuTaken(result.data.sku)) return skuError()
    const product = productsDb.create(result.data)
    auditDb.record({ actorId: auth.user.id, actorName: auth.user.name, action: 'product.create', targetType: 'product', targetId: product.id, summary: `Created ${product.name}` })
    return HttpResponse.json(product, { status: 201 })
  }),

  http.patch(api('/admin/products/:productId'), async ({ request, params }) => {
    await networkDelay()
    const auth = requireRole(request, ADMIN)
    if ('error' in auth) return auth.error
    const id = String(params.productId)
    const existing = productsDb.find(id)
    if (!existing) return apiError(404, 'Product not found.')
    const body = (await request.json()) as Partial<ProductInput>

    // Status-only change (publish / archive / restore) from the list page.
    if (Object.keys(body).length === 1 && body.status) {
      const product = productsDb.update(id, { status: body.status })!
      auditDb.record({ actorId: auth.user.id, actorName: auth.user.name, action: 'product.status', targetType: 'product', targetId: id, summary: `${existing.status} → ${body.status}` })
      return HttpResponse.json(product)
    }

    const result = validate(body)
    if (result.error) return result.error
    if (skuTaken(result.data.sku, id)) return skuError()
    const product = productsDb.update(id, result.data)!
    auditDb.record({ actorId: auth.user.id, actorName: auth.user.name, action: 'product.update', targetType: 'product', targetId: id, summary: `Updated ${product.name}` })
    return HttpResponse.json(product)
  }),

  http.delete(api('/admin/products/:productId'), async ({ request, params }) => {
    await networkDelay()
    const auth = requireRole(request, ADMIN)
    if ('error' in auth) return auth.error
    const id = String(params.productId)
    const product = productsDb.find(id)
    if (!product) return apiError(404, 'Product not found.')
    // Products that appear in orders are archived, never deleted, to keep order history intact.
    const ordered = commerceDb.orders.all().some((o) => o.items.some((i) => i.productId === id))
    if (ordered || product.status !== 'draft') {
      return apiError(409, 'Only unpublished drafts that have never been ordered can be deleted. Archive this product instead.')
    }
    productsDb.remove(id)
    auditDb.record({ actorId: auth.user.id, actorName: auth.user.name, action: 'product.delete', targetType: 'product', targetId: id, summary: `Deleted draft ${product.name}` })
    return new HttpResponse(null, { status: 204 })
  }),
]
