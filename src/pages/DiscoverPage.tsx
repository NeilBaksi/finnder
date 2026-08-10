import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Trophy } from 'lucide-react'
import { useApp } from '../App'
import { useRestaurantSearch } from '../hooks/useRestaurantSearch'
import { useSwipeDeck } from '../hooks/useSwipeDeck'
import SwipeDeck from '../components/cards/SwipeDeck'
import ActionBar from '../components/cards/ActionBar'
import ProgressBar from '../components/common/ProgressBar'

const LOADING_MESSAGES = [
  'Hunting for grub...',
  'Sniffing out spots...',
  'Consulting the food gods...',
  'Asking the locals...',
  'Reading the reviews...',
]

export default function DiscoverPage() {
  const { filters, goToSetup, goToWinner, setShowHistory, winners } = useApp()
  const { restaurants, isLoading, error, exhausted, search, loadMore } = useRestaurantSearch()

  const {
    currentIndex,
    totalCount,
    swipeLeft,
    swipeRight,
    undoLast,
    isDeckEmpty,
    canUndo,
  } = useSwipeDeck({ restaurants, onWinner: goToWinner })

  // Cycling loading message
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0)

  // Search on mount
  useEffect(() => {
    search(filters)
  }, [search, filters])

  // Load more once the user is halfway through the current batch, once per batch
  const loadMoreTriggeredForRef = useRef(0)
  useEffect(() => {
    if (isLoading || totalCount === 0 || exhausted) return
    if (loadMoreTriggeredForRef.current >= totalCount) return
    if (currentIndex >= totalCount / 2) {
      loadMoreTriggeredForRef.current = totalCount
      loadMore(filters)
    }
  }, [currentIndex, totalCount, isLoading, exhausted, filters, loadMore])

  // Cycle loading messages
  useEffect(() => {
    if (!isLoading) return
    const interval = setInterval(() => {
      setLoadingMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length)
    }, 2000)
    return () => clearInterval(interval)
  }, [isLoading])

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isLoading || !!error || isDeckEmpty) return
      switch (e.key) {
        case 'ArrowLeft':
        case 'n':
          swipeLeft()
          break
        case 'ArrowRight':
        case 'y':
          swipeRight()
          break
        case 'z':
          undoLast()
          break
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isLoading, error, isDeckEmpty, swipeLeft, swipeRight, undoLast])

  return (
    <div className="h-dvh flex flex-col overflow-hidden bg-background">
      {/* Header - 44px */}
      <header className="flex items-center px-4 py-2 h-11 shrink-0 relative">
        <button
          onClick={goToSetup}
          className="p-1 rounded-full hover:bg-muted transition-colors"
          aria-label="Back to setup"
        >
          <ArrowLeft className="w-5 h-5 text-text-main" />
        </button>
        <span className="absolute left-1/2 -translate-x-1/2 text-lg font-display text-primary">
          Finnder
        </span>
        <button
          onClick={() => setShowHistory(true)}
          className="ml-auto relative p-1 rounded-full hover:bg-muted transition-colors"
          aria-label="Previous winners"
        >
          <Trophy className="w-5 h-5 text-primary" />
          {winners.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[10px] font-body font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {winners.length > 9 ? '9+' : winners.length}
            </span>
          )}
        </button>
      </header>

      {/* Loading state */}
      {isLoading && (
        <div className="flex-1 flex flex-col items-center justify-center px-4 gap-6">
          <div className="w-full max-w-[340px] h-[70vh] max-h-[550px] bg-muted rounded-chunky border-2 border-text-main overflow-hidden animate-pulse">
            <div className="h-[55%] bg-muted-foreground/10" />
            <div className="p-4 space-y-3">
              <div className="h-6 bg-muted-foreground/10 rounded-full w-3/4" />
              <div className="h-4 bg-muted-foreground/10 rounded-full w-1/2" />
              <div className="h-4 bg-muted-foreground/10 rounded-full w-2/3" />
            </div>
          </div>
          <p className="text-lg font-body text-muted-foreground animate-pulse">
            {LOADING_MESSAGES[loadingMsgIndex]}
          </p>
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && (
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="bg-danger/10 border-2 border-danger rounded-chunky p-8 max-w-sm text-center">
            <p className="text-danger font-display text-xl mb-4">Oops!</p>
            <p className="text-text-main font-body mb-6">{error}</p>
            <button
              className="retro-btn bg-danger text-white"
              onClick={() => search(filters)}
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Empty deck state */}
      {!isLoading && !error && isDeckEmpty && totalCount > 0 && (
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center max-w-sm">
            <p className="text-5xl mb-4">🍽️</p>
            <h2 className="text-3xl font-display text-text-main mb-2">That's all, folks!</h2>
            <p className="font-body text-muted-foreground mb-8">
              {exhausted ? "You've seen every spot nearby" : 'No more spots nearby'}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button className="retro-btn bg-muted text-text-main" onClick={goToSetup}>
                Adjust Filters
              </button>
              <button className="retro-btn bg-primary text-white" onClick={() => search(filters)}>
                Shuffle Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* No results state */}
      {!isLoading && !error && totalCount === 0 && (
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center max-w-sm">
            <p className="text-5xl mb-4">🗺️</p>
            <h2 className="text-2xl font-display text-text-main mb-2">Nothing here...</h2>
            <p className="font-body text-muted-foreground mb-8">
              No restaurants matched your filters in this area. Try widening your radius or adjusting filters.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button className="retro-btn bg-muted text-text-main" onClick={goToSetup}>
                Start Over
              </button>
              <button className="retro-btn bg-primary text-white" onClick={() => search(filters)}>
                Search Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Normal swipe state */}
      {!isLoading && !error && !isDeckEmpty && totalCount > 0 && (
        <>
          {/* Progress bar ~32px */}
          <div className="shrink-0 py-1">
            <ProgressBar current={currentIndex + 1} total={totalCount} />
          </div>

          {/* Swipe deck - flex-1 centered */}
          <div className="flex-1 flex items-center justify-center px-4 min-h-0">
            <SwipeDeck
              restaurants={restaurants}
              currentIndex={currentIndex}
              onSwipeLeft={swipeLeft}
              onSwipeRight={swipeRight}
            />
          </div>

          {/* Action bar - 80px + safe area */}
          <div className="shrink-0 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <ActionBar
              onNope={swipeLeft}
              onPick={swipeRight}
              onUndo={undoLast}
              canUndo={canUndo}
            />
          </div>
        </>
      )}
    </div>
  )
}
