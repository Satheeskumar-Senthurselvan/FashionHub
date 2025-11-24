'use client'

import { useState, useRef, useEffect } from 'react'

interface DualRangeSliderProps {
  min: number
  max: number
  value: [number, number]
  onChange: (value: [number, number]) => void
  step?: number
  formatValue?: (value: number) => string
}

export default function DualRangeSlider({
  min,
  max,
  value,
  onChange,
  step = 1,
  formatValue = (v) => v.toFixed(0),
}: DualRangeSliderProps) {
  const [minVal, setMinVal] = useState(value[0])
  const [maxVal, setMaxVal] = useState(value[1])
  const [isDragging, setIsDragging] = useState<'min' | 'max' | null>(null)
  const minValRef = useRef<HTMLInputElement>(null)
  const maxValRef = useRef<HTMLInputElement>(null)
  const range = useRef<HTMLDivElement>(null)

  // Convert to percentage
  const getPercent = (val: number) => {
    if (max === min) return 0
    return ((val - min) / (max - min)) * 100
  }

  // Update range position
  useEffect(() => {
    if (range.current && minValRef.current && maxValRef.current) {
      const minPercent = getPercent(minVal)
      const maxPercent = getPercent(maxVal)

      range.current.style.left = `${minPercent}%`
      range.current.style.width = `${maxPercent - minPercent}%`
    }
  }, [minVal, maxVal, min, max])

  // Update parent when values change (with debounce for performance)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (minVal !== value[0] || maxVal !== value[1]) {
        onChange([minVal, maxVal])
      }
    }, 50)
    return () => clearTimeout(timer)
  }, [minVal, maxVal])

  // Sync with external value changes
  useEffect(() => {
    if (value[0] !== minVal) setMinVal(value[0])
    if (value[1] !== maxVal) setMaxVal(value[1])
  }, [value[0], value[1]])

  return (
    <div className="relative w-full py-8" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
      {/* Slider Track Container */}
      <div className="relative h-2" style={{ marginTop: '1rem', marginBottom: '1rem' }}>
        {/* Background Track */}
        <div className="absolute w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full" />
        
        {/* Active Range */}
        <div
          ref={range}
          className="absolute h-2 bg-gradient-to-r from-primary-500 via-primary-600 to-primary-500 rounded-full transition-all duration-200 shadow-md"
        />

        {/* Min Range Input */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={minVal}
          ref={minValRef}
          onChange={(event) => {
            const newValue = Math.min(Number(event.target.value), maxVal - step)
            setMinVal(newValue)
          }}
          onMouseDown={() => setIsDragging('min')}
          onMouseUp={() => setIsDragging(null)}
          onTouchStart={() => setIsDragging('min')}
          onTouchEnd={() => setIsDragging(null)}
          className="absolute w-full h-2 opacity-0 cursor-pointer z-20"
          style={{ 
            WebkitAppearance: 'none',
            appearance: 'none',
            background: 'transparent',
            zIndex: minVal > max - (max - min) * 0.15 ? 20 : 10
          }}
        />

        {/* Max Range Input */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={maxVal}
          ref={maxValRef}
          onChange={(event) => {
            const newValue = Math.max(Number(event.target.value), minVal + step)
            setMaxVal(newValue)
          }}
          onMouseDown={() => setIsDragging('max')}
          onMouseUp={() => setIsDragging(null)}
          onTouchStart={() => setIsDragging('max')}
          onTouchEnd={() => setIsDragging(null)}
          className="absolute w-full h-2 opacity-0 cursor-pointer z-20"
          style={{ 
            WebkitAppearance: 'none',
            appearance: 'none',
            background: 'transparent',
            zIndex: maxVal < min + (max - min) * 0.15 ? 20 : 10
          }}
        />

        {/* Min Thumb Visual Indicator */}
        <div
          className={`absolute w-6 h-6 bg-white border-3 border-primary-600 rounded-full shadow-xl transform -translate-x-1/2 -translate-y-1/2 top-1/2 z-30 transition-all duration-200 pointer-events-none ${
            isDragging === 'min' ? 'scale-125 shadow-2xl' : 'hover:scale-110'
          }`}
          style={{ 
            left: `${getPercent(minVal)}%`,
          }}
        >
          {(isDragging === 'min' || (minValRef.current && document.activeElement === minValRef.current)) && (
            <div className="absolute -top-14 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-gray-900 dark:bg-gray-800 text-white text-sm font-bold px-3 py-2 rounded-lg shadow-2xl pointer-events-none z-50" style={{ marginTop: '0.5rem' }}>
              Rs. {formatValue(minVal)}
              <div className="absolute left-1/2 transform -translate-x-1/2 -bottom-1 w-2 h-2 bg-gray-900 dark:bg-gray-800 rotate-45" />
            </div>
          )}
        </div>

        {/* Max Thumb Visual Indicator */}
        <div
          className={`absolute w-6 h-6 bg-white border-3 border-primary-600 rounded-full shadow-xl transform -translate-x-1/2 -translate-y-1/2 top-1/2 z-30 transition-all duration-200 pointer-events-none ${
            isDragging === 'max' ? 'scale-125 shadow-2xl' : 'hover:scale-110'
          }`}
          style={{ 
            left: `${getPercent(maxVal)}%`,
          }}
        >
          {(isDragging === 'max' || (maxValRef.current && document.activeElement === maxValRef.current)) && (
            <div className="absolute -top-14 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-gray-900 dark:bg-gray-800 text-white text-sm font-bold px-3 py-2 rounded-lg shadow-2xl pointer-events-none z-50" style={{ marginTop: '0.5rem' }}>
              Rs. {formatValue(maxVal)}
              <div className="absolute left-1/2 transform -translate-x-1/2 -bottom-1 w-2 h-2 bg-gray-900 dark:bg-gray-800 rotate-45" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

