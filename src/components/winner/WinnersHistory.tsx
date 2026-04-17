import { motion } from 'framer-motion'
import { X, Star, MapPin, Trophy } from 'lucide-react'
import { useApp } from '../../App'
import { formatPrice, formatRating, formatDistance } from '../../lib/utils'

export default function WinnersHistory() {
  const { winners, setShowHistory, goToWinner } = useApp()

  // Most recent first
  const sorted = [...winners].reverse()

  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 bg-dark-surface/60 z-40 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setShowHistory(false)}
      />

      {/* Drawer sliding up from bottom */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-[24px] border-t-2 border-text-main shadow-retro-lg max-h-[85dvh] flex flex-col"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b-2 border-muted shrink-0">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-accent" />
            <h2 className="text-xl font-display text-text-main">Previous Winners</h2>
            {winners.length > 0 && (
              <span className="bg-primary text-white text-xs font-body font-semibold px-2 py-0.5 rounded-full">
                {winners.length}
              </span>
            )}
          </div>
          <button
            onClick={() => setShowHistory(false)}
            className="p-1.5 rounded-full hover:bg-muted transition-colors"
            aria-label="Close history"
          >
            <X className="w-5 h-5 text-text-main" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 px-4 py-4">
          {sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <span className="text-5xl mb-4">🏆</span>
              <p className="font-display text-xl text-text-main mb-2">No winners yet!</p>
              <p className="font-body text-muted-foreground text-sm">
                Swipe right on a restaurant to see it here
              </p>
            </div>
          ) : (
            <div className="space-y-3 pb-4">
              {sorted.map((restaurant, i) => (
                <motion.button
                  key={`${restaurant.id}-${i}`}
                  className="w-full text-left retro-card p-3 flex gap-3 items-center active:shadow-none active:translate-x-1 active:translate-y-1 transition-all duration-150"
                  onClick={() => {
                    goToWinner(restaurant)
                    setShowHistory(false)
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Thumbnail */}
                  <img
                    src={restaurant.imageUrl}
                    alt={restaurant.name}
                    className="w-16 h-16 rounded-chunky object-cover border-2 border-text-main shrink-0"
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-display text-text-main text-base truncate">{restaurant.name}</p>
                    <div className="flex items-center gap-2 text-xs font-body text-muted-foreground mt-0.5">
                      <Star className="w-3 h-3 text-accent fill-accent shrink-0" />
                      <span>{formatRating(restaurant.rating)}</span>
                      <span>·</span>
                      <span>{formatPrice(restaurant.priceLevel)}</span>
                      <span>·</span>
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span>{formatDistance(restaurant.distanceMiles)}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {restaurant.cuisines.slice(0, 2).map((c) => (
                        <span key={c} className="bg-muted text-text-main text-xs px-2 py-0.5 rounded-full font-body">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Arrow */}
                  <span className="text-muted-foreground text-lg shrink-0">›</span>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </>
  )
}
