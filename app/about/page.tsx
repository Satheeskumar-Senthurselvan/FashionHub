'use client'

import { motion } from 'framer-motion'

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto"
      >
        <h1 className="text-4xl font-bold mb-8 text-center">About Us</h1>
        <div className="prose dark:prose-invert max-w-none space-y-6">
          <p className="text-lg">
            Welcome to FashionHub, your premier destination for modern fashion and style. 
            We are committed to providing you with the latest trends, highest quality clothing, 
            and exceptional customer service.
          </p>
          <p>
            Founded with a passion for fashion and a vision to make style accessible to everyone, 
            FashionHub has grown into a trusted name in the fashion industry. We carefully curate 
            our collections to ensure that every piece meets our high standards for quality, style, 
            and value.
          </p>
          <h2 className="text-2xl font-bold mt-8 mb-4">Our Mission</h2>
          <p>
            Our mission is to empower individuals to express their unique style through high-quality, 
            affordable fashion. We believe that everyone deserves to look and feel their best, 
            regardless of their budget.
          </p>
          <h2 className="text-2xl font-bold mt-8 mb-4">Our Values</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Quality: We never compromise on the quality of our products</li>
            <li>Customer Service: Your satisfaction is our top priority</li>
            <li>Sustainability: We are committed to sustainable and ethical fashion</li>
            <li>Innovation: We continuously evolve to meet your changing needs</li>
          </ul>
        </div>
      </motion.div>
    </div>
  )
}

