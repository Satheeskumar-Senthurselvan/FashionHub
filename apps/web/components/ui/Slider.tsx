'use client'

interface SliderProps {
  min: number
  max: number
  value: [number, number]
  onChange: (value: [number, number]) => void
  step?: number
}

export function Slider({ min, max, value, onChange, step = 1 }: SliderProps) {
  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMin = Math.min(Number(e.target.value), value[1] - step)
    onChange([newMin, value[1]])
  }

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMax = Math.max(Number(e.target.value), value[0] + step)
    onChange([value[0], newMax])
  }

  return (
    <div className="relative">
      <input
        type="range"
        min={min}
        max={max}
        value={value[0]}
        onChange={handleMinChange}
        step={step}
        className="absolute w-full h-2 bg-transparent appearance-none cursor-pointer z-10"
        style={{
          background: `linear-gradient(to right, 
            transparent 0%, 
            transparent ${((value[0] - min) / (max - min)) * 100}%, 
            #3b82f6 ${((value[0] - min) / (max - min)) * 100}%, 
            #3b82f6 ${((value[1] - min) / (max - min)) * 100}%, 
            transparent ${((value[1] - min) / (max - min)) * 100}%, 
            transparent 100%)`
        }}
      />
      <input
        type="range"
        min={min}
        max={max}
        value={value[1]}
        onChange={handleMaxChange}
        step={step}
        className="absolute w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
      />
    </div>
  )
}

