export type CuisineType =
  | 'italian' | 'mexican' | 'japanese' | 'chinese' | 'indian'
  | 'thai' | 'korean' | 'american' | 'mediterranean' | 'french'
  | 'vietnamese' | 'middle-eastern' | 'ethiopian' | 'caribbean'

export type DietaryTag = 'vegan' | 'vegetarian' | 'halal' | 'gluten-free' | 'kosher'
export type PriceLevel = 1 | 2 | 3 | 4
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'dessert' | 'coffee'
export type DiningMode = 'dine-in' | 'takeout' | 'delivery'
export type VibeTag = 'casual' | 'date-night' | 'family' | 'quick-bite' | 'trendy' | 'cozy'

export interface FilterState {
  location: string
  lat?: number
  lng?: number
  radiusMiles: number
  distanceUnit: 'mi' | 'km'
  cuisines: CuisineType[]
  dietary: DietaryTag[]
  priceRange: PriceLevel[]
  minRating: number
  openNow: boolean
  mealTypes: MealType[]
  diningModes: DiningMode[]
  vibes: VibeTag[]
}

export const DEFAULT_FILTERS: FilterState = {
  location: '',
  radiusMiles: 3,
  distanceUnit: 'mi',
  cuisines: [],
  dietary: [],
  priceRange: [],
  minRating: 0,
  openNow: false,
  mealTypes: [],
  diningModes: [],
  vibes: [],
}
