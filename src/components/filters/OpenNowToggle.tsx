import { cn } from '../../lib/utils'

interface OpenNowToggleProps {
  value: boolean
  onChange: (value: boolean) => void
}

export default function OpenNowToggle({ value, onChange }: OpenNowToggleProps) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-lg font-display text-text-main">Open Now</span>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        className={cn(
          'relative w-[52px] h-[28px] rounded-full border-2 border-text-main transition-colors duration-200 cursor-pointer',
          value ? 'bg-primary' : 'bg-muted'
        )}
        onClick={() => onChange(!value)}
      >
        <span
          className={cn(
            'absolute top-[0px] w-[22px] h-[22px] rounded-full bg-white border-2 border-text-main shadow-retro-sm transition-transform duration-200',
            value ? 'translate-x-[24px]' : 'translate-x-[2px]'
          )}
        />
      </button>
    </div>
  )
}
