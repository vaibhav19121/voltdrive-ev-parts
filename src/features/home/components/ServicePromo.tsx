import { CalendarCheck2, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Button } from '@/shared/components/ui/button'
import { LiveDot } from './LiveDot'

export function ServicePromo() {
  return (
    <section aria-labelledby="service-promo-h" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="grid items-center gap-8 rounded-xl bg-neutral-900 p-8 text-neutral-50 sm:p-10 dark:border dark:bg-card lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4">
          <h2 id="service-promo-h" className="font-heading text-2xl font-medium tracking-tight sm:text-3xl">
            Book a fitting at a VoltDrive centre
          </h2>
          <p className="max-w-xl text-neutral-50/70">
            Part fitting, battery checks, charger installation and repairs at four centres, for parts bought here or elsewhere.
          </p>
          <Button asChild size="lg" className="h-11 px-5">
            <Link to={paths.serviceBook}>Book a fitting</Link>
          </Button>
        </div>
        <ul className="divide-y divide-neutral-50/10 border-y border-neutral-50/10 text-sm">
          <li className="flex items-center gap-3 py-3">
            <MapPin className="size-[18px] shrink-0 text-neutral-50/60" strokeWidth={1.5} aria-hidden />
            Bengaluru · Mumbai · Pune · Hyderabad
          </li>
          <li className="flex items-center gap-3 py-3">
            <span className="flex size-[18px] shrink-0 items-center justify-center" aria-hidden>
              <LiveDot />
            </span>
            Live slot availability, same day where possible
          </li>
          <li className="flex items-center gap-3 py-3">
            <CalendarCheck2 className="size-[18px] shrink-0 text-neutral-50/60" strokeWidth={1.5} aria-hidden />
            Free cancellation up to 24 hours before
          </li>
        </ul>
      </div>
    </section>
  )
}
