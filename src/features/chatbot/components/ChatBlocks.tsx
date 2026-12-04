import { ArrowRight, Headset, Package } from 'lucide-react'
import { Link } from 'react-router'
import { productIcons } from '@/features/catalog/components/product-icons'
import { ProductImage } from '@/features/catalog/components/ProductImage'
import { OrderStatus } from '@/features/orders/components/OrderStatus'
import { AppointmentStatusBadge } from '@/features/service-booking/components/AppointmentStatusBadge'
import { formatDayIST, formatTimeIST } from '@/shared/lib/datetime'
import { formatCurrency, formatDate } from '@/shared/lib/formatters'
import { isSafeInternalPath } from '../chat.utils'
import { useChatStore } from '../store/chat.store'
import type { ChatBlock } from '../types/chat.types'

const card = 'rounded-lg border bg-background p-2.5'

export function ChatBlocks({ blocks }: { blocks: ChatBlock[] }) {
  // Navigating from the chat closes the panel on small screens so the page is visible.
  const close = () => window.matchMedia('(max-width: 639px)').matches && useChatStore.getState().setOpen(false)

  return (
    <div className="mt-2 space-y-2">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'products':
            return (
              <ul key={i} className="space-y-2">
                {block.products.map((p) =>
                  isSafeInternalPath(`/products/${p.id}`) ? (
                    <li key={p.id}>
                      <Link to={`/products/${encodeURIComponent(p.id)}`} onClick={close} className={`${card} flex items-center gap-3 hover:bg-muted/50`}>
                        <ProductImage icon={productIcons[p.icon] ?? Package} tint={p.tint} src={p.imageUrl} title="" className="w-14 shrink-0" />
                        <span className="min-w-0 text-sm">
                          <span className="block truncate font-medium">{p.name}</span>
                          <span className="block text-xs text-muted-foreground">
                            {p.brand} · {formatCurrency(p.price, p.currency)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ) : null,
                )}
              </ul>
            )
          case 'orders':
            return (
              <ul key={i} className="space-y-2">
                {block.orders.map((o) => (
                  <li key={o.id}>
                    <Link to={`/account/orders/${encodeURIComponent(o.id)}`} onClick={close} className={`${card} block space-y-1.5 text-sm hover:bg-muted/50`}>
                      <span className="flex justify-between gap-2">
                        <span className="font-medium">{o.id}</span>
                        <span className="text-xs text-muted-foreground">{formatDate(o.createdAt)}</span>
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">{o.summary}</span>
                      <OrderStatus paymentStatus={o.paymentStatus} fulfillmentStatus={o.fulfillmentStatus} />
                    </Link>
                  </li>
                ))}
              </ul>
            )
          case 'appointments':
            return (
              <ul key={i} className="space-y-2">
                {block.appointments.map((a) => (
                  <li key={a.id} className={`${card} space-y-1 text-sm`}>
                    <span className="flex justify-between gap-2">
                      <span className="font-medium">{a.service}</span>
                      <AppointmentStatusBadge status={a.status} />
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {formatDayIST(a.start)}, {formatTimeIST(a.start)} IST · {a.center} · {a.reference}
                    </span>
                  </li>
                ))}
              </ul>
            )
          case 'links':
            return (
              <div key={i} className="flex flex-wrap gap-2">
                {block.links.filter((l) => isSafeInternalPath(l.to)).map((l) => (
                  <Link
                    key={l.to + l.label}
                    to={l.to}
                    onClick={close}
                    className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/85"
                  >
                    {l.label} <ArrowRight className="size-3" aria-hidden />
                  </Link>
                ))}
              </div>
            )
          case 'escalation':
            return (
              <p key={i} className={`${card} flex items-center gap-2 text-xs`}>
                <Headset className="size-4 text-primary" aria-hidden />
                <span>
                  Support request <strong>{block.ticketId}</strong> · {block.channel}
                </span>
              </p>
            )
          default:
            return null // Unknown block types from a newer backend are ignored, never rendered raw.
        }
      })}
    </div>
  )
}
