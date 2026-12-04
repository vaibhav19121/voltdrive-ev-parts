import { describe, expect, it } from 'vitest'
import { catalogHref, parseCatalogParams, toCatalogSearchParams } from './catalog-params'
import { discountPercent } from './catalog.utils'

describe('parseCatalogParams', () => {
  it('keeps known values and trims text', () => {
    const filters = parseCatalogParams(new URLSearchParams('category=chargers&sort=price_asc&q=%20type%202%20&onSale=true&page=3'))
    expect(filters).toMatchObject({ category: 'chargers', q: 'type 2', onSale: true, page: 3 })
  })

  it('drops unknown or meaningless values instead of sending them to the server', () => {
    const filters = parseCatalogParams(new URLSearchParams('category=vehicles&sort=random&q=%20%20&onSale=yes&page=1'))
    expect(filters).toEqual({
      category: undefined,
      brand: undefined,
      q: undefined,
      sort: undefined,
      onSale: undefined,
      page: undefined,
    })
  })
})

describe('toCatalogSearchParams / catalogHref', () => {
  it('omits empty values and joins arrays', () => {
    expect(toCatalogSearchParams({ q: '', onSale: false, ids: ['a', 'b'], page: 2 })).toEqual({ ids: 'a,b', page: '2' })
  })

  it('round-trips through the URL', () => {
    const href = catalogHref('/products', { category: 'batteries', onSale: true })
    expect(href).toBe('/products?category=batteries&onSale=true')
    expect(parseCatalogParams(new URLSearchParams(href.split('?')[1]))).toMatchObject({ category: 'batteries', onSale: true })
    expect(catalogHref('/products', {})).toBe('/products')
  })
})

describe('discountPercent', () => {
  it('rounds the saving and ignores non-offers', () => {
    expect(discountPercent(750, 1000)).toBe(25)
    expect(discountPercent(999, 1499)).toBe(33)
    expect(discountPercent(1000, 1000)).toBe(0)
    expect(discountPercent(1000, null)).toBe(0)
  })
})
