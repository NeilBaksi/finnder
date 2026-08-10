import type { Restaurant } from '../types/restaurant'
import type { FilterState, CuisineType } from '../types/filters'

const API_KEY = import.meta.env.VITE_GOOGLE_PLACES_API_KEY as string

const NEARBY_SEARCH_URL = 'https://places.googleapis.com/v1/places:searchNearby'
const AUTOCOMPLETE_URL = 'https://places.googleapis.com/v1/places:autocomplete'
const GEOCODE_URL = 'https://maps.googleapis.com/maps/api/geocode/json'

const FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.location',
  'places.rating',
  'places.userRatingCount',
  'places.priceLevel',
  'places.regularOpeningHours',
  'places.currentOpeningHours',
  'places.photos',
  'places.websiteUri',
  'places.nationalPhoneNumber',
  'places.types',
  'places.primaryType',
  'places.editorialSummary',
  'places.googleMapsUri',
].join(',')

// Maps Google place types -> our CuisineType
const GOOGLE_TYPE_TO_CUISINE: Record<string, CuisineType> = {
  italian_restaurant: 'italian',
  mexican_restaurant: 'mexican',
  japanese_restaurant: 'japanese',
  sushi_restaurant: 'japanese',
  ramen_restaurant: 'japanese',
  chinese_restaurant: 'chinese',
  dim_sum_restaurant: 'chinese',
  indian_restaurant: 'indian',
  thai_restaurant: 'thai',
  korean_restaurant: 'korean',
  american_restaurant: 'american',
  hamburger_restaurant: 'american',
  barbecue_restaurant: 'american',
  mediterranean_restaurant: 'mediterranean',
  greek_restaurant: 'mediterranean',
  french_restaurant: 'french',
  vietnamese_restaurant: 'vietnamese',
  middle_eastern_restaurant: 'middle-eastern',
  lebanese_restaurant: 'middle-eastern',
  ethiopian_restaurant: 'ethiopian',
  caribbean_restaurant: 'caribbean',
}

// Maps Google price levels (string enum) -> our 1-4 scale
const PRICE_LEVEL_MAP: Record<string, 1 | 2 | 3 | 4> = {
  PRICE_LEVEL_INEXPENSIVE: 1,
  PRICE_LEVEL_MODERATE: 2,
  PRICE_LEVEL_EXPENSIVE: 3,
  PRICE_LEVEL_VERY_EXPENSIVE: 4,
}

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3958.8 // Earth radius in miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function photoUrl(photoName: string): string {
  return `https://places.googleapis.com/v1/${photoName}/media?maxHeightPx=800&maxWidthPx=600&key=${API_KEY}`
}

const geocodeCache = new Map<string, { lat: number; lng: number } | null>()
const autocompleteCache = new Map<string, AutocompleteSuggestion[]>()

export function clearPlacesCaches(): void {
  geocodeCache.clear()
  autocompleteCache.clear()
}

export async function geocode(address: string): Promise<{ lat: number; lng: number } | null> {
  const key = address.trim().toLowerCase()
  if (geocodeCache.has(key)) return geocodeCache.get(key)!

  const url = `${GEOCODE_URL}?address=${encodeURIComponent(address)}&key=${API_KEY}`
  const res = await fetch(url)
  if (!res.ok) return null
  const data = await res.json()
  if (data.status !== 'OK' || !data.results[0]) return null
  const loc = data.results[0].geometry.location
  const coords = { lat: loc.lat, lng: loc.lng }
  geocodeCache.set(key, coords)
  return coords
}

// Build search types based on filters
function buildIncludedTypes(filters: FilterState): string[] {
  if (filters.cuisines.length === 0) return ['restaurant']

  const reverseMap: Record<CuisineType, string[]> = {
    italian: ['italian_restaurant'],
    mexican: ['mexican_restaurant'],
    japanese: ['japanese_restaurant', 'sushi_restaurant', 'ramen_restaurant'],
    chinese: ['chinese_restaurant', 'dim_sum_restaurant'],
    indian: ['indian_restaurant'],
    thai: ['thai_restaurant'],
    korean: ['korean_restaurant'],
    american: ['american_restaurant', 'hamburger_restaurant'],
    mediterranean: ['mediterranean_restaurant', 'greek_restaurant'],
    french: ['french_restaurant'],
    vietnamese: ['vietnamese_restaurant'],
    'middle-eastern': ['middle_eastern_restaurant', 'lebanese_restaurant'],
    ethiopian: ['ethiopian_restaurant'],
    caribbean: ['caribbean_restaurant'],
  }

  const types = new Set<string>()
  for (const cuisine of filters.cuisines) {
    for (const t of reverseMap[cuisine] ?? []) types.add(t)
  }
  return types.size > 0 ? [...types] : ['restaurant']
}

function buildMatchReasons(place: GooglePlace, filters: FilterState): string[] {
  const reasons: string[] = []
  if (place.rating && place.rating >= 4.5) reasons.push('Highly rated')
  if (place.priceLevel === 'PRICE_LEVEL_INEXPENSIVE') reasons.push('Budget-friendly')
  if (place.currentOpeningHours?.openNow) reasons.push('Open now')
  if (filters.cuisines.length > 0) {
    const matched = (place.types ?? []).some((t) => GOOGLE_TYPE_TO_CUISINE[t])
    if (matched) reasons.push('Matches your cuisine')
  }
  if (place.editorialSummary?.text) reasons.push(place.editorialSummary.text.slice(0, 60))
  return reasons.slice(0, 3)
}

interface GooglePlace {
  id: string
  displayName?: { text: string }
  formattedAddress?: string
  location?: { latitude: number; longitude: number }
  rating?: number
  userRatingCount?: number
  priceLevel?: string
  regularOpeningHours?: { openNow?: boolean }
  currentOpeningHours?: { openNow?: boolean }
  photos?: Array<{ name: string }>
  websiteUri?: string
  nationalPhoneNumber?: string
  types?: string[]
  primaryType?: string
  editorialSummary?: { text: string }
  googleMapsUri?: string
}

function adaptPlace(place: GooglePlace, userLat: number, userLng: number, filters: FilterState): Restaurant | null {
  if (!place.location) return null

  const lat = place.location.latitude
  const lng = place.location.longitude
  const distanceMiles = haversineDistance(userLat, userLng, lat, lng)

  const cuisines: string[] = []
  for (const t of place.types ?? []) {
    const c = GOOGLE_TYPE_TO_CUISINE[t]
    if (c && !cuisines.includes(c)) cuisines.push(c)
  }
  if (cuisines.length === 0) cuisines.push('restaurant')

  const priceLevel = place.priceLevel ? (PRICE_LEVEL_MAP[place.priceLevel] ?? 2) : 2
  const isOpenNow = place.currentOpeningHours?.openNow ?? place.regularOpeningHours?.openNow ?? false

  const imageUrl = place.photos?.[0]
    ? photoUrl(place.photos[0].name)
    : `https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&h=400&fit=crop`

  const mapsUrl = place.googleMapsUri ?? `https://www.google.com/maps/place/?q=place_id:${place.id}`
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    place.formattedAddress ?? place.displayName?.text ?? ''
  )}&destination_place_id=${place.id}`

  return {
    id: place.id,
    name: place.displayName?.text ?? 'Unknown',
    imageUrl,
    cuisines,
    rating: place.rating ?? 0,
    reviewCount: place.userRatingCount ?? 0,
    priceLevel,
    distanceMiles,
    address: place.formattedAddress ?? '',
    isOpenNow,
    website: place.websiteUri,
    phone: place.nationalPhoneNumber,
    mapsUrl,
    directionsUrl,
    dietaryTags: [],
    vibeTags: [],
    matchReasons: buildMatchReasons(place, filters),
    lat,
    lng,
  }
}

export interface AutocompleteSuggestion {
  placeId: string
  text: string
  mainText: string
  secondaryText: string
}

export async function getAutocompleteSuggestions(input: string): Promise<AutocompleteSuggestion[]> {
  const key = input.trim().toLowerCase()
  if (autocompleteCache.has(key)) return autocompleteCache.get(key)!
  try {
    const res = await fetch(AUTOCOMPLETE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': API_KEY,
      },
      body: JSON.stringify({
        input,
        includedPrimaryTypes: ['geocode', 'establishment'],
        languageCode: 'en',
      }),
    })
    if (!res.ok) return []
    const data = await res.json()
    const suggestions: AutocompleteSuggestion[] = []
    for (const s of data.suggestions ?? []) {
      const p = s.placePrediction
      if (!p) continue
      suggestions.push({
        placeId: p.placeId ?? '',
        text: p.text?.text ?? '',
        mainText: p.structuredFormat?.mainText?.text ?? p.text?.text ?? '',
        secondaryText: p.structuredFormat?.secondaryText?.text ?? '',
      })
    }
    autocompleteCache.set(key, suggestions)
    return suggestions
  } catch {
    return []
  }
}

function shuffle<T>(arr: T[]): T[] {
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export async function searchRestaurants(
  filters: FilterState,
  options?: { signal?: AbortSignal; radiusMultiplier?: number }
): Promise<Restaurant[]> {
  let lat: number | undefined = filters.lat
  let lng: number | undefined = filters.lng

  // Geocode text location if no coords
  if ((lat === undefined || lng === undefined) && filters.location.trim()) {
    const coords = await geocode(filters.location.trim())
    if (!coords) throw new Error('Could not find that location. Try a different address or use GPS.')
    lat = coords.lat
    lng = coords.lng
  }

  if (lat === undefined || lng === undefined) {
    throw new Error('Please enter a location or use "Detect my location" to get started.')
  }

  const radiusMeters = Math.round(filters.radiusMiles * 1609.34 * (options?.radiusMultiplier ?? 1))
  const includedTypes = buildIncludedTypes(filters)

  const body = {
    locationRestriction: {
      circle: {
        center: { latitude: lat, longitude: lng },
        radius: radiusMeters,
      },
    },
    includedTypes,
    maxResultCount: 20,
  }

  const res = await fetch(NEARBY_SEARCH_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': API_KEY,
      'X-Goog-FieldMask': FIELD_MASK,
    },
    body: JSON.stringify(body),
    signal: options?.signal,
  })

  if (!res.ok) {
    const errText = await res.text()
    let apiMsg = ''
    try {
      apiMsg = JSON.parse(errText)?.error?.message ?? ''
    } catch { /* ignore */ }
    console.error('Places API error:', errText)
    // Surface the real reason in dev so it's easy to diagnose key/quota issues
    throw new Error(
      apiMsg
        ? `Failed to fetch restaurants: ${apiMsg}`
        : 'Failed to fetch restaurants. Please try again.'
    )
  }

  const data = await res.json()
  const places: GooglePlace[] = data.places ?? []

  let results = places
    .map((p) => adaptPlace(p, lat!, lng!, filters))
    .filter((r): r is Restaurant => r !== null)

  // Client-side filters
  if (filters.minRating > 0) {
    results = results.filter((r) => r.rating >= filters.minRating)
  }

  if (filters.priceRange.length > 0) {
    results = results.filter((r) => filters.priceRange.includes(r.priceLevel))
  }

  if (filters.openNow) {
    results = results.filter((r) => r.isOpenNow)
  }

  // Shuffle for variety
  return shuffle(results)
}
