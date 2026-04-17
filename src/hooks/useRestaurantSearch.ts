import { useState, useCallback } from 'react'
import type { Restaurant } from '../types/restaurant'
import type { FilterState } from '../types/filters'
import { searchRestaurants } from '../lib/placesAdapter'

export function useRestaurantSearch() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const search = useCallback(async (filters: FilterState) => {
    setIsLoading(true)
    setError(null)
    try {
      const results = await searchRestaurants(filters)
      setRestaurants(results)
    } catch {
      setError('Failed to find restaurants. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  return { restaurants, isLoading, error, search }
}
