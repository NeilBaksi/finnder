import { describe, it, expect } from 'vitest'
import { formatPrice, formatRating, formatDistance } from '../utils'

describe('formatPrice', () => {
  it('returns correct $ signs for each level', () => {
    expect(formatPrice(1)).toBe('$')
    expect(formatPrice(2)).toBe('$$')
    expect(formatPrice(3)).toBe('$$$')
    expect(formatPrice(4)).toBe('$$$$')
  })
})

describe('formatRating', () => {
  it('formats to one decimal place', () => {
    expect(formatRating(4.567)).toBe('4.6')
    expect(formatRating(3)).toBe('3.0')
    expect(formatRating(5)).toBe('5.0')
  })
})

describe('formatDistance', () => {
  it('returns "Nearby" for distances under 0.1 miles', () => {
    expect(formatDistance(0.05)).toBe('Nearby')
    expect(formatDistance(0)).toBe('Nearby')
  })

  it('returns feet for distances under 1 mile', () => {
    expect(formatDistance(0.5)).toBe('2640 ft')
    expect(formatDistance(0.1)).toBe('528 ft')
  })

  it('returns miles for distances 1 mile or over', () => {
    expect(formatDistance(1.0)).toBe('1.0 mi')
    expect(formatDistance(2.75)).toBe('2.8 mi')
  })
})
