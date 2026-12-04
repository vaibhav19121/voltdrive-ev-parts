import { addDays, addMonths, addWeeks, differenceInCalendarDays, format, parseISO, startOfMonth, startOfWeek, subDays } from 'date-fns'
import { http, HttpResponse } from 'msw'
import type { AnalyticsInterval } from '@/features/admin/analytics/types/analytics.types'
import { commerceDb } from '@/mocks/commerce-db'
import { db } from '@/mocks/db'
import { productsDb } from '@/mocks/products-db'
import { api, apiError, networkDelay, requireRole } from './utils'

/** Mirrors AnalyticsService on the backend (same definitions, same rules), using browser-local days. */
const DEFINITIONS = {
  revenue: 'Sum of paid order totals (after discount, including GST and shipping), by order date. With a category filter: sum of that category’s line totals (before discount, GST and shipping).',
  orders: 'Paid orders placed in the period (with a category filter: paid orders containing that category).',
  averageOrderValue: 'Revenue ÷ orders.',
  unitsSold: 'Units in paid orders.',
  newCustomers: 'Customer accounts created in the period.',
  repeatCustomerRate: 'Share of customers who paid in the period and have at least two paid orders to date.',
  excluded: 'Pending, failed and refunded orders are excluded. Conversion rate needs storefront visit tracking, which isn’t collected yet.',
}

const ymd = (d: Date) => format(d, 'yyyy-MM-dd')
const day = (iso: string) => ymd(new Date(iso))

interface Query {
  from: string
  to: string
  days: number
  interval: AnalyticsInterval
  category?: string
}

function parse(url: URL): Query | Response {
  const p = url.searchParams
  const to = p.get('to') ?? ymd(new Date())
  const from = p.get('from') ?? ymd(subDays(parseISO(to), 29))
  const days = differenceInCalendarDays(parseISO(to), parseISO(from)) + 1
  if (days < 1) return apiError(400, '‘from’ must be on or before ‘to’.')
  if (days > 366) return apiError(400, 'Choose a range of at most 366 days.')
  const interval = (p.get('interval') || 'day') as AnalyticsInterval
  if (!['day', 'week', 'month'].includes(interval)) return apiError(400, 'Interval must be day, week or month.')
  return { from, to, days, interval, category: p.get('category') || undefined }
}

function lines(from: string, to: string, category?: string) {
  const categoryOf = new Map(productsDb.all().map((p) => [p.id, p.category as string]))
  return commerceDb.orders
    .all()
    .filter((o) => o.paymentStatus === 'paid' && day(o.createdAt) >= from && day(o.createdAt) <= to)
    .flatMap((o) =>
      o.items.map((l) => ({ order: o, line: l, day: day(o.createdAt), category: categoryOf.get(l.productId) ?? 'accessories' })),
    )
    .filter((x) => !category || x.category === category)
}

function totals(rows: ReturnType<typeof lines>, category?: string) {
  const orders = new Map(rows.map((r) => [r.order.id, r.order.pricing.total]))
  const revenue = category ? rows.reduce((n, r) => n + r.line.lineTotal, 0) : [...orders.values()].reduce((n, v) => n + v, 0)
  return {
    revenue,
    orders: orders.size,
    units: rows.reduce((n, r) => n + r.line.quantity, 0),
    customers: new Set(rows.map((r) => r.order.userId)),
  }
}

const signups = (from: string, to: string) =>
  db.users.all().filter((u) => u.role === 'customer' && day(u.createdAt) >= from && day(u.createdAt) <= to).map((u) => day(u.createdAt))

function repeatRate(customers: Set<string>, to: string) {
  if (!customers.size) return 0
  const paid = commerceDb.orders.all().filter((o) => o.paymentStatus === 'paid' && day(o.createdAt) <= to)
  const repeat = [...customers].filter((c) => paid.filter((o) => o.userId === c).length >= 2).length
  return Math.round((repeat * 1000) / customers.size) / 10
}

const bucket = (d: string, unit: AnalyticsInterval) =>
  unit === 'week' ? ymd(startOfWeek(parseISO(d), { weekStartsOn: 1 })) : unit === 'month' ? ymd(startOfMonth(parseISO(d))) : d

function buckets(from: string, to: string, unit: AnalyticsInterval) {
  const out: string[] = []
  for (let d = parseISO(bucket(from, unit)); ymd(d) <= to; d = unit === 'week' ? addWeeks(d, 1) : unit === 'month' ? addMonths(d, 1) : addDays(d, 1)) {
    out.push(ymd(d))
  }
  return out
}

const guard = async (request: Request): Promise<Query | Response> => {
  await networkDelay()
  const auth = requireRole(request, ['admin', 'analyst'])
  if ('error' in auth) return auth.error as Response
  return parse(new URL(request.url))
}

export const adminAnalyticsHandlers = [
  http.get(api('/admin/analytics/overview'), async ({ request }) => {
    const q = await guard(request)
    if (q instanceof Response) return q
    const prevTo = ymd(subDays(parseISO(q.from), 1))
    const prevFrom = ymd(subDays(parseISO(q.from), q.days))
    const now = totals(lines(q.from, q.to, q.category), q.category)
    const prev = totals(lines(prevFrom, prevTo, q.category), q.category)
    const aov = (t: typeof now) => (t.orders ? Math.round(t.revenue / t.orders) : 0)
    return HttpResponse.json({
      currency: 'INR',
      from: q.from,
      to: q.to,
      category: q.category,
      revenue: { value: now.revenue, previous: prev.revenue },
      orders: { value: now.orders, previous: prev.orders },
      averageOrderValue: { value: aov(now), previous: prev.orders ? aov(prev) : null },
      unitsSold: { value: now.units, previous: prev.units },
      newCustomers: { value: signups(q.from, q.to).length, previous: signups(prevFrom, prevTo).length },
      repeatCustomerRate: { value: repeatRate(now.customers, q.to), previous: prev.customers.size ? repeatRate(prev.customers, prevTo) : null },
      definitions: DEFINITIONS,
    })
  }),

  http.get(api('/admin/analytics/revenue'), async ({ request }) => {
    const q = await guard(request)
    if (q instanceof Response) return q
    const rows = lines(q.from, q.to, q.category)
    const points = buckets(q.from, q.to, q.interval).map((b) => {
      const t = totals(rows.filter((r) => bucket(r.day, q.interval) === b), q.category)
      return { period: b, revenue: t.revenue, orders: t.orders }
    })
    return HttpResponse.json({ currency: 'INR', interval: q.interval, points })
  }),

  http.get(api('/admin/analytics/products'), async ({ request }) => {
    const q = await guard(request)
    if (q instanceof Response) return q
    const byProduct = new Map<string, { productId: string; name: string; category: string; units: number; revenue: number }>()
    for (const r of lines(q.from, q.to, q.category)) {
      const e = byProduct.get(r.line.productId) ?? { productId: r.line.productId, name: r.line.productName, category: r.category, units: 0, revenue: 0 }
      e.units += r.line.quantity
      e.revenue += r.line.lineTotal
      byProduct.set(r.line.productId, e)
    }
    const total = [...byProduct.values()].reduce((n, e) => n + e.revenue, 0)
    const rows = [...byProduct.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 20)
      .map((e) => ({ ...e, revenueShare: total ? Math.round((e.revenue * 1000) / total) / 10 : 0 }))
    return HttpResponse.json({ currency: 'INR', rows })
  }),

  http.get(api('/admin/analytics/customers'), async ({ request }) => {
    const q = await guard(request)
    if (q instanceof Response) return q
    const joined = signups(q.from, q.to)
    const rows = lines(q.from, q.to)
    const points = buckets(q.from, q.to, q.interval).map((b) => ({
      period: b,
      newCustomers: joined.filter((d) => bucket(d, q.interval) === b).length,
      payingCustomers: new Set(rows.filter((r) => bucket(r.day, q.interval) === b).map((r) => r.order.userId)).size,
    }))
    return HttpResponse.json({ interval: q.interval, points })
  }),
]
