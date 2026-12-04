import { categoryLabels } from '@/features/catalog/catalog.constants'
import type { Product, ProductCategory } from '@/features/catalog/types/catalog.types'
import type { ChatBlock, ChatMessage } from '@/features/chatbot/types/chat.types'
import { fulfillmentStatusLabels, paymentStatusLabels } from '@/features/orders/orders.constants'
import { CHANGE_CUTOFF_HOURS } from '@/features/service-booking/service-booking.constants'
import { formatCurrency } from '@/shared/lib/formatters'
import { commerceDb } from '../commerce-db'
import { serviceTypes } from '../data/service'
import type { MockUserRecord } from '../db'
import { productsDb } from '../products-db'
import { serviceDb } from '../service-db'

/**
 * Rule-based stand-in for the backend assistant. A production backend would run
 * an LLM here with controlled tools (catalog search, the signed-in user's own
 * orders/appointments) — the frontend contract is the same either way.
 */

type Reply = Omit<ChatMessage, 'id' | 'createdAt' | 'role'>

export interface EngineContext {
  user: MockUserRecord | undefined
  /** Consecutive replies where the bot didn't understand. */
  misses: number
}

const DEFAULT_SUGGESTIONS = ['Chargers under ₹20,000', 'Where is my order?', 'Book a part fitting', 'What’s your return policy?']

const has = (text: string, ...patterns: RegExp[]) => patterns.some((p) => p.test(text))

const signInReply = (what: string): Reply => ({
  text: `Please sign in so I can look up ${what}. I only share account details with the account holder.`,
  blocks: [{ type: 'links', links: [{ label: 'Sign in', to: '/login' }] }],
})

/** "under 20 lakh", "below 1.5L", "within 90k", "max ₹2 crore" → rupees. */
export function parseBudget(text: string): number | undefined {
  const m = text.match(/(?:under|below|less than|upto|up to|within|max(?:imum)?|budget(?: of| is)?)\s*(?:rs\.?|inr|₹)?\s*([\d.,]+)\s*(lakhs?|lacs?|l|k|thousand|cr|crores?)?\b/i)
  if (!m) return undefined
  const value = Number(m[1]!.replace(/,/g, ''))
  if (!Number.isFinite(value)) return undefined
  const unit = (m[2] ?? '').toLowerCase()
  if (unit.startsWith('l')) return value * 100_000
  if (unit === 'k' || unit === 'thousand') return value * 1_000
  if (unit.startsWith('cr')) return value * 10_000_000
  return value
}

function parseCategory(text: string): ProductCategory | undefined {
  if (/charging stations?|\bstations?\b|dc fast/.test(text)) return 'charging-stations'
  if (/\bchargers?\b|wallbox|\bcables?\b|adapters?/.test(text)) return 'chargers'
  if (/\bbatter(y|ies)\b|battery packs?|\bcells?\b/.test(text)) return 'batteries'
  if (/spare|\bparts?\b|brake|tyres?|tires?|wipers?|controllers?|filters?/.test(text)) return 'spare-parts'
  if (/accessor|helmets?|covers?|mats?|mounts?|locks?/.test(text)) return 'accessories'
  return undefined
}

function findProduct(text: string, products: Product[]) {
  return products.find((p) => text.includes(p.name.toLowerCase()) || text.includes(p.sku.toLowerCase()))
}

const productBlock = (list: Product[]): ChatBlock => ({
  type: 'products',
  products: list.map((p) => ({ id: p.id, name: p.name, brand: p.brand, icon: p.icon, tint: p.tint, imageUrl: p.imageUrl ?? null, price: p.price, currency: p.currency })),
})

const FAQ: { match: RegExp[]; reply: Reply }[] = [
  {
    match: [/\b(fitting|fitted|install(ation|ed)?)\b/],
    reply: {
      text: 'Yes — we fit any part at our service centres, whether you bought it from us or not. Charger installation is available for cars. Book a slot online and bring the part with you.',
      blocks: [{ type: 'links', links: [{ label: 'Book a fitting', to: '/service/book' }] }],
    },
  },
  {
    match: [/compatib|will it fit|does it fit|\bfits?\b/],
    reply: {
      text: 'Each product page has a “Fits” line with compatibility notes. If you’re unsure, share your EV’s make, model and year with a person on our team and they’ll confirm before you order.',
      suggestions: ['Talk to a person'],
    },
  },
  {
    match: [/warranty|guarantee/],
    reply: { text: 'Warranty depends on the part — from 6 months on small accessories up to 5 years on battery packs. Each product page lists its warranty. Consumables like filters and cleaning kits aren’t covered.' },
  },
  {
    match: [/deliver(y|ed)?\s*(time|take|when|long)|how long.*deliver|when.*(arrive|deliver)|shipping/],
    reply: { text: 'In-stock parts ship within 1–2 working days and usually arrive in 3–5 days. Shipping is ₹149, and free on orders of ₹5,000 or more. Pre-order items show their expected dispatch date.' },
  },
  {
    match: [/\b(emi|loan|financ|instal?ments?)\b/],
    reply: { text: 'Online checkout currently accepts cards, UPI and net banking. EMI isn’t available online yet — a person on our team can help with larger orders like charging stations.', suggestions: ['Talk to a person'] },
  },
  {
    match: [/\bpay(ment)?s?\b|upi|credit card|net ?banking/],
    reply: { text: 'You can pay with credit or debit cards, UPI, or net banking. Your order is confirmed as soon as payment succeeds.' },
  },
  {
    match: [/cancel+(ation)?.*order|refund|return/],
    reply: {
      text: 'Unused parts in their original packaging can be returned within 7 days of delivery for a full refund. You can cancel an order before it ships. Please contact us to start a return — a person will process it.',
      suggestions: ['Talk to a person', 'Where is my order?'],
    },
  },
  {
    match: [/gst|tax|invoice/],
    reply: { text: 'Prices are shown before tax; 18% GST is added at checkout and shown on your GST invoice.' },
  },
]

export function respond(rawText: string, ctx: EngineContext): { reply: Reply; understood: boolean } {
  const text = rawText.toLowerCase().trim()
  const products = productsDb.published()

  // Greeting
  if (/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/.test(text) && text.length < 30) {
    return {
      understood: true,
      reply: { text: `Hi${ctx.user ? ` ${ctx.user.name.split(' ')[0]}` : ''}! I can help you find parts, check an order or book a fitting. What would you like to do?`, suggestions: DEFAULT_SUGGESTIONS },
    }
  }

  // Orders (personal — requires sign-in)
  const orderId = rawText.match(/\bORD-\d{4,6}\b/i)?.[0]?.toUpperCase()
  const isPolicyQuestion = has(text, /cancel|refund|return/)
  if (orderId || (!isPolicyQuestion && has(text, /\b(my )?orders?\b/, /where is my/, /track/))) {
    if (!ctx.user) return { understood: true, reply: signInReply('your orders') }
    const mine = commerceDb.orders.forUser(ctx.user.id)
    const picked = orderId ? mine.filter((o) => o.id === orderId) : mine.slice(0, 3)
    if (orderId && !picked.length) {
      return { understood: true, reply: { text: `I couldn’t find order ${orderId} on your account. Check the number, or see all your orders.`, blocks: [{ type: 'links', links: [{ label: 'My orders', to: '/account/orders' }] }] } }
    }
    if (!picked.length) return { understood: true, reply: { text: 'You don’t have any orders yet.', blocks: [{ type: 'links', links: [{ label: 'Browse products', to: '/products' }] }] } }
    const first = picked[0]!
    return {
      understood: true,
      reply: {
        text: orderId
          ? `Order ${first.id} is ${fulfillmentStatusLabels[first.fulfillmentStatus].toLowerCase()} (${paymentStatusLabels[first.paymentStatus].toLowerCase()}).`
          : `Here ${picked.length === 1 ? 'is your latest order' : `are your ${picked.length} most recent orders`}:`,
        blocks: [
          {
            type: 'orders',
            orders: picked.map((o) => ({
              id: o.id,
              createdAt: o.createdAt,
              summary: `${o.items[0]!.productName}${o.items.length > 1 ? ` + ${o.items.length - 1} more` : ''}`,
              paymentStatus: o.paymentStatus,
              fulfillmentStatus: o.fulfillmentStatus,
            })),
          },
        ],
      },
    }
  }

  // My appointments (personal)
  if (has(text, /my (appointment|booking|service)s?/, /\bappointments?\b/)) {
    if (!ctx.user) return { understood: true, reply: signInReply('your appointments') }
    const upcoming = serviceDb
      .all()
      .filter((a) => a.userId === ctx.user!.id && ['booked', 'confirmed'].includes(a.status) && Date.parse(a.start) > Date.now())
      .sort((a, b) => a.start.localeCompare(b.start))
    if (!upcoming.length) {
      return { understood: true, reply: { text: 'You have no upcoming service appointments.', suggestions: ['Book a service'], blocks: [{ type: 'links', links: [{ label: 'Book a service', to: '/service/book' }] }] } }
    }
    return {
      understood: true,
      reply: {
        text: `You have ${upcoming.length} upcoming appointment${upcoming.length > 1 ? 's' : ''}. You can reschedule or cancel up to ${CHANGE_CUTOFF_HOURS} hours before.`,
        blocks: [
          { type: 'appointments', appointments: upcoming.map((a) => ({ id: a.id, reference: a.reference, start: a.start, service: a.serviceType.name, center: a.center.city, status: a.status })) },
          { type: 'links', links: [{ label: 'Manage appointments', to: '/account/appointments' }] },
        ],
      },
    }
  }

  // Booking guidance
  if (has(text, /book.*(service|appointment|fitting)/, /\bservic(e|ing)\b/, /maintenance|repair/)) {
    const list = serviceTypes.map((t) => `• ${t.name} (about ${t.durationMinutes < 60 ? `${t.durationMinutes} min` : `${t.durationMinutes / 60} hr`}, ${t.priceFrom ? `from ${formatCurrency(t.priceFrom)}` : 'free'})`).join('\n')
    return {
      understood: true,
      reply: {
        text: `You can book online at any of our 4 service centres. We offer:\n${list}\nPick a centre, date and time — you’ll see live availability.`,
        blocks: [{ type: 'links', links: [{ label: 'Book a service', to: '/service/book' }] }],
        suggestions: ctx.user ? ['My appointments'] : undefined,
      },
    }
  }

  // Specific product by name or SKU
  const product = findProduct(text, products)
  if (product) {
    return {
      understood: true,
      reply: {
        text: `${product.name} (${product.brand}): ${product.shortDescription}\n• ${formatCurrency(product.price, product.currency)}\n• Fits: ${product.compatibility}\n• ${product.availability === 'in_stock' ? 'In stock' : product.availability === 'pre_order' ? 'Available to pre-order' : 'Out of stock'}`,
        blocks: [productBlock([product])],
        suggestions: ['Will it fit my EV?', 'Book a part fitting'],
      },
    }
  }

  // Product discovery
  const category = parseCategory(text)
  const budget = parseBudget(text)
  const wantsCheap = has(text, /cheapest|affordable|budget/)
  if (category || budget || has(text, /recommend|suggest|looking for|need an?|show me|offers?|deals?/)) {
    const onSale = has(text, /offers?|deals?|discount|sale/)
    let list = products.filter(
      (p) => (!category || p.category === category) && (!budget || p.price <= budget) && (!onSale || p.compareAtPrice !== null) && p.availability !== 'out_of_stock',
    )
    list = wantsCheap ? [...list].sort((a, b) => a.price - b.price) : [...list].sort((a, b) => b.unitsSold - a.unitsSold)

    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (onSale) params.set('onSale', 'true')
    if (wantsCheap) params.set('sort', 'price_asc')
    const link = `/products${params.size ? `?${params}` : ''}`
    const what = `${category ? categoryLabels[category].toLowerCase() : onSale ? 'offers' : 'products'}${budget ? ` under ${formatCurrency(budget)}` : ''}`

    if (!list.length) {
      return { understood: true, reply: { text: `I couldn’t find ${what} right now. Try a higher budget or another category.`, blocks: [{ type: 'links', links: [{ label: 'Browse all products', to: '/products' }] }] } }
    }
    return {
      understood: true,
      reply: {
        text: wantsCheap ? `The most affordable ${what}:` : `Popular ${what}:`,
        blocks: [productBlock(list.slice(0, 3)), { type: 'links', links: [{ label: `See all ${list.length} matches`, to: link }] }],
      },
    }
  }

  // FAQs
  const faq = FAQ.find((f) => has(text, ...f.match))
  if (faq) return { understood: true, reply: faq.reply }

  // Thanks
  if (/\b(thanks|thank you|thx|great|perfect)\b/.test(text)) {
    return { understood: true, reply: { text: 'You’re welcome! Anything else I can help with?', suggestions: DEFAULT_SUGGESTIONS } }
  }

  // Fallback — offer a person after repeated misses.
  return {
    understood: false,
    reply: {
      text:
        ctx.misses >= 1
          ? 'Sorry, I’m still not sure how to help with that. Would you like to talk to a person?'
          : 'Sorry, I didn’t quite get that. I can help with parts, orders, returns and fitting appointments.',
      suggestions: ctx.misses >= 1 ? ['Talk to a person', ...DEFAULT_SUGGESTIONS.slice(0, 2)] : DEFAULT_SUGGESTIONS,
    },
  }
}

export const isEscalationRequest = (text: string) => /\b(human|person|agent|someone|representative|support|complain(t)?|call me|speak to)\b/i.test(text)

export const greeting = (user: MockUserRecord | undefined): Reply => ({
  text: `Hi${user ? ` ${user.name.split(' ')[0]}` : ''}! I’m the VoltDrive assistant. I can help you find EV parts, answer fitting, warranty and return questions${user ? ', check your orders and appointments,' : ''} or book a fitting.`,
  suggestions: DEFAULT_SUGGESTIONS,
})
