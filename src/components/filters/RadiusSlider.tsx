const MI_TO_KM = 1.60934

interface RadiusSliderProps {
  value: number // always in miles
  onChange: (value: number) => void
  unit: 'mi' | 'km'
  onUnitChange: (unit: 'mi' | 'km') => void
}

export default function RadiusSlider({ value, onChange, unit, onUnitChange }: RadiusSliderProps) {
  const percentage = ((value - 0.5) / (10 - 0.5)) * 100

  const displayValue = unit === 'km' ? (value * MI_TO_KM).toFixed(1) : value.toString()
  const minLabel = unit === 'km' ? `${(0.5 * MI_TO_KM).toFixed(1)} km` : '0.5 mi'
  const maxLabel = unit === 'km' ? `${(10 * MI_TO_KM).toFixed(1)} km` : '10 mi'

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <label className="text-lg font-display text-text-main">Search Radius</label>
        {/* mi / km toggle */}
        <div className="flex items-center bg-muted rounded-full border-2 border-text-main overflow-hidden text-sm font-body">
          <button
            type="button"
            onClick={() => onUnitChange('mi')}
            className={`px-3 py-1 transition-colors ${
              unit === 'mi' ? 'bg-primary text-white' : 'text-muted-foreground'
            }`}
          >
            mi
          </button>
          <button
            type="button"
            onClick={() => onUnitChange('km')}
            className={`px-3 py-1 transition-colors ${
              unit === 'km' ? 'bg-primary text-white' : 'text-muted-foreground'
            }`}
          >
            km
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <span className="bg-primary text-white rounded-full px-3 py-1 text-sm font-display">
          {displayValue} {unit}
        </span>
        <div className="w-full relative">
          <input
            type="range"
            min={0.5}
            max={10}
            step={0.5}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="radius-slider w-full"
            style={{
              background: `linear-gradient(to right, #E85D04 0%, #E85D04 ${percentage}%, #F5E6C8 ${percentage}%, #F5E6C8 100%)`,
            }}
          />
        </div>
        <div className="flex justify-between w-full text-xs text-muted-foreground font-body">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      </div>

      <style>{`
        .radius-slider {
          -webkit-appearance: none;
          appearance: none;
          height: 8px;
          border-radius: 9999px;
          border: 2px solid #2D1B00;
          outline: none;
          cursor: pointer;
        }
        .radius-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 28px;
          height: 28px;
          border-radius: 9999px;
          background: #FFFFFF;
          border: 3px solid #2D1B00;
          box-shadow: 2px 2px 0px 0px #2D1B00;
          cursor: pointer;
          transition: transform 0.15s;
        }
        .radius-slider::-webkit-slider-thumb:active {
          transform: scale(1.1);
          box-shadow: none;
        }
        .radius-slider::-moz-range-thumb {
          width: 28px;
          height: 28px;
          border-radius: 9999px;
          background: #FFFFFF;
          border: 3px solid #2D1B00;
          box-shadow: 2px 2px 0px 0px #2D1B00;
          cursor: pointer;
        }
      `}</style>
    </div>
  )
}
