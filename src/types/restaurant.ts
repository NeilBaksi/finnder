export interface Restaurant {
  id: string
  name: string
  imageUrl: string
  cuisines: string[]
  rating: number
  reviewCount: number
  priceLevel: 1 | 2 | 3 | 4
  distanceMiles: number
  address: string
  neighborhood?: string
  isOpenNow: boolean
  website?: string
  menuUrl?: string
  phone?: string
  mapsUrl: string
  directionsUrl: string
  dietaryTags: string[]
  vibeTags: string[]
  matchReasons: string[]
  lat: number
  lng: number
}
