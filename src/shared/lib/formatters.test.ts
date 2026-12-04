import { describe, expect, it } from 'vitest'
import { formatCurrency, formatNumber, getInitials } from './formatters'

describe('formatters', () => {
  it('uses Indian digit grouping and whole rupees', () => {
    expect(formatCurrency(1234567)).toBe('₹12,34,567')
    expect(formatCurrency(149.6)).toBe('₹150')
    expect(formatNumber(100000)).toBe('1,00,000')
  })

  it('builds initials from at most two words', () => {
    expect(getInitials('priya  sharma rao')).toBe('PS')
    expect(getInitials('Arjun')).toBe('A')
  })
})
