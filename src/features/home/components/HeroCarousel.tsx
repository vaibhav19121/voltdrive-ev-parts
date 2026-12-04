import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { catalogHref } from '@/features/catalog/catalog-params'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/lib/utils'
import { LiveDot } from './LiveDot'

interface Slide {
  label: string
  title: string
  body: string
  /** A live fact, shown with the signal dot. */
  live?: string
  cta: { label: string; to: string }
  secondary?: { label: string; to: string }
  /** Stand-in product photograph from public/images/products (see CREDITS.md). */
  image: string
}

const slides: Slide[] = [
  {
    label: 'Home charging',
    title: 'Charge overnight with a 7.4 kW wall charger',
    body: 'Smart chargers with scheduling and solar mode, installed by our technicians.',
    cta: { label: 'Shop chargers', to: catalogHref(paths.products, { category: 'chargers' }) },
    secondary: { label: 'Charging stations', to: catalogHref(paths.products, { category: 'charging-stations' }) },
    image: '/images/products/chg-wallbox-7kw.jpg',
  },
  {
    label: 'Offers',
    title: 'Up to 20% off parts and accessories',
    body: 'Reduced prices on helmets, batteries, chargers and spares. Free shipping on orders over ₹5,000.',
    cta: { label: 'Shop offers', to: catalogHref(paths.products, { onSale: true }) },
    image: '/images/products/chg-type2-cable.jpg',
  },
  {
    label: 'Batteries',
    title: 'Swappable packs that add 70 km',
    body: 'Certified LFP and NMC packs for scooters and motorcycles, with up to 5 years’ warranty.',
    cta: { label: 'Shop batteries', to: catalogHref(paths.products, { category: 'batteries' }) },
    image: '/images/products/bat-moto-4kwh.jpg',
  },
  {
    label: 'Fitting and repair',
    title: 'Fitting at four VoltDrive centres',
    body: 'Part fitting, battery checks and charger installation in Bengaluru, Mumbai, Pune and Hyderabad.',
    live: 'Live slot availability, same day where possible',
    cta: { label: 'Book a fitting', to: paths.serviceBook },
    secondary: { label: 'Spare parts', to: catalogHref(paths.products, { category: 'spare-parts' }) },
    image: '/images/products/spr-scooter-tyre.jpg',
  },
]

/**
 * Highlights banner. Changes slide only when the shopper asks (buttons, dots,
 * arrow keys): nothing moves on a timer. All slides share one grid cell, so
 * the banner is as tall as its tallest slide.
 */
export function HeroCarousel() {
  const [index, setIndex] = useState(0)
  const go = useCallback((next: number) => setIndex((next + slides.length) % slides.length), [])

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="border-b"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(index + 1)
        if (e.key === 'ArrowLeft') go(index - 1)
      }}
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12">
        <div className="grid" aria-live="polite">
          {slides.map((slide, i) => (
            <div
              key={slide.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}: ${slide.label}`}
              aria-hidden={i !== index}
              inert={i !== index}
              className={cn(
                'col-start-1 row-start-1 grid content-start items-center gap-8 md:content-center transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:grid-cols-2 lg:gap-12',
                i === index ? 'opacity-100' : 'pointer-events-none opacity-0',
              )}
            >
              <div className="order-2 space-y-6 md:order-1">
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">{slide.label}</p>
                  <h2 className="font-heading text-4xl leading-[1.05] font-medium tracking-tight text-balance sm:text-5xl lg:text-6xl">{slide.title}</h2>
                  <p className="max-w-md text-lg leading-7 text-muted-foreground">{slide.body}</p>
                  {slide.live && (
                    <p className="flex items-center gap-2 text-sm">
                      <LiveDot />
                      {slide.live}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button asChild size="lg" className="h-11 px-5">
                    <Link to={slide.cta.to}>
                      {slide.cta.label} <ArrowRight data-icon="inline-end" />
                    </Link>
                  </Button>
                  {slide.secondary && (
                    <Button asChild size="lg" variant="outline" className="h-11 px-5">
                      <Link to={slide.secondary.to}>{slide.secondary.label}</Link>
                    </Button>
                  )}
                </div>
              </div>
              <div className="order-1 overflow-hidden rounded-xl bg-muted md:order-2">
                <img
                  src={slide.image}
                  alt=""
                  loading={i === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover md:aspect-[5/4]"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex items-center gap-2">
          <Button variant="outline" size="icon-sm" aria-label="Previous slide" onClick={() => go(index - 1)}>
            <ChevronLeft />
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="Next slide" onClick={() => go(index + 1)}>
            <ChevronRight />
          </Button>
          <div className="flex items-center gap-2 px-2" role="group" aria-label="Choose slide">
            {slides.map((slide, i) => (
              <button
                key={slide.title}
                type="button"
                aria-label={`Go to slide ${i + 1}: ${slide.label}`}
                aria-current={i === index}
                onClick={() => go(i)}
                className={cn(
                  'size-2 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
                  i === index ? 'bg-foreground' : 'bg-foreground/20 hover:bg-foreground/40',
                )}
              />
            ))}
          </div>
          <span className="text-sm text-muted-foreground tabular-nums">
            {index + 1} / {slides.length}
          </span>
        </div>
      </div>
    </section>
  )
}
