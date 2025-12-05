'use client'

import { useState, useEffect } from 'react'

interface ProductFiltersProps {
  categories: any[]
  filters: any
  onFilterChange: (filters: any) => void
  products?: any[]
}

export default function ProductFilters({
  categories,
  filters,
  onFilterChange,
  products = [],
}: ProductFiltersProps) {
  const [minPrice, setMinPrice] = useState(0)
  const [maxPrice, setMaxPrice] = useState(1000)
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000])
  const [availableSizes, setAvailableSizes] = useState<string[]>([])
  const [availableColors, setAvailableColors] = useState<string[]>([])
  const [selectedSizes, setSelectedSizes] = useState<string[]>([])
  const [selectedColors, setSelectedColors] = useState<string[]>([])

  useEffect(() => {
    // Calculate price range from products
    if (products.length > 0) {
      const prices = products.map((p: any) => p.price).filter((p: any) => p != null && p > 0)
      if (prices.length > 0) {
        const min = Math.floor(Math.min(...prices))
        const max = Math.ceil(Math.max(...prices))
        // Add some padding to the range
        const padding = (max - min) * 0.1
        const calculatedMin = Math.max(0, Math.floor(min - padding))
        const calculatedMax = Math.ceil(max + padding)
        setMinPrice(calculatedMin)
        setMaxPrice(calculatedMax)
        
        // Initialize price range if not set
        if (!filters.minPrice && !filters.maxPrice) {
          setPriceRange([calculatedMin, calculatedMax])
        } else {
          setPriceRange([
            filters.minPrice ? Number(filters.minPrice) : calculatedMin,
            filters.maxPrice ? Number(filters.maxPrice) : calculatedMax
          ])
        }
      }
    }

    // Extract available sizes and colors
    const sizes = new Set<string>()
    const colors = new Set<string>()
    products.forEach((product: any) => {
      if (product.variants) {
        product.variants.forEach((v: any) => {
          if (v.size) sizes.add(v.size)
          if (v.color) colors.add(v.color)
        })
      }
    })
    setAvailableSizes(Array.from(sizes))
    setAvailableColors(Array.from(colors))
  }, [products])

  useEffect(() => {
    // Sync price range with filters
    if (filters.minPrice || filters.maxPrice) {
      setPriceRange([
        filters.minPrice ? Number(filters.minPrice) : minPrice,
        filters.maxPrice ? Number(filters.maxPrice) : maxPrice
      ])
    }
  }, [filters.minPrice, filters.maxPrice])

  const handleChange = (key: string, value: any) => {
    onFilterChange({ ...filters, [key]: value })
  }

  const handlePriceRangeChange = (range: [number, number]) => {
    setPriceRange(range)
    onFilterChange({
      ...filters,
      minPrice: range[0].toString(),
      maxPrice: range[1].toString(),
    })
  }

  const toggleSize = (size: string) => {
    const newSizes = selectedSizes.includes(size)
      ? selectedSizes.filter(s => s !== size)
      : [...selectedSizes, size]
    setSelectedSizes(newSizes)
    onFilterChange({ ...filters, sizes: newSizes })
  }

  const toggleColor = (color: string) => {
    const newColors = selectedColors.includes(color)
      ? selectedColors.filter(c => c !== color)
      : [...selectedColors, color]
    setSelectedColors(newColors)
    onFilterChange({ ...filters, colors: newColors })
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-medium text-gray-900 dark:text-white">Filters</h2>
        <button
          onClick={() => {
            const resetFilters = {
              category: '',
              search: '',
              minPrice: '',
              maxPrice: '',
              sort: 'createdAt',
              order: 'desc',
              sizes: [],
              colors: [],
            }
            setSelectedSizes([])
            setSelectedColors([])
            setPriceRange([minPrice, maxPrice])
            onFilterChange(resetFilters)
          }}
          className="text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium"
        >
          Clear
        </button>
      </div>

      {/* Category Filter */}
      <div>
        <label className="block text-xs font-medium mb-2 text-gray-700 dark:text-gray-300">Category</label>
        <select
          value={filters.category}
          onChange={(e) => handleChange('category', e.target.value)}
          className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-primary-500"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range - Simplified */}
      <div>
        <label className="block text-xs font-medium mb-2 text-gray-700 dark:text-gray-300">Price</label>
        <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">
          Rs. {priceRange[0].toFixed(0)} - Rs. {priceRange[1].toFixed(0)}
        </div>
        {minPrice < maxPrice && (
          <div className="space-y-2">
            {(() => {
              const range = maxPrice - minPrice
              const third = Math.floor(range / 3)
              const presets = [
                { label: `Under Rs. ${Math.floor(minPrice + third)}`, range: [minPrice, Math.floor(minPrice + third)] },
                { label: `Rs. ${Math.floor(minPrice + third)} - Rs. ${Math.floor(minPrice + third * 2)}`, range: [Math.floor(minPrice + third), Math.floor(minPrice + third * 2)] },
                { label: `Rs. ${Math.floor(minPrice + third * 2)}+`, range: [Math.floor(minPrice + third * 2), maxPrice] },
              ]
              return presets.filter(preset => preset.range[0] < preset.range[1] && preset.range[0] >= minPrice && preset.range[1] <= maxPrice).map((preset, index) => (
                <button
                  key={index}
                  onClick={() => {
                    const newRange: [number, number] = [
                      Math.max(preset.range[0], minPrice),
                      Math.min(preset.range[1], maxPrice)
                    ]
                    handlePriceRangeChange(newRange)
                  }}
                  className={`w-full px-3 py-2 text-xs font-medium rounded-md transition-all ${
                    priceRange[0] === preset.range[0] && priceRange[1] === preset.range[1]
                      ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                      : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {preset.label}
                </button>
              ))
            })()}
          </div>
        )}
      </div>

      {/* Size Filter */}
      {availableSizes.length > 0 && (
        <div>
          <label className="block text-xs font-medium mb-2 text-gray-700 dark:text-gray-300">Size</label>
          <select
            value={selectedSizes.length > 0 ? selectedSizes[0] : ''}
            onChange={(e) => {
              const size = e.target.value
              if (size) {
                setSelectedSizes([size])
                onFilterChange({ ...filters, sizes: [size] })
              } else {
                setSelectedSizes([])
                onFilterChange({ ...filters, sizes: [] })
              }
            }}
            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            <option value="">All Sizes</option>
            {availableSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Color Filter - Simple Dropdown */}
      {availableColors.length > 0 && (
        <div>
          <label className="block text-xs font-medium mb-2 text-gray-700 dark:text-gray-300">Color</label>
          <select
            value={selectedColors.length > 0 ? selectedColors[0] : ''}
            onChange={(e) => {
              const color = e.target.value
              if (color) {
                setSelectedColors([color])
                onFilterChange({ ...filters, colors: [color] })
              } else {
                setSelectedColors([])
                onFilterChange({ ...filters, colors: [] })
              }
            }}
            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            <option value="">All Colors</option>
            {availableColors.map((color) => (
              <option key={color} value={color}>
                {color}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Sort - Simplified like Koskii */}
      <div>
        <label className="block text-xs font-medium mb-2 text-gray-700 dark:text-gray-300">Sort by</label>
        <select
          value={`${filters.sort}-${filters.order}`}
          onChange={(e) => {
            const [sort, order] = e.target.value.split('-')
            handleChange('sort', sort)
            handleChange('order', order)
          }}
          className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-primary-500"
        >
          <option value="createdAt-desc">Newest First</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name-asc">Name: A to Z</option>
          <option value="name-desc">Name: Z to A</option>
        </select>
      </div>
    </div>
  )
}

