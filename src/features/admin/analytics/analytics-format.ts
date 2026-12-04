import { format, parseISO } from 'date-fns'
import type { AnalyticsInterval } from './types/analytics.types'

export const periodLabel = (period: string, interval: AnalyticsInterval, long = false) => {
  const d = parseISO(period)
  if (interval === 'month') return format(d, long ? 'MMMM yyyy' : 'MMM yy')
  if (interval === 'week') return `${long ? 'Week of ' : ''}${format(d, long ? 'd MMM yyyy' : 'd MMM')}`
  return format(d, long ? 'EEE d MMM yyyy' : 'd MMM')
}
