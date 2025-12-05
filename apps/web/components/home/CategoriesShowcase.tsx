'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { api } from '@clothing-shop/utils'

export default function CategoriesShowcase() {
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    setLoading(true)
    try {
      // Fetch all categories
      const categoriesResponse = await api.get('/categories')
      const allCategories = categoriesResponse.data || []
      
      // Filter out archived categories
      const activeCategories = allCategories.filter((cat: any) => !cat.isArchived)
      
      // Batch check which categories have products
      const categoryIds = activeCategories.map((cat: any) => cat._id || cat.id)
      
      let hasProductsMap: Record<string, boolean> = {}
      try {
        // Use batch endpoint to check all categories at once
        const response = await api.post('/categories/check-products', {
          categoryIds,
        })
        hasProductsMap = response.data?.hasProducts || {}
      } catch (error: any) {
        console.warn('[CategoriesShowcase] Failed to batch check products, falling back to individual checks:', error.message)
        // Fallback to individual checks if batch fails
        const fallbackResults = await Promise.allSettled(
          activeCategories.map(async (category: any) => {
            try {
              const categoryId = category._id || category.id
              const productsResponse = await api.get('/products', {
                params: {
                  category: categoryId,
                  limit: 1
                }
              })
              return {
                categoryId: categoryId.toString(),
                hasProducts: productsResponse.data?.products?.length > 0
              }
            } catch {
              return {
                categoryId: (category._id || category.id).toString(),
                hasProducts: false
              }
            }
          })
        )
        fallbackResults.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            hasProductsMap[result.value.categoryId] = result.value.hasProducts
          } else {
            hasProductsMap[categoryIds[index]?.toString()] = false
          }
        })
      }
      
      // Map results back to categories
      const categoriesWithProducts = activeCategories.map((category: any) => {
        const categoryId = (category._id || category.id).toString()
        const hasProducts = hasProductsMap[categoryId] || false
        return { category, hasProducts }
      })
      
      // Filter to only categories with products
      const validCategories = categoriesWithProducts
        .filter((item: any) => item.hasProducts)
        .map((item: any) => item.category)
      
      // Sort: featured first, then by order, then by name
      const sortedCategories = validCategories.sort((a: any, b: any) => {
        if (a.featured && !b.featured) return -1
        if (!a.featured && b.featured) return 1
        if (a.order !== undefined && b.order !== undefined) {
          return (a.order || 0) - (b.order || 0)
        }
        return (a.name || '').localeCompare(b.name || '')
      })
      
      // Show top 4 categories with products
      const categoriesToShow = sortedCategories.slice(0, 4)
      setCategories(categoriesToShow)
    } catch (error: any) {
      console.error('[CategoriesShowcase] Error fetching categories:', error?.response?.data || error.message)
      setCategories([])
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex flex-col animate-pulse">
            <div className="w-full aspect-[3/4] rounded-lg bg-gray-200 dark:bg-gray-700 mb-3" />
            <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded mx-auto" />
          </div>
        ))}
      </div>
    )
  }

  if (categories.length === 0) {
    return null
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {categories.map((category, index) => (
        <motion.div
          key={category._id}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.1, duration: 0.5 }}
          whileHover={{ y: -5 }}
          className="group"
        >
          <Link href={`/products?category=${category.slug}`} className="block">
            <div className="relative w-full aspect-[3/4] rounded-lg overflow-hidden bg-white dark:bg-gray-50 mb-3 shadow-sm group-hover:shadow-md transition-all duration-300">
              {category.image ? (
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-primary-800">
                  <span className="text-4xl md:text-5xl font-bold text-primary-600 dark:text-primary-400">
                    {category.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
            <h3 className="text-sm font-medium text-gray-900 dark:text-white text-center group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors mb-1.5">
              {category.name}
            </h3>
          </Link>
        </motion.div>
      ))}
    </div>
  )
}

