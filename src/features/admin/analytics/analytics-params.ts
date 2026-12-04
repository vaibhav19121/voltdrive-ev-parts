import { format, isValid, parseISO, subDays } from 'date-fns'
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/features/catalog/types/catalog.types'
import type { AnalyticsFilters, AnalyticsInterval } from './types/analytics.types'

export const RANGE_PRESETS = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
  { value: '365', label: 'Last 12 months' },
] as const
export type RangePreset = (typeof RANGE_PRESETS)[number]['value']

const ymd = (d: Date) => format(d, 'yyyy-MM-dd')
const isDate = (v: string | null): v is string => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v) && isValid(parseISO(v))

/** Picks a sensible bucket so a chart never has hundreds of points. */
export const defaultInterval = (days: number): AnalyticsInterval => (days > 120 ? 'month' : days > 45 ? 'week' : 'day')

/** Reads filters from the URL (shareable links). Falls back to the last 30 days. */
export function readAnalyticsParams(params: URLSearchParams): AnalyticsFilters & { preset?: RangePreset } {
  const preset = RANGE_PRESETS.find((p) => p.value === params.get('range'))?.value
  const today = new Date()
  let from = ymd(subDays(today, Number(preset ?? 30) - 1))
  let to = ymd(today)
  const custom = !preset && isDate(params.get('from')) && isDate(params.get('to')) && params.get('from')! <= params.get('to')!
  if (custom) {
    from = params.get('from')!
    to = params.get('to')!
  }
  const days = Math.round((parseISO(to).getTime() - parseISO(from).getTime()) / 86_400_000) + 1
  const interval = params.get('interval')
  const category = params.get('category')
  return {
    preset: custom ? undefined : (preset ?? '30'),
    from,
    to,
    interval: interval === 'day' || interval === 'week' || interval === 'month' ? interval : defaultInterval(days),
    category: PRODUCT_CATEGORIES.includes(category as ProductCategory) ? (category as ProductCategory) : undefined,
  }
}
