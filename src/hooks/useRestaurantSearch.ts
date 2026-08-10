import { useState, useCallback, useRef } from 'react'
import type { Restaurant } from '../types/restaurant'
import type { FilterState } from '../types/filters'
import { searchRestaurants } from '../lib/placesAdapter'

export function useRestaurantSearch() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exhausted, setExhausted] = useState(false)
  const seenIdsRef = useRef<Set<string>>(new Set())
  const abortRef = useRef<AbortController | null>(null)

  const search = useCallback(async (filters: FilterState) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setIsLoading(true)
    setError(null)
    setExhausted(false)
    try {
      const results = await searchRestaurants(filters, { signal: controller.signal })
      if (controller.signal.aborted) return
      seenIdsRef.current = new Set(results.map((r) => r.id))
      setRestaurants(results)
    } catch (err) {
      if (controller.signal.aborted) return
      setError('Failed to find restaurants. Please try again.')
    } finally {
      if (!controller.signal.aborted) setIsLoading(false)
    }
  }, [])

  const loadMore = useCallback(async (filters: FilterState) => {
    if (isLoadingMore || exhausted) return
    setIsLoadingMore(true)
    try {
      let fresh = (await searchRestaurants(filters)).filter((r) => !seenIdsRef.current.has(r.id))

      if (fresh.length === 0) {
        fresh = (await searchRestaurants(filters, { radiusMultiplier: 1.5 })).filter(
          (r) => !seenIdsRef.current.has(r.id)
        )
      }

      if (fresh.length === 0) {
        setExhausted(true)
        return
      }

      for (const r of fresh) seenIdsRef.current.add(r.id)
      setRestaurants((prev) => [...prev, ...fresh])
    } catch {
      // silent: user still has their current deck, they can keep swiping
    } finally {
      setIsLoadingMore(false)
    }
  }, [isLoadingMore, exhausted])

  return { restaurants, isLoading, isLoadingMore, error, exhausted, search, loadMore }
}
