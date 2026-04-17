import { useState } from 'react'
import { motion } from 'framer-motion'
import { Trophy } from 'lucide-react'
import { useApp } from '../App'
import {
  DEFAULT_FILTERS,
  type FilterState,
  type CuisineType,
  type DietaryTag,
  type MealType,
  type DiningMode,
  type VibeTag,
} from '../types/filters'
import RetroPatterns from '../components/decorations/RetroPatterns'
import LocationInput from '../components/filters/LocationInput'
import RadiusSlider from '../components/filters/RadiusSlider'
import PreferenceChips from '../components/filters/PreferenceChips'
import PriceSelector from '../components/filters/PriceSelector'
import RatingFilter from '../components/filters/RatingFilter'
import OpenNowToggle from '../components/filters/OpenNowToggle'

const CUISINE_OPTIONS: { value: CuisineType; label: string; emoji: string }[] = [
  { value: 'italian', label: 'Italian', emoji: '\u{1F35D}' },
  { value: 'mexican', label: 'Mexican', emoji: '\u{1F32E}' },
  { value: 'japanese', label: 'Japanese', emoji: '\u{1F363}' },
  { value: 'chinese', label: 'Chinese', emoji: '\u{1F961}' },
  { value: 'indian', label: 'Indian', emoji: '\u{1F35B}' },
  { value: 'thai', label: 'Thai', emoji: '\u{1F966}' },
  { value: 'korean', label: 'Korean', emoji: '\u{1F372}' },
  { value: 'american', label: 'American', emoji: '\u{1F354}' },
  { value: 'mediterranean', label: 'Mediterranean', emoji: '\u{1F957}' },
  { value: 'french', label: 'French', emoji: '\u{1F950}' },
  { value: 'vietnamese', label: 'Vietnamese', emoji: '\u{1F35C}' },
  { value: 'middle-eastern', label: 'Middle Eastern', emoji: '\u{1F9C6}' },
  { value: 'ethiopian', label: 'Ethiopian', emoji: '\u{1F372}' },
  { value: 'caribbean', label: 'Caribbean', emoji: '\u{1F34C}' },
]

const DIETARY_OPTIONS: { value: DietaryTag; label: string; emoji: string }[] = [
  { value: 'vegan', label: 'Vegan', emoji: '\u{1F331}' },
  { value: 'vegetarian', label: 'Vegetarian', emoji: '\u{1F966}' },
  { value: 'halal', label: 'Halal', emoji: '\u{2728}' },
  { value: 'gluten-free', label: 'Gluten-Free', emoji: '\u{1F33E}' },
  { value: 'kosher', label: 'Kosher', emoji: '\u{2721}\u{FE0F}' },
]

const MEAL_TYPE_OPTIONS: { value: MealType; label: string; emoji: string }[] = [
  { value: 'breakfast', label: 'Breakfast', emoji: '\u{1F95E}' },
  { value: 'lunch', label: 'Lunch', emoji: '\u{1F96A}' },
  { value: 'dinner', label: 'Dinner', emoji: '\u{1F37D}\u{FE0F}' },
  { value: 'dessert', label: 'Dessert', emoji: '\u{1F370}' },
  { value: 'coffee', label: 'Coffee', emoji: '\u{2615}' },
]

const DINING_MODE_OPTIONS: { value: DiningMode; label: string; emoji: string }[] = [
  { value: 'dine-in', label: 'Dine In', emoji: '\u{1F37D}\u{FE0F}' },
  { value: 'takeout', label: 'Takeout', emoji: '\u{1F961}' },
  { value: 'delivery', label: 'Delivery', emoji: '\u{1F6F5}' },
]

const VIBE_OPTIONS: { value: VibeTag; label: string; emoji: string }[] = [
  { value: 'casual', label: 'Casual', emoji: '\u{1F60E}' },
  { value: 'date-night', label: 'Date Night', emoji: '\u{1F495}' },
  { value: 'family', label: 'Family', emoji: '\u{1F46A}' },
  { value: 'quick-bite', label: 'Quick Bite', emoji: '\u{26A1}' },
  { value: 'trendy', label: 'Trendy', emoji: '\u{1F525}' },
  { value: 'cozy', label: 'Cozy', emoji: '\u{1F9E3}' },
]

export default function SetupPage() {
  const { goToDiscover, setShowHistory, winners } = useApp()
  const [filters, setFilters] = useState<FilterState>({ ...DEFAULT_FILTERS })
  const [locationError, setLocationError] = useState(false)

  const hasLocation = !!filters.location.trim() || (!!filters.lat && !!filters.lng)

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    if (key === 'location' || key === 'lat' || key === 'lng') setLocationError(false)
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const toggleInArray = <T,>(arr: T[], value: T): T[] =>
    arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value]

  return (
    <RetroPatterns>
    <div className="min-h-dvh relative">
      <div className="max-w-lg mx-auto px-4 py-8 pb-32">
        {/* Header */}
        <div className="relative text-center mb-8">
          <h1 className="text-5xl md:text-6xl font-display text-primary">Finnder</h1>
          <p className="text-muted-foreground font-body italic">swipe right on dinner</p>
          <button
            onClick={() => setShowHistory(true)}
            className="absolute right-0 top-1 p-2 rounded-full hover:bg-muted transition-colors"
            aria-label="Previous winners"
          >
            <Trophy className="w-5 h-5 text-primary" />
            {winners.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[10px] font-body font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {winners.length > 9 ? '9+' : winners.length}
              </span>
            )}
          </button>
        </div>

        {/* Location */}
        <div className="mb-6">
          <label className="text-lg font-display text-text-main mb-3 block">Where are you?</label>
          <LocationInput
            value={filters.location}
            onChange={(val) => updateFilter('location', val)}
            onLocationDetected={(lat, lng) => {
              setLocationError(false)
              setFilters((prev) => ({ ...prev, lat, lng }))
            }}
          />
        </div>

        {/* Radius */}
        <div className="mb-6">
          <RadiusSlider
            value={filters.radiusMiles}
            onChange={(val) => updateFilter('radiusMiles', val)}
            unit={filters.distanceUnit}
            onUnitChange={(val) => updateFilter('distanceUnit', val)}
          />
        </div>

        {/* Cuisine */}
        <div className="mb-6">
          <label className="text-lg font-display text-text-main mb-3 block">What are you craving?</label>
          <PreferenceChips
            options={CUISINE_OPTIONS}
            selected={filters.cuisines}
            onToggle={(val) => updateFilter('cuisines', toggleInArray(filters.cuisines, val))}
          />
        </div>

        {/* Dietary */}
        <div className="mb-6">
          <label className="text-lg font-display text-text-main mb-3 block">Dietary needs?</label>
          <PreferenceChips
            options={DIETARY_OPTIONS}
            selected={filters.dietary}
            onToggle={(val) => updateFilter('dietary', toggleInArray(filters.dietary, val))}
            selectedClass="bg-teal text-text-main shadow-retro-sm"
          />
        </div>

        {/* Price */}
        <div className="mb-6">
          <label className="text-lg font-display text-text-main mb-3 block">Budget?</label>
          <PriceSelector
            selected={filters.priceRange}
            onToggle={(val) => updateFilter('priceRange', toggleInArray(filters.priceRange, val))}
          />
        </div>

        {/* Rating */}
        <div className="mb-6">
          <label className="text-lg font-display text-text-main mb-3 block">Minimum rating?</label>
          <RatingFilter
            value={filters.minRating}
            onChange={(val) => updateFilter('minRating', val)}
          />
        </div>

        {/* Open Now */}
        <div className="mb-6">
          <OpenNowToggle
            value={filters.openNow}
            onChange={(val) => updateFilter('openNow', val)}
          />
        </div>

        {/* Meal Type */}
        <div className="mb-6">
          <label className="text-lg font-display text-text-main mb-3 block">Meal type?</label>
          <PreferenceChips
            options={MEAL_TYPE_OPTIONS}
            selected={filters.mealTypes}
            onToggle={(val) => updateFilter('mealTypes', toggleInArray(filters.mealTypes, val))}
            selectedClass="bg-secondary text-white shadow-retro-sm"
          />
        </div>

        {/* Dining Mode */}
        <div className="mb-6">
          <label className="text-lg font-display text-text-main mb-3 block">How are you dining?</label>
          <PreferenceChips
            options={DINING_MODE_OPTIONS}
            selected={filters.diningModes}
            onToggle={(val) => updateFilter('diningModes', toggleInArray(filters.diningModes, val))}
            selectedClass="bg-teal text-text-main shadow-retro-sm"
          />
        </div>

        {/* Vibe */}
        <div className="mb-6">
          <label className="text-lg font-display text-text-main mb-3 block">What's the vibe?</label>
          <PreferenceChips
            options={VIBE_OPTIONS}
            selected={filters.vibes}
            onToggle={(val) => updateFilter('vibes', toggleInArray(filters.vibes, val))}
          />
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm border-t-2 border-text-main p-4 z-50">
        <div className="max-w-lg mx-auto">
          <motion.button
            whileTap={{ scale: hasLocation ? 0.95 : 1 }}
            className="retro-btn bg-primary text-white w-full text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => {
              if (!hasLocation) {
                setLocationError(true)
                return
              }
              goToDiscover(filters)
            }}
          >
            Let's Eat!
          </motion.button>
          {locationError && (
            <p className="text-danger text-sm font-body text-center mt-2">
              Please enter or detect a location first
            </p>
          )}
        </div>
      </div>
    </div>
    </RetroPatterns>
  )
}
