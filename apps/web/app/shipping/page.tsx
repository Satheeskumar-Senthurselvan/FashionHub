'use client'

export const dynamic = 'force-dynamic'

import { motion } from 'framer-motion'
import { Truck, Package, Clock, Shield } from 'lucide-react'
import Link from 'next/link'

export default function ShippingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-purple-600 text-white">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative container mx-auto px-4 py-24 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto text-center"
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Shipping Information
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-2xl mx-auto leading-relaxed">
              Fast, reliable shipping to get your favorite fashion items delivered to your doorstep
            </p>
          </motion.div>
        </div>
      </section>

      {/* Shipping Options */}
      <section className="py-20 container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
              Shipping Options
            </h2>
            <div className="w-24 h-1 bg-primary-600 mx-auto mb-6" />
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700"
            >
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center mb-4">
                <Truck className="w-8 h-8 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">Standard Shipping</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Free shipping on orders over Rs. 5,000
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                Delivery: 5-7 business days
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700"
            >
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center mb-4">
                <Clock className="w-8 h-8 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">Express Shipping</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Fast delivery for urgent orders
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                Delivery: 2-3 business days
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700"
            >
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center mb-4">
                <Shield className="w-8 h-8 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">Secure Packaging</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                All items are carefully packaged
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                Protected during transit
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Shipping Details */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white">Shipping Details</h2>
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">Processing Time</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Orders are typically processed within 1-2 business days. You&apos;ll receive a confirmation email once your order has been shipped.
                </p>
              </div>
              <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">Tracking Your Order</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Once your order ships, you&apos;ll receive a tracking number via email. Use this number to track your package on our website or the carrier&apos;s website.
                </p>
              </div>
              <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">Delivery Areas</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  We currently ship within Sri Lanka. We&apos;re working on expanding our shipping to international destinations. Stay tuned for updates!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">Have Questions?</h2>
          <p className="text-xl mb-8 text-gray-600 dark:text-gray-400">
            If you have any questions about shipping, please don&apos;t hesitate to contact us.
          </p>
          <Link
            href="/contact"
            className="inline-block px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  )
}

