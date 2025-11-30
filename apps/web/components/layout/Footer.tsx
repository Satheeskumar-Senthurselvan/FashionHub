'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Facebook, Instagram, Twitter, Youtube } from 'lucide-react'
import { api } from '@clothing-shop/utils'

export default function Footer() {
  const [socialMedia, setSocialMedia] = useState({
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    twitter: 'https://twitter.com',
    youtube: 'https://youtube.com',
  })

  useEffect(() => {
    fetchSocialMedia()
  }, [])

  const fetchSocialMedia = async () => {
    try {
      const response = await api.get('/content/site-settings')
      if (response.data?.data?.socialMedia) {
        const sm = response.data.data.socialMedia
        setSocialMedia({
          facebook: sm.facebook || 'https://facebook.com',
          instagram: sm.instagram || 'https://instagram.com',
          twitter: sm.twitter || 'https://twitter.com',
          youtube: sm.youtube || 'https://youtube.com',
        })
      }
    } catch (error: any) {
      // Silently handle errors, use defaults
      if (error.response?.status !== 404) {
        console.error('Error fetching social media:', error)
      }
    }
  }
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-white text-lg font-semibold mb-4">FashionHub</h3>
            <p className="text-sm">
              Your one-stop destination for modern fashion and style. Discover the latest trends
              and express your unique personality.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  Products
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-white text-lg font-semibold mb-4">Customer Service</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/shipping" className="hover:text-white transition-colors">
                  Shipping Info
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-white transition-colors">
                  Returns
                </Link>
              </li>
              <li>
                <Link href="/contact#faq" className="hover:text-white transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="text-white text-lg font-semibold mb-4">Follow Us</h3>
            <div className="flex space-x-4">
              {socialMedia.facebook && (
                <a
                  href={socialMedia.facebook.startsWith('http') ? socialMedia.facebook : `https://${socialMedia.facebook}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook size={24} />
                </a>
              )}
              {socialMedia.instagram && (
                <a
                  href={socialMedia.instagram.startsWith('http') ? socialMedia.instagram : `https://${socialMedia.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram size={24} />
                </a>
              )}
              {socialMedia.twitter && (
                <a
                  href={socialMedia.twitter.startsWith('http') ? socialMedia.twitter : `https://${socialMedia.twitter}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                  aria-label="Twitter"
                >
                  <Twitter size={24} />
                </a>
              )}
              {socialMedia.youtube && (
                <a
                  href={socialMedia.youtube.startsWith('http') ? socialMedia.youtube : `https://${socialMedia.youtube}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                  aria-label="YouTube"
                >
                  <Youtube size={24} />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} FashionHub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

