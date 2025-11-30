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
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Filters</h2>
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
          className="text-sm text-primary-600 hover:text-primary-700 font-semibold"
        >
          Clear All
        </button>
      </div>

      {/* Category Filter */}
      <div>
        <label className="block text-sm font-semibold mb-3 text-gray-900 dark:text-white">Category</label>
        <select
          value={filters.category}
          onChange={(e) => handleChange('category', e.target.value)}
          className="w-full input"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <label className="block text-sm font-semibold text-gray-900 dark:text-white">
            Price Range
          </label>
          <div className="text-sm font-bold text-primary-600 dark:text-primary-400">
            Rs. {priceRange[0].toFixed(0)} - Rs. {priceRange[1].toFixed(0)}
          </div>
        </div>
        
        {/* Quick Price Presets */}
        {minPrice < maxPrice && (
          <div>
            <div className="grid grid-cols-2 gap-2">
              {(() => {
                const range = maxPrice - minPrice
                const third = Math.floor(range / 3)
                const presets = [
                  { label: `Under Rs. ${Math.floor(minPrice + third)}`, range: [minPrice, Math.floor(minPrice + third)] },
                  { label: `Rs. ${Math.floor(minPrice + third)} - Rs. ${Math.floor(minPrice + third * 2)}`, range: [Math.floor(minPrice + third), Math.floor(minPrice + third * 2)] },
                  { label: `Rs. ${Math.floor(minPrice + third * 2)} - Rs. ${maxPrice}`, range: [Math.floor(minPrice + third * 2), maxPrice] },
                  { label: 'All Prices', range: [minPrice, maxPrice] },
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
                    className={`px-3 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                      priceRange[0] === preset.range[0] && priceRange[1] === preset.range[1]
                        ? 'bg-primary-600 text-white shadow-md'
                        : 'bg-gray-100 dark:bg-gray-700 hover:bg-primary-100 dark:hover:bg-primary-900/30 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))
              })()}
            </div>
          </div>
        )}
      </div>

      {/* Size Filter */}
      {availableSizes.length > 0 && (
        <div>
          <label className="block text-sm font-semibold mb-3 text-gray-900 dark:text-white">Size</label>
          <div className="flex flex-wrap gap-2">
            {availableSizes.map((size) => (
              <button
                key={size}
                onClick={() => toggleSize(size)}
                className={`px-4 py-2 rounded-lg border-2 text-sm font-semibold transition-all ${
                  selectedSizes.includes(size)
                    ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30 text-primary-600'
                    : 'border-gray-300 dark:border-gray-700 hover:border-primary-400'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Color Filter */}
      {availableColors.length > 0 && (
        <div>
          <label className="block text-sm font-semibold mb-3 text-gray-900 dark:text-white">Color</label>
          <div className="flex flex-wrap gap-2">
            {availableColors.map((color) => (
              <button
                key={color}
                onClick={() => toggleColor(color)}
                className={`px-4 py-2 rounded-lg border-2 text-sm font-semibold transition-all ${
                  selectedColors.includes(color)
                    ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30 text-primary-600'
                    : 'border-gray-300 dark:border-gray-700 hover:border-primary-400'
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sort */}
      <div>
        <label className="block text-sm font-semibold mb-3 text-gray-900 dark:text-white">Sort By</label>
        <select
          value={filters.sort}
          onChange={(e) => handleChange('sort', e.target.value)}
          className="w-full input"
        >
          <option value="createdAt">Newest First</option>
          <option value="price">Price: Low to High</option>
          <option value="-price">Price: High to Low</option>
          <option value="name">Name: A to Z</option>
          <option value="-name">Name: Z to A</option>
          <option value="popularity">Most Popular</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold mb-3 text-gray-900 dark:text-white">Order</label>
        <select
          value={filters.order}
          onChange={(e) => handleChange('order', e.target.value)}
          className="w-full input"
        >
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>
    </div>
  )
}

