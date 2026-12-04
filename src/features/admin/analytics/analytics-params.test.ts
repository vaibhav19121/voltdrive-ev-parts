import { format, subDays } from 'date-fns'
import { describe, expect, it } from 'vitest'
import { defaultInterval, readAnalyticsParams } from './analytics-params'

const today = format(new Date(), 'yyyy-MM-dd')

describe('readAnalyticsParams', () => {
  it('defaults to the last 30 days, daily, all categories', () => {
    const f = readAnalyticsParams(new URLSearchParams())
    expect(f).toMatchObject({ preset: '30', to: today, from: format(subDays(new Date(), 29), 'yyyy-MM-dd'), interval: 'day' })
    expect(f.category).toBeUndefined()
  })

  it('picks a coarser interval for long presets unless one is given', () => {
    expect(readAnalyticsParams(new URLSearchParams('range=365')).interval).toBe('month')
    expect(readAnalyticsParams(new URLSearchParams('range=90')).interval).toBe('week')
    expect(readAnalyticsParams(new URLSearchParams('range=90&interval=day')).interval).toBe('day')
  })

  it('accepts a valid custom range and rejects a reversed one', () => {
    expect(readAnalyticsParams(new URLSearchParams('from=2026-01-01&to=2026-01-31'))).toMatchObject({
      preset: undefined,
      from: '2026-01-01',
      to: '2026-01-31',
    })
    expect(readAnalyticsParams(new URLSearchParams('from=2026-02-01&to=2026-01-01'))).toMatchObject({ preset: '30', to: today })
  })

  it('ignores unknown categories and intervals', () => {
    const f = readAnalyticsParams(new URLSearchParams('category=vehicles&interval=hour'))
    expect(f.category).toBeUndefined()
    expect(f.interval).toBe('day')
  })
})

describe('defaultInterval', () => {
  it('keeps charts to a readable number of points', () => {
    expect(defaultInterval(30)).toBe('day')
    expect(defaultInterval(60)).toBe('week')
    expect(defaultInterval(366)).toBe('month')
  })
})
