'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Heart, 
  Award, 
  Users, 
  ShoppingBag, 
  Truck, 
  Shield, 
  Sparkles,
  TrendingUp,
  Leaf,
  Star,
  CheckCircle2,
  ArrowRight
} from 'lucide-react'
import Link from 'next/link'
import Testimonials from '@/components/home/Testimonials'
import { api } from '@clothing-shop/utils'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
}

const stats = [
  { icon: Users, value: '50K+', label: 'Happy Customers', color: 'text-blue-500' },
  { icon: ShoppingBag, value: '10K+', label: 'Products Sold', color: 'text-green-500' },
  { icon: Award, value: '4.9/5', label: 'Customer Rating', color: 'text-yellow-500' },
  { icon: Truck, value: '24/7', label: 'Support Available', color: 'text-purple-500' },
]

const values = [
  {
    icon: Shield,
    title: 'Quality Guaranteed',
    description: 'We source only the finest materials and ensure every product meets our rigorous quality standards.',
    color: 'bg-blue-500'
  },
  {
    icon: Heart,
    title: 'Customer First',
    description: 'Your satisfaction is our top priority. We go above and beyond to ensure you have the best shopping experience.',
    color: 'bg-red-500'
  },
  {
    icon: Leaf,
    title: 'Sustainable Fashion',
    description: 'We are committed to ethical and sustainable practices, ensuring a better future for fashion.',
    color: 'bg-green-500'
  },
  {
    icon: Sparkles,
    title: 'Trending Styles',
    description: 'Stay ahead of the curve with our curated collection of the latest fashion trends and styles.',
    color: 'bg-purple-500'
  },
]

const features = [
  {
    icon: Truck,
    title: 'Fast & Free Shipping',
    description: 'Free shipping on orders over Rs. 5,000 with express delivery options available.'
  },
  {
    icon: Shield,
    title: 'Secure Payment',
    description: 'Your payment information is protected with industry-leading security measures.'
  },
  {
    icon: CheckCircle2,
    title: 'Easy Returns',
    description: '30-day hassle-free return policy. We make returns simple and convenient.'
  },
  {
    icon: Star,
    title: 'Quality Products',
    description: 'Every product is carefully selected and quality-checked before reaching you.'
  },
]


export default function AboutPage() {
  const [content, setContent] = useState<any>(null)

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await api.get('/content/about-page')
        if (response.data?.data) {
          setContent(response.data.data)
        }
      } catch (error: any) {
        // Silently handle 404s - use default content
        if (error.response?.status !== 404) {
          console.error('Error fetching about page content:', error)
        }
      }
    }
    fetchContent()
  }, [])

  const heroContent = content?.hero || {
    badge: 'About Our Brand',
    title: 'Fashion That',
    titleHighlight: 'Speaks to You',
    description: 'We\'re more than just a clothing store. We\'re your style partner, committed to bringing you the latest trends, premium quality, and exceptional service that makes you look and feel amazing.',
  }

  const storyContent = content?.story || {
    heading: 'Our Story',
    subheading: 'From a small vision to a trusted fashion destination',
    title: 'Where It All Began',
    paragraph1: 'Founded with a passion for fashion and a vision to make style accessible to everyone, our journey began with a simple belief: everyone deserves to look and feel their best, regardless of their budget.',
    paragraph2: 'What started as a small boutique has grown into a trusted online destination for fashion enthusiasts across the country. We\'ve stayed true to our core values while continuously evolving to meet the changing needs of our customers.',
  }

  const missionContent = content?.mission || {
    heading: 'Our Mission',
    description: 'To empower individuals to express their unique style through high-quality, affordable fashion. We believe that fashion is a form of self-expression, and everyone should have access to clothing that makes them feel confident and beautiful.',
  }

  const ctaContent = content?.cta || {
    heading: 'Ready to Find Your Perfect Style?',
    description: 'Join thousands of satisfied customers and discover fashion that truly represents you.',
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-purple-600 text-white">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob" />
          <div className="absolute top-40 right-10 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000" />
          <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000" />
        </div>
        
        <div className="relative container mx-auto px-4 py-24 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="inline-block mb-6"
            >
              <span className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-semibold">
                {heroContent.badge}
              </span>
            </motion.div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              {heroContent.title}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-pink-300">
                {heroContent.titleHighlight}
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-2xl mx-auto leading-relaxed">
              {heroContent.description}
            </p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap justify-center gap-4"
            >
              <Link
                href="/products"
                className="px-8 py-4 bg-white text-primary-600 rounded-lg font-semibold hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Shop Now
              </Link>
              <Link
                href="/contact"
                className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 rounded-lg font-semibold hover:bg-white/20 transition-all"
              >
                Contact Us
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50 dark:bg-gray-800 -mt-8">
        <div className="container mx-auto px-4">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="text-center p-6 bg-white dark:bg-gray-900 rounded-2xl shadow-lg hover:shadow-xl transition-shadow"
              >
                <stat.icon className={`w-12 h-12 mx-auto mb-4 ${stat.color}`} />
                <div className="text-3xl md:text-4xl font-bold mb-2 text-gray-900 dark:text-white">
                  {stat.value}
                </div>
                <div className="text-sm md:text-base text-gray-600 dark:text-gray-400">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Our Story Section */}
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
              {storyContent.heading}
            </h2>
            <div className="w-24 h-1 bg-primary-600 mx-auto mb-6" />
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              {storyContent.subheading}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                {storyContent.title}
              </h3>
              <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                {storyContent.paragraph1}
              </p>
              <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                {storyContent.paragraph2}
              </p>
              <div className="flex items-center gap-4 pt-4">
                <TrendingUp className="w-8 h-8 text-primary-600" />
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white">Growing Every Day</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Expanding our collection and reach</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 p-8 flex items-center justify-center shadow-2xl">
                <div className="text-center text-white">
                  <ShoppingBag className="w-24 h-24 mx-auto mb-4 opacity-80" />
                  <div className="text-2xl font-bold">Fashion Forward</div>
                  <div className="text-lg opacity-90">Since 2020</div>
                </div>
              </div>
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-yellow-400 rounded-full opacity-20 blur-3xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Our Mission Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto text-center"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900 dark:text-white">
              {missionContent.heading}
            </h2>
            <div className="w-24 h-1 bg-primary-600 mx-auto mb-8" />
            <p className="text-xl text-gray-700 dark:text-gray-300 leading-relaxed mb-8">
              {missionContent.description}
            </p>
            <div className="grid md:grid-cols-3 gap-6 mt-12">
              <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                <Heart className="w-10 h-10 text-red-500 mx-auto mb-4" />
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Passion</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Driven by our love for fashion</p>
              </div>
              <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                <Award className="w-10 h-10 text-yellow-500 mx-auto mb-4" />
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Excellence</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Committed to quality in everything</p>
              </div>
              <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                <Users className="w-10 h-10 text-blue-500 mx-auto mb-4" />
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Community</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Building connections through style</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Our Values Section */}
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
              Our Core Values
            </h2>
            <div className="w-24 h-1 bg-primary-600 mx-auto mb-6" />
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              The principles that guide everything we do
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 gap-8"
          >
            {values.map((value, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="group p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all border-2 border-transparent hover:border-primary-200 dark:hover:border-primary-800"
              >
                <div className={`w-16 h-16 ${value.color} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <value.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                  {value.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 bg-gradient-to-br from-primary-50 to-purple-50 dark:from-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
              Why Choose Us?
            </h2>
            <div className="w-24 h-1 bg-primary-600 mx-auto mb-6" />
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Experience the difference with our exceptional service and quality
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all text-center group"
              >
                <div className="w-14 h-14 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-600 transition-colors">
                  <feature.icon className="w-7 h-7 text-primary-600 dark:text-primary-400 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4">
          <Testimonials />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-purple-600 text-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto text-center"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              {ctaContent.heading}
            </h2>
            <p className="text-xl mb-8 text-white/90 max-w-2xl mx-auto">
              {ctaContent.description}
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/products"
                className="group px-8 py-4 bg-white text-primary-600 rounded-lg font-semibold hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center gap-2"
              >
                Explore Collection
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/contact"
                className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 rounded-lg font-semibold hover:bg-white/20 transition-all"
              >
                Get in Touch
              </Link>
        </div>
      </motion.div>
        </div>
      </section>
    </div>
  )
}
