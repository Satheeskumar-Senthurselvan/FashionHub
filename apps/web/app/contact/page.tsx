'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { LoadingButton } from '@clothing-shop/ui'
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageSquare,
  CheckCircle2,
  Mail as MailIcon,
  Phone as PhoneIcon,
  MapPin as MapPinIcon,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  ArrowRight,
  Headphones,
  HelpCircle
} from 'lucide-react'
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

// Icon mapping for dynamic content
const iconMap: { [key: string]: any } = {
  Mail: MailIcon,
  Phone: PhoneIcon,
  MapPin: MapPinIcon,
  Clock: Clock,
}

const defaultContactMethods = [
  {
    icon: MailIcon,
    title: 'Email Us',
    description: 'Send us an email anytime',
    contact: 'support@thenorthweave.com',
    link: 'mailto:support@thenorthweave.com',
    color: 'bg-blue-500',
    hoverColor: 'hover:bg-blue-600'
  },
  {
    icon: PhoneIcon,
    title: 'Call Us',
    description: 'Mon to Fri 9am to 6pm',
    contact: '+94 77 123 4567',
    link: 'tel:+94771234567',
    color: 'bg-green-500',
    hoverColor: 'hover:bg-green-600'
  },
  {
    icon: MapPinIcon,
    title: 'Visit Us',
    description: 'Come say hello at our office',
    contact: '123 Fashion St, Colombo, Sri Lanka',
    link: 'https://www.google.com/maps',
    color: 'bg-purple-500',
    hoverColor: 'hover:bg-purple-600'
  },
  {
    icon: Clock,
    title: 'Business Hours',
    description: 'We\'re here to help',
    contact: 'Mon - Sat: 9:00 AM - 8:00 PM',
    link: '#',
    color: 'bg-orange-500',
    hoverColor: 'hover:bg-orange-600'
  },
]

const socialLinks = [
  { icon: Facebook, name: 'Facebook', url: '#', color: 'bg-blue-600' },
  { icon: Instagram, name: 'Instagram', url: '#', color: 'bg-pink-600' },
  { icon: Twitter, name: 'Twitter', url: '#', color: 'bg-sky-500' },
  { icon: Youtube, name: 'YouTube', url: '#', color: 'bg-red-600' },
]

const defaultFaqs = [
  {
    question: 'How can I track my order?',
    answer: 'Once your order is shipped, you\'ll receive a tracking number via email. You can use this number to track your package on our website or the carrier\'s website.'
  },
  {
    question: 'What is your return policy?',
    answer: 'We offer a 30-day return policy. Items must be unworn, unwashed, and in original condition with tags attached. Returns are free for orders over Rs. 5,000.'
  },
  {
    question: 'Do you offer international shipping?',
    answer: 'Currently, we ship within Sri Lanka. We\'re working on expanding our shipping to international destinations. Stay tuned for updates!'
  },
  {
    question: 'How can I change or cancel my order?',
    answer: 'You can change or cancel your order within 24 hours of placing it. After that, please contact our customer service team, and we\'ll do our best to accommodate your request.'
  },
]

export default function ContactPage() {
  const [content, setContent] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null)

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await api.get('/content/contact-page')
        if (response.data?.data) {
          setContent(response.data.data)
        }
      } catch (error: any) {
        // Silently handle 404s - use default content
        if (error.response?.status !== 404) {
          console.error('Error fetching contact page content:', error)
        }
      }
    }
    fetchContent()
  }, [])

  const heroContent = content?.hero || {
    badge: 'Get in Touch',
    title: 'We\'d Love to',
    titleHighlight: 'Hear from You',
    description: 'Have a question, feedback, or just want to say hello? We\'re here to help and would love to hear from you.',
  }

  // Helper function to clean and validate URLs
  const cleanUrl = (url: string): string => {
    if (!url) return '#'
    
    // Remove any whitespace
    url = url.trim()
    
    // Check if URL is malformed (contains multiple http/https)
    if (url.includes('https://') && url.split('https://').length > 2) {
      // Extract the last valid URL
      const parts = url.split('https://')
      url = 'https://' + parts[parts.length - 1]
    } else if (url.includes('http://') && url.split('http://').length > 2) {
      const parts = url.split('http://')
      url = 'http://' + parts[parts.length - 1]
    }
    
    // If it already starts with http:// or https://, return as is
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url
    }
    
    // If it starts with mailto: or tel:, return as is
    if (url.startsWith('mailto:') || url.startsWith('tel:')) {
      return url
    }
    
    // Otherwise, assume it's a relative link or invalid
    return url.startsWith('#') ? url : `#${url}`
  }

  const contactMethodsData = content?.contactMethods || defaultContactMethods
  const contactMethods = contactMethodsData.map((method: any) => ({
    ...method,
    icon: iconMap[method.icon] || MailIcon,
    color: method.color || 'bg-blue-500',
    hoverColor: method.color?.replace('bg-', 'hover:bg-') || 'hover:bg-blue-600',
    link: cleanUrl(method.link || '#')
  }))

  const formContent = content?.form || {
    heading: 'Send Us a Message',
    subheading: 'Fill out the form below and we\'ll get back to you as soon as possible',
    helpTitle: 'Need Immediate Help?',
    helpDescription: 'Our customer support team is available 24/7 to assist you with any questions or concerns.',
    helpPhone: '+94 77 123 4567',
  }

  const mapContent = content?.map || {
    address: '123 Fashion St, Colombo, Sri Lanka',
    mapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31465.03767266622!2d80.00782707374916!3d9.669956936817975!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3afe5418ed6c1b2b%3A0x7915bb4278791116!2sNallur%20Kandaswamy%20Devasthanam!5e0!3m2!1sen!2slk!4v1763812771369!5m2!1sen!2slk',
    description: 'Visit us at our physical location. We\'re here to help you find the perfect outfit!',
  }

  const faqsContent = content?.faqs || {
    heading: 'Frequently Asked Questions',
    subheading: 'Quick answers to common questions',
    items: defaultFaqs,
  }

  const socialContent = content?.social || {
    heading: 'Follow Us on Social Media',
    description: 'Stay connected with us for the latest fashion trends, exclusive offers, and style inspiration',
  }

  const ctaContent = content?.cta || {
    heading: 'Still Have Questions?',
    description: 'Don\'t hesitate to reach out. Our friendly team is always ready to help you find exactly what you\'re looking for.',
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // In a real app, this would send the form data to your backend
      await new Promise((resolve) => setTimeout(resolve, 1000))
      toast.success('Message sent successfully! We\'ll get back to you soon.')
      setFormData({ name: '', email: '', subject: '', message: '' })
    } catch (error) {
      toast.error('Failed to send message. Please try again.')
    } finally {
      setIsLoading(false)
    }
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
          </motion.div>
        </div>
      </section>

      {/* Contact Methods Section */}
      <section className="py-16 bg-gray-50 dark:bg-gray-800 -mt-8">
        <div className="container mx-auto px-4">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {contactMethods.map((method: any, index: number) => {
              const isExternalLink = method.link && !method.link.startsWith('#') && !method.link.startsWith('mailto:') && !method.link.startsWith('tel:')
              return (
                <motion.a
                  key={index}
                  href={method.link}
                  {...(isExternalLink ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  variants={itemVariants}
                  className="group p-6 bg-white dark:bg-gray-900 rounded-2xl shadow-lg hover:shadow-xl transition-all border-2 border-transparent hover:border-primary-200 dark:hover:border-primary-800"
                >
                <div className={`w-14 h-14 ${method.color} ${method.hoverColor} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <method.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
                  {method.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {method.description}
                </p>
                <p className="text-sm font-medium text-primary-600 dark:text-primary-400">
                  {method.contact}
                </p>
              </motion.a>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* Contact Form and Map Section */}
      <section className="py-20 container mx-auto px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
              {formContent.heading}
            </h2>
            <div className="w-24 h-1 bg-primary-600 mx-auto mb-6" />
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              {formContent.subheading}
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 md:p-10 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Get in Touch</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">We typically respond within 24 hours</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold mb-2 text-gray-900 dark:text-white">
                    Your Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2 text-gray-900 dark:text-white">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2 text-gray-900 dark:text-white">
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                    placeholder="How can we help?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2 text-gray-900 dark:text-white">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="message"
                    required
                    value={formData.message}
                    onChange={handleChange}
                    rows={6}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all resize-none"
                    placeholder="Tell us more about your inquiry..."
                  />
                </div>

                <LoadingButton
                  type="submit"
                  isLoading={isLoading}
                  className="w-full px-6 py-4 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  {!isLoading && <Send className="w-5 h-5" />}
                  Send Message
                </LoadingButton>
              </form>
            </motion.div>

            {/* Map and Additional Info */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >
              {/* Map */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                      <MapPinIcon className="w-6 h-6 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">Visit Our Store</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Come see us in person</p>
                    </div>
                  </div>
                </div>
                <div className="w-full rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700" style={{ height: '400px', position: 'relative' }}>
                  <iframe
                    src={mapContent.mapUrl || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31465.03767266622!2d80.00782707374916!3d9.669956936817975!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3afe5418ed6c1b2b%3A0x7915bb4278791116!2sNallur%20Kandaswamy%20Devasthanam!5e0!3m2!1sen!2slk!4v1763812771369!5m2!1sen!2slk'}
                    width="100%"
                    height="100%"
                    style={{ border: 0, position: 'absolute', top: 0, left: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Shop Location Map"
                    aria-label="Google Maps showing shop location"
                  />
                </div>
                <div className="p-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {mapContent.description}
                  </p>
                  <a
                    href={mapContent.mapUrl || 'https://www.google.com/maps'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-sm font-semibold transition-colors"
                  >
                    Open in Google Maps
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Support Info */}
              <div className="bg-gradient-to-br from-primary-50 to-purple-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl shadow-xl p-6 border border-primary-200 dark:border-primary-800">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Headphones className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white mb-2">{formContent.helpTitle}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {formContent.helpDescription}
                    </p>
                    <a
                      href={`tel:${formContent.helpPhone.replace(/[^0-9+]/g, '')}`}
                      className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-sm font-semibold transition-colors"
                    >
                      Call Now: {formContent.helpPhone}
                      <PhoneIcon className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <div className="text-center mb-16">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-4">
                <HelpCircle className="w-8 h-8 text-primary-600 dark:text-primary-400" />
              </div>
              <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
                {faqsContent.heading}
              </h2>
              <div className="w-24 h-1 bg-primary-600 mx-auto mb-6" />
              <p className="text-lg text-gray-600 dark:text-gray-400">
                {faqsContent.subheading}
              </p>
            </div>

            <div className="space-y-4">
              {(faqsContent.items || []).map((faq: any, index: number) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-900 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700"
                >
                  <button
                    onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                    className="w-full p-6 text-left flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <span className="font-semibold text-gray-900 dark:text-white pr-4">
                      {faq.question}
                    </span>
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center transition-transform ${expandedFaq === index ? 'rotate-180' : ''}`}>
                      <ArrowRight className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                    </div>
                  </button>
                  {expandedFaq === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="px-6 pb-6 text-gray-600 dark:text-gray-400"
                    >
                      {faq.answer}
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4">
          <Testimonials />
        </div>
      </section>

      {/* Social Media Section */}
      <section className="py-20 container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto text-center"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
            {socialContent.heading}
          </h2>
          <div className="w-24 h-1 bg-primary-600 mx-auto mb-8" />
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-12 max-w-2xl mx-auto">
            {socialContent.description}
          </p>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="flex flex-wrap justify-center gap-6"
          >
            {socialLinks.map((social, index) => (
              <motion.a
                key={index}
                href={social.url}
                variants={itemVariants}
                target="_blank"
                rel="noopener noreferrer"
                className={`group w-16 h-16 ${social.color} rounded-xl flex items-center justify-center shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 hover:scale-110`}
              >
                <social.icon className="w-7 h-7 text-white" />
              </motion.a>
            ))}
          </motion.div>
        </motion.div>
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
              <a
                href="mailto:support@thenorthweave.com"
                className="group px-8 py-4 bg-white text-primary-600 rounded-lg font-semibold hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center gap-2"
              >
                <MailIcon className="w-5 h-5" />
                Email Us
              </a>
              <a
                href="tel:+94771234567"
                className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 rounded-lg font-semibold hover:bg-white/20 transition-all flex items-center gap-2"
              >
                <PhoneIcon className="w-5 h-5" />
                Call Us
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
