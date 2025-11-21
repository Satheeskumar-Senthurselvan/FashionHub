'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { api, useCartStore, formatCurrency } from '@clothing-shop/utils'
import { ShoppingCart } from 'lucide-react'

export default function FeaturedProducts() {
  const [products, setProducts] = useState<any[]>([])
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products?featured=true&limit=8')
      setProducts(response.data.products || [])
    } catch (error) {
      console.error('Error fetching featured products:', error)
    }
  }

  const handleAddToCart = (product: any) => {
    addItem({
      product,
      quantity: 1,
    })
  }

  return (
    <section className="container mx-auto px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-3xl font-bold text-center mb-12">Featured Products</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product, index) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group relative bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow"
            >
              <Link href={`/products/${product.slug || product._id}`}>
                <div className="relative h-64 overflow-hidden">
                  <Image
                    src={product.images[0]?.url || '/placeholder.jpg'}
                    alt={product.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
              </Link>
              <div className="p-4">
                <Link href={`/products/${product.slug || product._id}`}>
                  <h3 className="font-semibold mb-2 hover:text-primary-600 transition-colors">
                    {product.name}
                  </h3>
                </Link>
                <div className="flex items-center justify-between">
                  <span className="text-primary-600 font-bold">{formatCurrency(product.price)}</span>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    <ShoppingCart size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        {products.length === 0 && (
          <p className="text-center text-gray-500">No featured products available</p>
        )}
      </motion.div>
    </section>
  )
}

