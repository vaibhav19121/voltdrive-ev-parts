import { BadgeCheck, Headset, ShieldCheck, Truck } from 'lucide-react'
import { SUPPORT } from '@/app/config/constants'

const items = [
  { icon: Truck, title: 'Free shipping over ₹5,000', body: 'Dispatched in 1–2 days' },
  { icon: BadgeCheck, title: 'Genuine, warrantied parts', body: 'Up to 5 years’ warranty, 7-day returns on unused items' },
  { icon: ShieldCheck, title: 'Cards, UPI and net banking', body: 'Paid through our payment partner' },
  { icon: Headset, title: 'Support by phone and email', body: SUPPORT.hours },
]

export function TrustStrip() {
  return (
    <section aria-label="Why buy from us" className="border-y bg-muted/50">
      <ul className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex items-start gap-3">
            <Icon className="mt-0.5 size-[18px] shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden />
            <span>
              <span className="block font-medium">{title}</span>
              <span className="block text-sm text-muted-foreground">{body}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
