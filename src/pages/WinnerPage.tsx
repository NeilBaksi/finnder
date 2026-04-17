import { useEffect } from 'react'
import { MapPin, Globe, UtensilsCrossed } from 'lucide-react'
import { useApp } from '../App'
import Confetti from '../components/decorations/Confetti'
import WinnerDetails from '../components/winner/WinnerDetails'

export default function WinnerPage() {
  const { selectedRestaurant, goToSetup } = useApp()

  // Redirect to setup if no restaurant selected
  useEffect(() => {
    if (!selectedRestaurant) {
      goToSetup()
    }
  }, [selectedRestaurant, goToSetup])

  if (!selectedRestaurant) return null

  return (
    <div className="min-h-dvh bg-background">
      <Confetti />

      <div className="max-w-lg mx-auto pb-8">
        {/* Hero section */}
        <div className="relative">
          <img
            src={selectedRestaurant.imageUrl}
            alt={selectedRestaurant.name}
            className="w-full h-56 object-cover rounded-t-chunky"
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent rounded-t-chunky" />
          {/* Match text */}
          <div className="absolute inset-0 flex items-center justify-center">
            <h1 className="text-3xl font-display text-white drop-shadow-lg">
              It's a Match!
            </h1>
          </div>
        </div>

        {/* Winner details card */}
        <WinnerDetails restaurant={selectedRestaurant} />

        {/* CTA buttons */}
        <div className="px-4 mt-6">
          <a
            href={selectedRestaurant.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="retro-btn bg-primary text-white w-full mb-3 flex items-center justify-center gap-2"
          >
            <MapPin className="w-5 h-5" />
            Get Directions
          </a>

          {selectedRestaurant.website && (
            <a
              href={selectedRestaurant.website}
              target="_blank"
              rel="noopener noreferrer"
              className="retro-btn bg-teal text-text-main w-full mb-3 flex items-center justify-center gap-2"
            >
              <Globe className="w-5 h-5" />
              Visit Website
            </a>
          )}

          {selectedRestaurant.menuUrl && (
            <a
              href={selectedRestaurant.menuUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="retro-btn bg-accent text-text-main w-full mb-3 flex items-center justify-center gap-2"
            >
              <UtensilsCrossed className="w-5 h-5" />
              Visit Menu
            </a>
          )}

          {/* Divider */}
          <div className="border-t-2 border-muted my-5" />

          <div className="flex gap-3 justify-center">
            <button
              className="retro-btn-sm bg-muted text-text-main"
              onClick={goToSetup}
            >
              Try Again
            </button>
            <button
              className="retro-btn-sm bg-muted/50 text-muted-foreground"
              onClick={goToSetup}
            >
              Start Over
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
