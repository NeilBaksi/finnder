import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'
import type { PriceLevel } from '../../types/filters'

const PRICE_OPTIONS: { value: PriceLevel; label: string }[] = [
  { value: 1, label: '$' },
  { value: 2, label: '$$' },
  { value: 3, label: '$$$' },
  { value: 4, label: '$$$$' },
]

interface PriceSelectorProps {
  selected: PriceLevel[]
  onToggle: (level: PriceLevel) => void
}

export default function PriceSelector({ selected, onToggle }: PriceSelectorProps) {
  return (
    <div className="flex gap-3">
      {PRICE_OPTIONS.map((option) => {
        const isSelected = selected.includes(option.value)
        return (
          <motion.button
            key={option.value}
            type="button"
            whileTap={{ scale: 0.95 }}
            className={cn(
              'flex-1 py-3 rounded-chunky text-center font-display text-lg transition-all duration-150 cursor-pointer select-none',
              isSelected
                ? 'bg-primary text-white border-2 border-text-main shadow-retro-sm'
                : 'bg-muted/50 border-2 border-text-main text-text-main'
            )}
            onClick={() => onToggle(option.value)}
          >
            {option.label}
          </motion.button>
        )
      })}
    </div>
  )
}
