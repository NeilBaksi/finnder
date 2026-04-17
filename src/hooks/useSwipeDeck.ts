import { useState, useCallback, useMemo } from 'react'
import type { Restaurant } from '../types/restaurant'

interface UseSwipeDeckProps {
  restaurants: Restaurant[]
  onWinner: (restaurant: Restaurant) => void
}

interface UseSwipeDeckReturn {
  currentIndex: number
  currentCard: Restaurant | null
  nextCard: Restaurant | null
  remainingCount: number
  totalCount: number
  swipeLeft: () => void
  swipeRight: () => void
  undoLast: () => void
  isDeckEmpty: boolean
  canUndo: boolean
}

export function useSwipeDeck({ restaurants, onWinner }: UseSwipeDeckProps): UseSwipeDeckReturn {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [rejectedStack, setRejectedStack] = useState<number[]>([])

  const totalCount = restaurants.length
  const isDeckEmpty = currentIndex >= totalCount
  const canUndo = rejectedStack.length > 0

  const currentCard = useMemo(
    () => (currentIndex < totalCount ? restaurants[currentIndex] : null),
    [restaurants, currentIndex, totalCount]
  )

  const nextCard = useMemo(
    () => (currentIndex + 1 < totalCount ? restaurants[currentIndex + 1] : null),
    [restaurants, currentIndex, totalCount]
  )

  const remainingCount = totalCount - currentIndex

  const swipeLeft = useCallback(() => {
    if (isDeckEmpty) return
    setRejectedStack((prev) => [...prev, currentIndex])
    setCurrentIndex((prev) => prev + 1)
  }, [currentIndex, isDeckEmpty])

  const swipeRight = useCallback(() => {
    if (isDeckEmpty || !currentCard) return
    onWinner(currentCard)
  }, [isDeckEmpty, currentCard, onWinner])

  const undoLast = useCallback(() => {
    if (!canUndo) return
    setRejectedStack((prev) => {
      const next = [...prev]
      const lastIndex = next.pop()!
      setCurrentIndex(lastIndex)
      return next
    })
  }, [canUndo])

  return {
    currentIndex,
    currentCard,
    nextCard,
    remainingCount,
    totalCount,
    swipeLeft,
    swipeRight,
    undoLast,
    isDeckEmpty,
    canUndo,
  }
}
