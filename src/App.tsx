import { useState, createContext, useContext, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { type FilterState, DEFAULT_FILTERS } from './types/filters'
import { type Restaurant } from './types/restaurant'
import SetupPage from './pages/SetupPage'
import DiscoverPage from './pages/DiscoverPage'
import WinnerPage from './pages/WinnerPage'
import WinnersHistory from './components/winner/WinnersHistory'

type AppView = 'setup' | 'discover' | 'winner'

const WINNERS_STORAGE_KEY = 'finnder-winners'

function loadWinners(): Restaurant[] {
  try {
    const raw = localStorage.getItem(WINNERS_STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveWinners(winners: Restaurant[]) {
  try {
    // Keep last 50 winners max
    const trimmed = winners.slice(-50)
    localStorage.setItem(WINNERS_STORAGE_KEY, JSON.stringify(trimmed))
  } catch {
    // localStorage unavailable — silently ignore
  }
}

interface AppContextType {
  filters: FilterState
  setFilters: (filters: FilterState) => void
  selectedRestaurant: Restaurant | null
  winners: Restaurant[]
  showHistory: boolean
  setShowHistory: (show: boolean) => void
  goToSetup: () => void
  goToDiscover: (filters: FilterState) => void
  goToWinner: (restaurant: Restaurant) => void
}

const AppContext = createContext<AppContextType | null>(null)

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

export default function App() {
  const [view, setView] = useState<AppView>('setup')
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null)
  const [winners, setWinners] = useState<Restaurant[]>(loadWinners)
  const [showHistory, setShowHistory] = useState(false)

  const goToSetup = useCallback(() => {
    setView('setup')
    setSelectedRestaurant(null)
  }, [])

  const goToDiscover = useCallback((newFilters: FilterState) => {
    setFilters(newFilters)
    setView('discover')
  }, [])

  const goToWinner = useCallback((restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant)
    setView('winner')
    // Persist to history
    setWinners((prev) => {
      const updated = [...prev, restaurant]
      saveWinners(updated)
      return updated
    })
  }, [])

  return (
    <AppContext.Provider
      value={{
        filters,
        setFilters,
        selectedRestaurant,
        winners,
        showHistory,
        setShowHistory,
        goToSetup,
        goToDiscover,
        goToWinner,
      }}
    >
      <div className="min-h-dvh bg-background">
        <AnimatePresence mode="wait">
          {view === 'setup' && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              <SetupPage />
            </motion.div>
          )}
          {view === 'discover' && (
            <motion.div
              key="discover"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              <DiscoverPage />
            </motion.div>
          )}
          {view === 'winner' && (
            <motion.div
              key="winner"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25 }}
            >
              <WinnerPage />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Winners history modal — always mounted, slides in/out */}
        <AnimatePresence>
          {showHistory && <WinnersHistory />}
        </AnimatePresence>
      </div>
    </AppContext.Provider>
  )
}
