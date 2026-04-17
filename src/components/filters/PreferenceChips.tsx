import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

interface ChipOption<T extends string> {
  value: T
  label: string
  emoji?: string
}

interface PreferenceChipsProps<T extends string> {
  options: ChipOption<T>[]
  selected: T[]
  onToggle: (value: T) => void
  selectedClass?: string
}

export default function PreferenceChips<T extends string>({
  options,
  selected,
  onToggle,
  selectedClass = 'bg-accent text-text-main shadow-retro-sm',
}: PreferenceChipsProps<T>) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isSelected = selected.includes(option.value)
        return (
          <motion.button
            key={option.value}
            type="button"
            whileTap={{ scale: 0.95 }}
            className={cn(
              'retro-chip',
              isSelected
                ? cn(selectedClass, 'retro-chip-selected')
                : 'bg-muted/50 text-text-main'
            )}
            onClick={() => onToggle(option.value)}
          >
            {option.emoji && <span className="mr-1">{option.emoji}</span>}
            {option.label}
          </motion.button>
        )
      })}
    </div>
  )
}
