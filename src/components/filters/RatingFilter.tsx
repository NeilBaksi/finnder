import { motion } from 'framer-motion'
import { Star } from 'lucide-react'
import { cn } from '../../lib/utils'

const RATING_OPTIONS = [
  { value: 0, label: 'Any' },
  { value: 3, label: '3+' },
  { value: 3.5, label: '3.5+' },
  { value: 4, label: '4+' },
  { value: 4.5, label: '4.5+' },
]

interface RatingFilterProps {
  value: number
  onChange: (value: number) => void
}

export default function RatingFilter({ value, onChange }: RatingFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {RATING_OPTIONS.map((option) => {
        const isSelected = value === option.value
        return (
          <motion.button
            key={option.value}
            type="button"
            whileTap={{ scale: 0.95 }}
            className={cn(
              'retro-chip flex items-center gap-1',
              isSelected
                ? 'bg-accent text-text-main shadow-retro-sm retro-chip-selected'
                : 'bg-muted/50 text-text-main'
            )}
            onClick={() => onChange(option.value)}
          >
            {isSelected && <Star className="w-3.5 h-3.5 fill-current" />}
            {option.label}
          </motion.button>
        )
      })}
    </div>
  )
}
