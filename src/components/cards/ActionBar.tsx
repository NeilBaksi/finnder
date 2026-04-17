import { motion } from 'framer-motion'
import { X, Heart, Undo2 } from 'lucide-react'

interface ActionBarProps {
  onNope: () => void
  onPick: () => void
  onUndo: () => void
  canUndo: boolean
}

export default function ActionBar({ onNope, onPick, onUndo, canUndo }: ActionBarProps) {
  return (
    <div className="flex items-center justify-center gap-6">
      {/* Nope button */}
      <motion.button
        className="w-14 h-14 rounded-full bg-danger/10 border-2 border-danger text-danger flex items-center justify-center shadow-retro-sm transition-all duration-150"
        whileTap={{ scale: 0.8 }}
        whileHover={{ scale: 1.1 }}
        onClick={onNope}
        aria-label="Nope, skip this restaurant"
      >
        <X className="w-7 h-7" strokeWidth={3} />
      </motion.button>

      {/* Undo button */}
      {canUndo && (
        <motion.button
          className="w-11 h-11 rounded-full bg-muted border-2 border-text-main text-muted-foreground flex items-center justify-center shadow-retro-sm transition-all duration-150"
          whileTap={{ scale: 0.8 }}
          whileHover={{ scale: 1.1 }}
          onClick={onUndo}
          aria-label="Undo last swipe"
        >
          <Undo2 className="w-5 h-5" />
        </motion.button>
      )}

      {/* Pick button */}
      <motion.button
        className="w-14 h-14 rounded-full bg-success/10 border-2 border-success text-success flex items-center justify-center shadow-retro-sm transition-all duration-150"
        whileTap={{ scale: 0.8 }}
        whileHover={{ scale: 1.1 }}
        onClick={onPick}
        aria-label="Pick this restaurant!"
      >
        <Heart className="w-7 h-7" strokeWidth={3} />
      </motion.button>
    </div>
  )
}
