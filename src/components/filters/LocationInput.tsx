import { useState, useEffect, useRef, useCallback } from 'react'
import { MapPin, Navigation, Loader2 } from 'lucide-react'
import { getAutocompleteSuggestions, geocode } from '../../lib/placesAdapter'
import type { AutocompleteSuggestion } from '../../lib/placesAdapter'
import { cn } from '../../lib/utils'

interface LocationInputProps {
  value: string
  onChange: (value: string) => void
  onLocationDetected: (lat: number, lng: number) => void
}

export default function LocationInput({ value, onChange, onLocationDetected }: LocationInputProps) {
  const [detecting, setDetecting] = useState(false)
  const [suggestions, setSuggestions] = useState<AutocompleteSuggestion[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)
  const [geocoding, setGeocoding] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const justSelectedRef = useRef(false)

  // Debounced autocomplete fetch
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    // Skip fetch on the value change caused by a selection
    if (justSelectedRef.current) {
      justSelectedRef.current = false
      return
    }

    const trimmed = value.trim()
    if (trimmed.length < 2 || trimmed === 'Current Location') {
      setSuggestions([])
      setShowDropdown(false)
      return
    }

    debounceRef.current = setTimeout(async () => {
      const results = await getAutocompleteSuggestions(trimmed)
      setSuggestions(results)
      setShowDropdown(results.length > 0)
      setActiveIdx(-1)
    }, 300)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [value])

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectSuggestion = useCallback(
    async (suggestion: AutocompleteSuggestion) => {
      justSelectedRef.current = true
      onChange(suggestion.text)
      setShowDropdown(false)
      setSuggestions([])
      setGeocoding(true)
      const coords = await geocode(suggestion.text)
      setGeocoding(false)
      if (coords) onLocationDetected(coords.lat, coords.lng)
    },
    [onChange, onLocationDetected]
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown || suggestions.length === 0) return
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActiveIdx((i) => Math.min(i + 1, suggestions.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setActiveIdx((i) => Math.max(i - 1, -1))
        break
      case 'Enter':
        e.preventDefault()
        if (activeIdx >= 0) selectSuggestion(suggestions[activeIdx])
        break
      case 'Escape':
        setShowDropdown(false)
        break
    }
  }

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return
    setDetecting(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onLocationDetected(pos.coords.latitude, pos.coords.longitude)
        onChange('Current Location')
        setSuggestions([])
        setShowDropdown(false)
        setDetecting(false)
      },
      () => {
        setDetecting(false)
      }
    )
  }

  return (
    <div className="space-y-2" ref={containerRef}>
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none z-10" />
        <input
          type="text"
          className="retro-input pl-10 pr-10"
          placeholder="Enter your location..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) setShowDropdown(true)
          }}
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls="location-suggestions"
        />
        {geocoding && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground animate-spin" />
        )}

        {/* Suggestions dropdown */}
        {showDropdown && suggestions.length > 0 && (
          <ul
            id="location-suggestions"
            role="listbox"
            className="absolute left-0 right-0 top-full mt-1 retro-card overflow-hidden z-50"
          >
            {suggestions.slice(0, 5).map((s, i) => (
              <li
                key={s.placeId || i}
                role="option"
                aria-selected={i === activeIdx}
                className={cn(
                  'flex items-start gap-2 px-3 py-2.5 cursor-pointer transition-colors duration-100',
                  i === activeIdx ? 'bg-accent/30' : 'hover:bg-muted'
                )}
                onMouseDown={(e) => {
                  e.preventDefault() // prevent blur before click
                  selectSuggestion(s)
                }}
              >
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span className="min-w-0">
                  <span className="block font-body font-semibold text-sm text-text-main truncate">
                    {s.mainText}
                  </span>
                  {s.secondaryText && (
                    <span className="block font-body text-xs text-muted-foreground truncate">
                      {s.secondaryText}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="button"
        className="flex items-center gap-1.5 text-sm text-primary font-medium hover:underline"
        onClick={handleUseMyLocation}
        disabled={detecting}
      >
        <Navigation className="w-3.5 h-3.5" />
        {detecting ? 'Detecting...' : 'Use my location'}
      </button>
    </div>
  )
}
