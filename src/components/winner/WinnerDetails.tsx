import { Star, MapPin, Phone, Globe } from 'lucide-react'
import { type Restaurant } from '../../types/restaurant'
import { formatPrice, formatRating, formatDistance } from '../../lib/utils'

const BADGE_COLORS = ['bg-accent', 'bg-secondary', 'bg-teal']

interface WinnerDetailsProps {
  restaurant: Restaurant
}

export default function WinnerDetails({ restaurant }: WinnerDetailsProps) {
  return (
    <div className="retro-card p-5 mx-4 -mt-8 relative z-10">
      {/* Name */}
      <h2 className="text-2xl font-display text-text-main mb-2">{restaurant.name}</h2>

      {/* Rating + Price row */}
      <div className="flex items-center gap-2 text-sm font-body mb-2">
        <Star className="w-4 h-4 text-accent fill-accent" />
        <span className="font-semibold">{formatRating(restaurant.rating)}</span>
        <span className="text-muted-foreground">({restaurant.reviewCount} reviews)</span>
        <span className="text-muted-foreground">&bull;</span>
        <span className="font-semibold">{formatPrice(restaurant.priceLevel)}</span>
      </div>

      {/* Distance + Neighborhood */}
      <div className="flex items-center gap-2 text-sm font-body text-muted-foreground mb-3">
        <MapPin className="w-4 h-4" />
        <span>{formatDistance(restaurant.distanceMiles)}</span>
        {restaurant.neighborhood && (
          <>
            <span>&bull;</span>
            <span>{restaurant.neighborhood}</span>
          </>
        )}
      </div>

      {/* Cuisine tags */}
      <div className="flex flex-wrap gap-2 mb-3">
        {restaurant.cuisines.map((cuisine) => (
          <span
            key={cuisine}
            className="bg-muted text-text-main text-xs rounded-full px-3 py-1 font-body"
          >
            {cuisine}
          </span>
        ))}
      </div>

      {/* Match reasons */}
      {restaurant.matchReasons.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-display text-muted-foreground uppercase tracking-wide mb-2">
            Why we picked this
          </p>
          <div className="flex flex-wrap gap-2">
            {restaurant.matchReasons.map((reason, i) => (
              <span
                key={reason}
                className={`${BADGE_COLORS[i % BADGE_COLORS.length]} text-text-main text-xs rounded-full px-3 py-1 font-body font-medium border-2 border-text-main`}
              >
                {reason}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Divider */}
      <div className="border-t-2 border-muted my-4" />

      {/* Contact details */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
          <span className="font-body text-sm">{restaurant.address}</span>
        </div>

        {restaurant.phone && (
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
            <a
              href={`tel:${restaurant.phone}`}
              className="font-body text-sm text-primary underline"
            >
              {restaurant.phone}
            </a>
          </div>
        )}

        {restaurant.website && (
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-muted-foreground shrink-0" />
            <a
              href={restaurant.website}
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-sm text-primary underline truncate"
            >
              {restaurant.website.replace(/^https?:\/\//, '')}
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
