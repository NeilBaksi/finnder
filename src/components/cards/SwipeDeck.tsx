import { useEffect } from 'react'
import { AnimatePresence, motion, useMotionValue, useTransform, useAnimation } from 'framer-motion'
import type { Restaurant } from '../../types/restaurant'
import RestaurantCard from './RestaurantCard'

interface SwipeDeckProps {
  restaurants: Restaurant[]
  currentIndex: number
  onSwipeLeft: () => void
  onSwipeRight: () => void
}

// Extracted so each card instance owns its own motion values and animation controls.
// This ensures the exit animation plays fully before the parent increments currentIndex.
function DraggableCard({
  restaurant,
  onSwipeLeft,
  onSwipeRight,
}: {
  restaurant: Restaurant
  onSwipeLeft: () => void
  onSwipeRight: () => void
}) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-12, 12])
  const leftOpacity = useTransform(x, [-150, -50], [1, 0])
  const rightOpacity = useTransform(x, [50, 150], [0, 1])
  const controls = useAnimation()

  // Entrance animation — driven through controls so it can't be
  // overridden by whileInView (which conflicts with animate={controls})
  useEffect(() => {
    controls.start({ scale: 1, opacity: 1, transition: { duration: 0.2 } })
  }, [controls])

  const handleDragEnd = async (_: unknown, info: { offset: { x: number } }) => {
    if (info.offset.x > 100) {
      await controls.start({
        x: 600,
        opacity: 0,
        rotate: 20,
        transition: { duration: 0.3, ease: 'easeOut' },
      })
      onSwipeRight()
    } else if (info.offset.x < -100) {
      await controls.start({
        x: -600,
        opacity: 0,
        rotate: -20,
        transition: { duration: 0.3, ease: 'easeOut' },
      })
      onSwipeLeft()
    } else {
      // Snap back to center
      controls.start({ x: 0, rotate: 0, transition: { type: 'spring', stiffness: 300, damping: 20 } })
    }
  }

  return (
    <motion.div
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      animate={controls}
      style={{ x, rotate, touchAction: 'none' }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      onDragEnd={handleDragEnd}
      initial={{ scale: 0.95, opacity: 0 }}
    >
      <RestaurantCard restaurant={restaurant} isTop />

      {/* NOPE stamp */}
      <motion.div
        className="absolute top-16 right-4 z-10 pointer-events-none"
        style={{ opacity: leftOpacity }}
      >
        <div className="border-4 border-danger rounded-chunky px-4 py-2 -rotate-12">
          <span className="text-danger font-display text-4xl tracking-wider">NOPE</span>
        </div>
      </motion.div>

      {/* PICK stamp */}
      <motion.div
        className="absolute top-16 left-4 z-10 pointer-events-none"
        style={{ opacity: rightOpacity }}
      >
        <div className="border-4 border-success rounded-chunky px-4 py-2 rotate-12">
          <span className="text-success font-display text-4xl tracking-wider">PICK!</span>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function SwipeDeck({
  restaurants,
  currentIndex,
  onSwipeLeft,
  onSwipeRight,
}: SwipeDeckProps) {
  const currentCard = currentIndex < restaurants.length ? restaurants[currentIndex] : null
  const nextCard = currentIndex + 1 < restaurants.length ? restaurants[currentIndex + 1] : null

  return (
    <div className="relative w-full max-w-[340px] mx-auto h-[70vh] max-h-[550px]">
      {/* Behind card (next) */}
      {nextCard && (
        <div className="absolute inset-0 scale-[0.95] translate-y-2 opacity-70 pointer-events-none">
          <RestaurantCard restaurant={nextCard} />
        </div>
      )}

      {/* Top card — keyed per index so DraggableCard fully remounts each swipe */}
      <AnimatePresence>
        {currentCard && (
          <DraggableCard
            key={currentIndex}
            restaurant={currentCard}
            onSwipeLeft={onSwipeLeft}
            onSwipeRight={onSwipeRight}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
