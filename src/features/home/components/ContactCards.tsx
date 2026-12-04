import { Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router'
import { SUPPORT } from '@/app/config/constants'
import { paths } from '@/app/router/paths'
import { SectionHeading } from './SectionHeading'

export function ContactCards() {
  const cardClass = 'flex h-full items-start gap-3 rounded-xl border bg-card p-5 transition-colors hover:border-foreground/20 hover:bg-muted/60'
  const iconClass = 'mt-0.5 flex shrink-0 text-muted-foreground'
  return (
    <section aria-labelledby="contact-h" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionHeading id="contact-h" title="Contact us" description={`Phone and email support, ${SUPPORT.hours}`} />
      <ul className="grid gap-4 md:grid-cols-3">
        <li>
          <Link to={paths.serviceBook} className={cardClass}>
            <span className={iconClass}>
              <MapPin className="size-[18px]" strokeWidth={1.5} aria-hidden />
            </span>
            <span>
              <span className="block font-medium">Visit a centre</span>
              <span className="block text-sm text-muted-foreground">Part fitting and repairs in Bengaluru, Mumbai, Pune and Hyderabad</span>
            </span>
          </Link>
        </li>
        <li>
          <a href={SUPPORT.phoneHref} className={cardClass}>
            <span className={iconClass}>
              <Phone className="size-[18px]" strokeWidth={1.5} aria-hidden />
            </span>
            <span>
              <span className="block font-medium">Call us</span>
              <span className="block text-sm text-muted-foreground">{SUPPORT.phone}</span>
            </span>
          </a>
        </li>
        <li>
          <a href={`mailto:${SUPPORT.email}`} className={cardClass}>
            <span className={iconClass}>
              <Mail className="size-[18px]" strokeWidth={1.5} aria-hidden />
            </span>
            <span>
              <span className="block font-medium">Email us</span>
              <span className="block text-sm text-muted-foreground">{SUPPORT.email}</span>
            </span>
          </a>
        </li>
      </ul>
    </section>
  )
}
