import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useSwipeDeck } from '../useSwipeDeck'
import type { Restaurant } from '../../types/restaurant'

const makeRestaurant = (id: string): Restaurant => ({
  id,
  name: `Restaurant ${id}`,
  imageUrl: 'https://example.com/img.jpg',
  cuisines: ['american'],
  rating: 4.0,
  reviewCount: 100,
  priceLevel: 2,
  distanceMiles: 0.5,
  address: '1 Example St',
  isOpenNow: true,
  mapsUrl: 'https://maps.google.com',
  directionsUrl: 'https://maps.google.com/dir',
  dietaryTags: [],
  vibeTags: [],
  matchReasons: [],
  lat: 51.5,
  lng: -0.1,
})

const RESTAURANTS = [makeRestaurant('a'), makeRestaurant('b'), makeRestaurant('c')]

describe('useSwipeDeck', () => {
  it('starts at index 0 with full deck', () => {
    const { result } = renderHook(() =>
      useSwipeDeck({ restaurants: RESTAURANTS, onWinner: vi.fn() })
    )
    expect(result.current.currentIndex).toBe(0)
    expect(result.current.totalCount).toBe(3)
    expect(result.current.isDeckEmpty).toBe(false)
    expect(result.current.canUndo).toBe(false)
  })

  it('swipeLeft advances to the next card', () => {
    const { result } = renderHook(() =>
      useSwipeDeck({ restaurants: RESTAURANTS, onWinner: vi.fn() })
    )
    act(() => result.current.swipeLeft())
    expect(result.current.currentIndex).toBe(1)
  })

  it('swipeRight calls onWinner with the current card', () => {
    const onWinner = vi.fn()
    const { result } = renderHook(() =>
      useSwipeDeck({ restaurants: RESTAURANTS, onWinner })
    )
    act(() => result.current.swipeRight())
    expect(onWinner).toHaveBeenCalledOnce()
    expect(onWinner).toHaveBeenCalledWith(RESTAURANTS[0])
  })

  it('canUndo becomes true after a swipeLeft', () => {
    const { result } = renderHook(() =>
      useSwipeDeck({ restaurants: RESTAURANTS, onWinner: vi.fn() })
    )
    act(() => result.current.swipeLeft())
    expect(result.current.canUndo).toBe(true)
  })

  it('undoLast restores the previous card', () => {
    const { result } = renderHook(() =>
      useSwipeDeck({ restaurants: RESTAURANTS, onWinner: vi.fn() })
    )
    act(() => result.current.swipeLeft())
    expect(result.current.currentIndex).toBe(1)
    act(() => result.current.undoLast())
    expect(result.current.currentIndex).toBe(0)
    expect(result.current.canUndo).toBe(false)
  })

  it('isDeckEmpty when all cards are swiped left', () => {
    const { result } = renderHook(() =>
      useSwipeDeck({ restaurants: RESTAURANTS, onWinner: vi.fn() })
    )
    act(() => result.current.swipeLeft())
    act(() => result.current.swipeLeft())
    act(() => result.current.swipeLeft())
    expect(result.current.isDeckEmpty).toBe(true)
  })

  it('swipeLeft does nothing when deck is empty', () => {
    const { result } = renderHook(() =>
      useSwipeDeck({ restaurants: [], onWinner: vi.fn() })
    )
    act(() => result.current.swipeLeft())
    expect(result.current.currentIndex).toBe(0)
  })

  it('undoLast does nothing when there is nothing to undo', () => {
    const { result } = renderHook(() =>
      useSwipeDeck({ restaurants: RESTAURANTS, onWinner: vi.fn() })
    )
    act(() => result.current.undoLast())
    expect(result.current.currentIndex).toBe(0)
  })
})
