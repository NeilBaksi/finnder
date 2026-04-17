import { useState } from 'react'
import { MapPin, Navigation } from 'lucide-react'

interface LocationInputProps {
  value: string
  onChange: (value: string) => void
  onLocationDetected: (lat: number, lng: number) => void
}

export default function LocationInput({ value, onChange, onLocationDetected }: LocationInputProps) {
  const [detecting, setDetecting] = useState(false)

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return
    setDetecting(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onLocationDetected(pos.coords.latitude, pos.coords.longitude)
        onChange('Current Location')
        setDetecting(false)
      },
      () => {
        setDetecting(false)
      }
    )
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          className="retro-input pl-10"
          placeholder="Enter your location..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      <button
        type="button"
        className="flex items-center gap-1.5 text-sm text-primary font-medium hover:underline"
        onClick={handleUseMyLocation}
        disabled={detecting}
      >
        <MapPin className="w-4 h-4" />
        <Navigation className="w-3.5 h-3.5" />
        {detecting ? 'Detecting...' : 'Use my location'}
      </button>
    </div>
  )
}
