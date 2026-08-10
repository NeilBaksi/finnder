import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { searchRestaurants, getAutocompleteSuggestions, clearPlacesCaches } from '../placesAdapter'
import type { FilterState } from '../../types/filters'

const BASE_FILTERS: FilterState = {
  location: '',
  lat: 51.5074,
  lng: -0.1278,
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

const MOCK_PLACE = {
  id: 'place-1',
  displayName: { text: 'The Test Kitchen' },
  formattedAddress: '1 Test Street, London',
  location: { latitude: 51.51, longitude: -0.13 },
  rating: 4.3,
  userRatingCount: 210,
  priceLevel: 'PRICE_LEVEL_MODERATE',
  currentOpeningHours: { openNow: true },
  photos: [{ name: 'places/place-1/photos/photo-1' }],
  websiteUri: 'https://testkitchen.example.com',
  nationalPhoneNumber: '+44 20 1234 5678',
  types: ['restaurant', 'italian_restaurant'],
  googleMapsUri: 'https://maps.google.com/?cid=1234',
}

const mockSuccessResponse = () =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ places: [MOCK_PLACE] }),
  } as Response)

const mockEmptyResponse = () =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ places: [] }),
  } as Response)

const mockErrorResponse = () =>
  Promise.resolve({
    ok: false,
    text: () => Promise.resolve(JSON.stringify({ error: { message: 'API_KEY_INVALID' } })),
  } as Response)

const mockGeocodeResponse = () =>
  Promise.resolve({
    ok: true,
    json: () =>
      Promise.resolve({
        status: 'OK',
        results: [{ geometry: { location: { lat: 51.5074, lng: -0.1278 } } }],
      }),
  } as Response)

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn())
  clearPlacesCaches()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('searchRestaurants', () => {
  it('throws when no location string and no lat/lng provided', async () => {
    const filters = { ...BASE_FILTERS, lat: undefined, lng: undefined, location: '' }
    await expect(searchRestaurants(filters)).rejects.toThrow('Please enter a location')
  })

  it('geocodes a text location when no lat/lng present', async () => {
    const fetchMock = vi.fn()
      .mockImplementationOnce(mockGeocodeResponse)
      .mockImplementationOnce(mockSuccessResponse)
    vi.stubGlobal('fetch', fetchMock)

    const filters = { ...BASE_FILTERS, lat: undefined, lng: undefined, location: 'London' }
    await searchRestaurants(filters)

    expect(fetchMock).toHaveBeenCalledTimes(2)
    const geocodeUrl = fetchMock.mock.calls[0][0] as string
    expect(geocodeUrl).toContain('maps.googleapis.com/maps/api/geocode')
    expect(geocodeUrl).toContain('London')
  })

  it('throws a clear error when geocoding returns no result', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ status: 'ZERO_RESULTS', results: [] }),
    }))

    const filters = { ...BASE_FILTERS, lat: undefined, lng: undefined, location: 'zzznonexistent' }
    await expect(searchRestaurants(filters)).rejects.toThrow('Could not find that location')
  })

  it('calls Places API with correct endpoint and headers', async () => {
    const fetchMock = vi.fn().mockImplementation(mockSuccessResponse)
    vi.stubGlobal('fetch', fetchMock)

    await searchRestaurants(BASE_FILTERS)

    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://places.googleapis.com/v1/places:searchNearby')
    expect((options.headers as Record<string, string>)['X-Goog-Api-Key']).toBe('test-api-key')
    expect((options.headers as Record<string, string>)['X-Goog-FieldMask']).toBeDefined()
    expect(options.method).toBe('POST')
  })

  it('sends radius in meters converted from miles', async () => {
    const fetchMock = vi.fn().mockImplementation(mockSuccessResponse)
    vi.stubGlobal('fetch', fetchMock)

    await searchRestaurants({ ...BASE_FILTERS, radiusMiles: 1 })

    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string)
    expect(body.locationRestriction.circle.radius).toBe(1609)
  })

  it('maps Google place response to Restaurant shape', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation(mockSuccessResponse))

    const results = await searchRestaurants(BASE_FILTERS)

    expect(results).toHaveLength(1)
    const r = results[0]
    expect(r.id).toBe('place-1')
    expect(r.name).toBe('The Test Kitchen')
    expect(r.rating).toBe(4.3)
    expect(r.priceLevel).toBe(2)
    expect(r.isOpenNow).toBe(true)
    expect(r.cuisines).toContain('italian')
    expect(r.website).toBe('https://testkitchen.example.com')
    expect(r.imageUrl).toContain('places/place-1/photos/photo-1')
  })

  it('returns empty array when Places API returns no results', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation(mockEmptyResponse))
    const results = await searchRestaurants(BASE_FILTERS)
    expect(results).toHaveLength(0)
  })

  it('throws a user-friendly error when Places API returns non-ok response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation(mockErrorResponse))
    await expect(searchRestaurants(BASE_FILTERS)).rejects.toThrow('Failed to fetch restaurants')
  })

  it('filters by minimum rating client-side', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation(mockSuccessResponse))
    // MOCK_PLACE has rating 4.3 — requiring 4.5 should exclude it
    const results = await searchRestaurants({ ...BASE_FILTERS, minRating: 4.5 })
    expect(results).toHaveLength(0)
  })

  it('filters by price range client-side', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation(mockSuccessResponse))
    // MOCK_PLACE is MODERATE = level 2 — filtering to [1] should exclude it
    const results = await searchRestaurants({ ...BASE_FILTERS, priceRange: [1] })
    expect(results).toHaveLength(0)
  })

  it('filters openNow client-side', async () => {
    const closedPlace = { ...MOCK_PLACE, currentOpeningHours: { openNow: false } }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ places: [closedPlace] }),
    }))
    const results = await searchRestaurants({ ...BASE_FILTERS, openNow: true })
    expect(results).toHaveLength(0)
  })
})

describe('getAutocompleteSuggestions', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns empty array when API returns non-ok response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }))
    const results = await getAutocompleteSuggestions('London')
    expect(results).toEqual([])
  })

  it('returns empty array when suggestions field is absent', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    }))
    const results = await getAutocompleteSuggestions('London')
    expect(results).toEqual([])
  })

  it('calls the autocomplete endpoint with the correct URL and input', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ suggestions: [] }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await getAutocompleteSuggestions('New York')

    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://places.googleapis.com/v1/places:autocomplete')
    expect(options.method).toBe('POST')
    const body = JSON.parse(options.body as string)
    expect(body.input).toBe('New York')
    expect((options.headers as Record<string, string>)['X-Goog-Api-Key']).toBe('test-api-key')
  })

  it('maps placePrediction fields to AutocompleteSuggestion shape', async () => {
    const mockSuggestions = [
      {
        placePrediction: {
          placeId: 'ChIJ1234',
          text: { text: 'New York, NY, USA' },
          structuredFormat: {
            mainText: { text: 'New York' },
            secondaryText: { text: 'NY, USA' },
          },
        },
      },
      {
        queryPrediction: { text: { text: 'Should be ignored' } },
      },
    ]
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ suggestions: mockSuggestions }),
    }))

    const results = await getAutocompleteSuggestions('New York')

    expect(results).toHaveLength(1)
    expect(results[0].placeId).toBe('ChIJ1234')
    expect(results[0].text).toBe('New York, NY, USA')
    expect(results[0].mainText).toBe('New York')
    expect(results[0].secondaryText).toBe('NY, USA')
  })
})
