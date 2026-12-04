import type { Order, OrderLine } from '@/features/orders/types/order.types'
import type { Product } from '@/features/catalog/types/catalog.types'
import { db } from './db'
import { priceLines, type StoredCart } from './pricing'
import { productsDb } from './products-db'
import { readStore, writeStore } from './storage'

const CARTS_KEY = 'ev-mock:carts:v3'
const ORDERS_KEY = 'ev-mock:orders:v4'
const IDEMPOTENCY_KEY = 'ev-mock:idempotency'

type StoredOrder = Order & { userId: string }

const emptyCart = (): StoredCart => ({ lines: [], promoCode: null })

function toLine(orderId: string, index: number, product: Product, quantity: number): OrderLine {
  return {
    id: `${orderId}-${index + 1}`,
    productId: product.id,
    sku: product.sku,
    productName: product.name,
    brand: product.brand,
    category: product.category,
    icon: product.icon,
    tint: product.tint,
    imageUrl: product.imageUrl ?? null,
    quantity,
    unitPrice: product.price,
    lineTotal: product.price * quantity,
  }
}

function seedOrder(
  id: string,
  createdAt: string,
  lines: [productId: string, quantity: number][],
  fulfillment: Order['fulfillmentStatus'],
  history: Order['history'],
): StoredOrder {
  const items = lines.map(([productId, quantity], i) => toLine(id, i, productsDb.findPublished(productId)!, quantity))
  return {
    id,
    userId: 'usr_customer',
    createdAt,
    items,
    pricing: priceLines(items, null),
    promoCode: null,
    shippingAddress: {
      fullName: 'Priya Sharma',
      phone: '+91 98200 11111',
      line1: '14, Lakeview Residency',
      line2: 'Hiranandani Gardens, Powai',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400076',
    },
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    fulfillmentStatus: fulfillment,
    history,
    paymentSessionId: null,
  }
}

/** Deterministic PRNG so generated demo data is stable between reloads. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const CITIES = [
  ['Bengaluru', 'Karnataka', '560034'],
  ['Pune', 'Maharashtra', '411014'],
  ['Hyderabad', 'Telangana', '500081'],
  ['Chennai', 'Tamil Nadu', '600040'],
  ['Delhi', 'Delhi', '110017'],
  ['Ahmedabad', 'Gujarat', '380015'],
] as const

/**
 * ~60 orders over the last 90 days across the seed customers, so the admin
 * dashboard and tables have realistic data. Status follows the order's age.
 */
function generateOrders(): StoredOrder[] {
  const rand = mulberry32(20261129)
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)]!
  const products = productsDb.published().filter((p) => p.availability !== 'out_of_stock')
  // Weighted by sales, so popular parts appear in more orders.
  const weighted = products.flatMap((p) => Array.from({ length: Math.max(1, Math.round(p.unitsSold / 150)) }, () => p))
  const customers = Array.from({ length: 14 }, (_, i) => `usr_c${String(i + 1).padStart(2, '0')}`)
  const DAY = 86_400_000
  const now = Date.now()
  const steps: Order['fulfillmentStatus'][] = ['placed', 'processing', 'ready_for_delivery', 'out_for_delivery', 'delivered']

  return Array.from({ length: 60 }, (_, i) => {
    const ageDays = Math.floor(rand() ** 1.3 * 90)
    const createdAt = new Date(now - ageDays * DAY - Math.floor(rand() * DAY)).toISOString()
    const id = `ORD-${10_100 + i * 7}`
    // 1–3 different parts per order.
    const picked = new Map<string, Product>()
    const lineCount = rand() < 0.55 ? 1 : rand() < 0.7 ? 2 : 3
    while (picked.size < lineCount) {
      const product = pick(weighted)
      picked.set(product.id, product)
    }
    const items = [...picked.values()].map((product, index) =>
      toLine(id, index, product, product.price < 3_000 && rand() < 0.25 ? 2 : 1),
    )
    const preOrder = [...picked.values()].some((p) => p.availability === 'pre_order')
    const roll = rand()
    const paymentStatus: Order['paymentStatus'] = roll < 0.05 ? 'failed' : ageDays < 2 && roll < 0.12 ? 'pending' : 'paid'
    const cancelled = paymentStatus === 'paid' && rand() < 0.05
    // Older orders have progressed further.
    const stepIndex = paymentStatus !== 'paid' ? 0 : Math.min(4, Math.floor(ageDays / 4) + (preOrder ? -3 : 1))
    const fulfillmentStatus = cancelled ? 'cancelled' : steps[Math.max(paymentStatus === 'paid' ? 1 : 0, stepIndex)]!
    const at = (offsetDays: number) => new Date(new Date(createdAt).getTime() + offsetDays * DAY).toISOString()
    const history: Order['history'] = [{ type: 'fulfillment', status: 'placed', at: createdAt }]
    if (paymentStatus === 'paid') history.push({ type: 'payment', status: 'paid', at: at(0.001) })
    else history.push({ type: 'payment', status: paymentStatus, at: at(0.001) })
    if (paymentStatus === 'paid') {
      const reached = cancelled ? 1 : steps.indexOf(fulfillmentStatus)
      for (let s = 1; s <= reached; s++) history.push({ type: 'fulfillment', status: steps[s]!, at: at(s * Math.max(0.5, ageDays / 6)) })
      if (cancelled) {
        history.push({ type: 'fulfillment', status: 'cancelled', at: at(1), note: 'Cancelled at customer’s request' })
        history.push({ type: 'payment', status: 'refunded', at: at(1.2) })
      }
    }
    const [city, state, pincode] = pick(CITIES)
    const userId = pick(customers)
    const customer = db.users.findById(userId)
    return {
      id,
      userId,
      createdAt,
      items,
      pricing: priceLines(items, null),
      promoCode: null,
      shippingAddress: {
        fullName: customer?.name ?? 'Customer',
        phone: customer?.phone ?? '+91 98000 00000',
        line1: `${10 + i}, MG Road`,
        city,
        state,
        pincode,
      },
      paymentMethod: pick(['card', 'upi', 'upi', 'netbanking'] as const),
      paymentStatus: cancelled ? 'refunded' : paymentStatus,
      fulfillmentStatus,
      history,
      paymentSessionId: paymentStatus === 'pending' ? `pay_seed_${i}` : null,
    }
  })
}

/** Built lazily: the product store must be readable first. */
const seedOrders = (): StoredOrder[] => [
  seedOrder('ORD-10412', '2026-11-18T09:24:00.000Z', [['chg-wallbox-7kw', 1], ['chg-type2-cable', 1]], 'out_for_delivery', [
    { type: 'fulfillment', status: 'placed', at: '2026-11-18T09:24:00.000Z' },
    { type: 'payment', status: 'paid', at: '2026-11-18T09:25:00.000Z' },
    { type: 'fulfillment', status: 'processing', at: '2026-11-19T11:00:00.000Z' },
    { type: 'fulfillment', status: 'ready_for_delivery', at: '2026-11-24T16:30:00.000Z' },
    { type: 'fulfillment', status: 'out_for_delivery', at: '2026-11-28T08:10:00.000Z', note: 'Arriving between 2 pm and 5 pm' },
  ]),
  seedOrder('ORD-10057', '2026-06-02T14:05:00.000Z', [['bat-swap-2kwh', 1], ['acc-aero-helmet', 2]], 'delivered', [
    { type: 'fulfillment', status: 'placed', at: '2026-06-02T14:05:00.000Z' },
    { type: 'payment', status: 'paid', at: '2026-06-02T14:06:00.000Z' },
    { type: 'fulfillment', status: 'processing', at: '2026-06-03T10:00:00.000Z' },
    { type: 'fulfillment', status: 'ready_for_delivery', at: '2026-06-07T12:00:00.000Z' },
    { type: 'fulfillment', status: 'out_for_delivery', at: '2026-06-09T09:00:00.000Z' },
    { type: 'fulfillment', status: 'delivered', at: '2026-06-09T15:40:00.000Z', note: 'Delivered to the security desk' },
  ]),
]


export const commerceDb = {
  carts: {
    get: (userId: string): StoredCart => readStore<Record<string, StoredCart>>(CARTS_KEY, {})[userId] ?? emptyCart(),
    save: (userId: string, cart: StoredCart) => {
      const all = readStore<Record<string, StoredCart>>(CARTS_KEY, {})
      writeStore(CARTS_KEY, { ...all, [userId]: cart })
    },
    clear: (userId: string) => commerceDb.carts.save(userId, emptyCart()),
  },
  orders: {
    all: (): StoredOrder[] => {
      const stored = readStore<StoredOrder[] | null>(ORDERS_KEY, null)
      if (stored) return stored
      // First run: generate once and persist so ids/dates stay stable.
      const generated = [...seedOrders(), ...generateOrders()]
      writeStore(ORDERS_KEY, generated)
      return generated
    },
    forUser: (userId: string) =>
      commerceDb.orders
        .all()
        .filter((o) => o.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    find: (id: string) => commerceDb.orders.all().find((o) => o.id === id),
    findBySession: (sessionId: string) => commerceDb.orders.all().find((o) => o.paymentSessionId === sessionId),
    save: (order: StoredOrder) => {
      const others = commerceDb.orders.all().filter((o) => o.id !== order.id)
      writeStore(ORDERS_KEY, [...others, order])
    },
    nextId: () => `ORD-${10_500 + commerceDb.orders.all().length + Math.floor(Math.random() * 90)}`,
  },
  /** Idempotency-Key → order id, so a double-submitted checkout creates one order. */
  idempotency: {
    get: (key: string) => readStore<Record<string, string>>(IDEMPOTENCY_KEY, {})[key],
    set: (key: string, orderId: string) =>
      writeStore(IDEMPOTENCY_KEY, { ...readStore<Record<string, string>>(IDEMPOTENCY_KEY, {}), [key]: orderId }),
  },
}

export type { StoredOrder }
