import { paths } from '@/app/router/paths'
import { catalogHref } from '@/features/catalog/catalog-params'
import { useProducts } from '@/features/catalog/hooks/useProducts'
import { BrandGrid } from '../components/BrandGrid'
import { ContactCards } from '../components/ContactCards'
import { HeroCarousel } from '../components/HeroCarousel'
import { ProductRail } from '../components/ProductRail'
import { ServicePromo } from '../components/ServicePromo'
import { ShopByCategory } from '../components/ShopByCategory'
import { TrustStrip } from '../components/TrustStrip'

export function HomePage() {
  // One lightweight request supplies brand counts (facets cover the whole catalogue).
  const { data } = useProducts({ pageSize: 1 })

  return (
    <>
      <HeroCarousel />
      <ShopByCategory />
      <ProductRail id="popular-h" title="Most popular" description="What other EV owners are buying right now." filters={{ sort: 'popular' }} viewAllTo={catalogHref(paths.products, { sort: 'popular' })} />
      <ProductRail
        id="deals-h"
        title="Offers"
        description="Limited-time prices on selected parts."
        filters={{ onSale: true, sort: 'price_asc' }}
        viewAllTo={catalogHref(paths.products, { onSale: true })}
      />
      <TrustStrip />
      <ProductRail
        id="charging-h"
        title="Charging essentials"
        description="Portable chargers, wall boxes and cables."
        filters={{ category: 'chargers', sort: 'popular' }}
        viewAllTo={catalogHref(paths.products, { category: 'chargers' })}
      />
      <ProductRail id="favourites-h" title="Customer favourites" description="Highest rated by owners." filters={{ sort: 'top_rated' }} viewAllTo={catalogHref(paths.products, { sort: 'top_rated' })} />
      <BrandGrid facets={data?.facets} />
      <ProductRail id="new-h" title="New arrivals" description="The latest additions to the catalogue." filters={{ sort: 'newest' }} viewAllTo={catalogHref(paths.products, { sort: 'newest' })} />
      <ServicePromo />
      <ContactCards />
    </>
  )
}
