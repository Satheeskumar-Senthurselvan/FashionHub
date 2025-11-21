'use client'

interface ProductFiltersProps {
  categories: any[]
  filters: any
  onFilterChange: (filters: any) => void
}

export default function ProductFilters({
  categories,
  filters,
  onFilterChange,
}: ProductFiltersProps) {
  const handleChange = (key: string, value: any) => {
    onFilterChange({ ...filters, [key]: value })
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 space-y-6">
      <h2 className="text-xl font-semibold mb-4">Filters</h2>

      {/* Category Filter */}
      <div>
        <label className="block text-sm font-medium mb-2">Category</label>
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
        <label className="block text-sm font-medium mb-2">Price Range</label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => handleChange('minPrice', e.target.value)}
            className="w-full input"
          />
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => handleChange('maxPrice', e.target.value)}
            className="w-full input"
          />
        </div>
      </div>

      {/* Sort */}
      <div>
        <label className="block text-sm font-medium mb-2">Sort By</label>
        <select
          value={filters.sort}
          onChange={(e) => handleChange('sort', e.target.value)}
          className="w-full input"
        >
          <option value="createdAt">Newest</option>
          <option value="price">Price</option>
          <option value="name">Name</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Order</label>
        <select
          value={filters.order}
          onChange={(e) => handleChange('order', e.target.value)}
          className="w-full input"
        >
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>

      <button
        onClick={() => onFilterChange({
          category: '',
          search: '',
          minPrice: '',
          maxPrice: '',
          sort: 'createdAt',
          order: 'desc',
        })}
        className="w-full btn-secondary"
      >
        Clear Filters
      </button>
    </div>
  )
}

