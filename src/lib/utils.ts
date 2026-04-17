import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatPrice(level: 1 | 2 | 3 | 4): string {
  return '$'.repeat(level)
}

export function formatRating(rating: number): string {
  return rating.toFixed(1)
}

export function formatDistance(miles: number): string {
  if (miles < 0.1) return 'Nearby'
  if (miles < 1) return `${(miles * 5280).toFixed(0)} ft`
  return `${miles.toFixed(1)} mi`
}
