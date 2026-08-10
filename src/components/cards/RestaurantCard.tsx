import { memo } from 'react'
import { Star } from 'lucide-react'
import type { Restaurant } from '../../types/restaurant'
import { formatPrice, formatRating, formatDistance } from '../../lib/utils'

const BADGE_COLORS = ['bg-accent', 'bg-secondary', 'bg-teal']

interface RestaurantCardProps {
  restaurant: Restaurant
  isTop?: boolean
}

function RestaurantCard({ restaurant, isTop = false }: RestaurantCardProps) {
  const {
    imageUrl,
    name,
    cuisines,
    rating,
    reviewCount,
    priceLevel,
    distanceMiles,
    isOpenNow,
    matchReasons,
  } = restaurant

  return (
    <div
      className={`bg-card rounded-chunky border-2 border-text-main overflow-hidden h-[70vh] max-h-[550px] w-full flex flex-col select-none ${
        isTop ? '' : 'pointer-events-none'
      }`}
    >
      {/* Image area ~55% */}
      <div className="relative flex-[55] min-h-0 overflow-hidden">
        <img
          src={imageUrl}
          alt={name}
          className="rounded-t-chunky object-cover w-full h-full"
          draggable={false}
          loading={isTop ? 'eager' : 'lazy'}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/50 to-transparent" />

        {/* Distance badge top-left */}
        <span className="absolute top-3 left-3 bg-dark-surface/80 text-white text-xs px-2 py-0.5 rounded-full font-body">
          {formatDistance(distanceMiles)}
        </span>

        {/* Open/Closed badge top-right */}
        {isOpenNow ? (
          <span className="absolute top-3 right-3 bg-success text-white text-xs px-2 py-0.5 rounded-full font-body font-semibold">
            Open
          </span>
        ) : (
          <span className="absolute top-3 right-3 bg-danger text-white text-xs px-2 py-0.5 rounded-full font-body font-semibold">
            Closed
          </span>
        )}
      </div>

      {/* Info area ~45% */}
      <div className="flex-[45] p-4 flex flex-col gap-2 min-h-0 overflow-hidden">
        {/* Name */}
        <h3 className="text-xl font-display text-text-main line-clamp-1">{name}</h3>

        {/* Cuisine tags */}
        <div className="flex flex-wrap gap-1.5">
          {cuisines.slice(0, 3).map((cuisine) => (
            <span
              key={cuisine}
              className="bg-muted text-text-main text-xs px-2 py-0.5 rounded-full font-body"
            >
              {cuisine}
            </span>
          ))}
        </div>

        {/* Rating + price row */}
        <div className="flex items-center gap-2 text-sm font-body">
          <Star className="w-4 h-4 fill-accent text-accent" />
          <span className="font-semibold text-text-main">{formatRating(rating)}</span>
          <span className="text-muted-foreground">({reviewCount})</span>
          <span className="text-muted-foreground ml-auto">{formatPrice(priceLevel)}</span>
        </div>

        {/* Match reason badges */}
        {matchReasons.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-auto">
            {matchReasons.slice(0, 4).map((reason, i) => (
              <span
                key={reason}
                className={`${BADGE_COLORS[i % BADGE_COLORS.length]} text-text-main text-xs px-2 py-0.5 rounded-full font-body font-medium`}
              >
                {reason}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default memo(RestaurantCard)
