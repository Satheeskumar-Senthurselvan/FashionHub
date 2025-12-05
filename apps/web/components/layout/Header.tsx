'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useCartStore } from '@clothing-shop/utils'
import { useAuthStore } from '@clothing-shop/utils'
import { ShoppingCart, User, Menu, X, Search, Moon, Sun, LogOut, LogIn } from 'lucide-react'
import SearchAutocomplete from '@/components/products/SearchAutocomplete'
import { useTheme } from 'next-themes'
import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import CartModal from '@/components/cart/CartModal'

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [isAuth, setIsAuth] = useState(false)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()
  const pathname = usePathname()
  
  useEffect(() => {
    const cartStore = useCartStore.getState()
    const authStore = useAuthStore.getState()
    setCartCount(cartStore.getItemCount())
    setIsAuth(authStore.isAuthenticated())
    setUser(authStore.user)
    
    // Subscribe to store changes
    const unsubscribeCart = useCartStore.subscribe((state) => {
      setCartCount(state.getItemCount())
    })
    const unsubscribeAuth = useAuthStore.subscribe((state) => {
      setIsAuth(state.isAuthenticated())
      setUser(state.user)
    })
    
    return () => {
      unsubscribeCart()
      unsubscribeAuth()
    }
  }, [])
  
  const handleLogout = () => {
    const authStore = useAuthStore.getState()
    authStore.logout()
    router.push('/')
    window.location.reload() // Refresh to clear any cached state
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
      <div className="container mx-auto px-4">
        {/* Top Row - Only Website Name (Centered) */}
        <div className="flex items-center justify-center h-16">
          <Link href="/" className="text-2xl font-semibold text-primary-600 tracking-wide">
            The North Weave
          </Link>
        </div>

        {/* Second Row - Search, Navigation, Icons (Smaller Height) */}
        <div className="flex items-center justify-between py-2 border-t border-gray-200 dark:border-gray-800">
          {/* Left Side - Search Bar */}
          <div className="hidden md:flex items-center w-48">
            <SearchAutocomplete />
          </div>

          {/* Center - Navigation Links */}
          <nav className="hidden md:flex items-center justify-center space-x-6 flex-1">
            <Link 
              href="/" 
              className={`text-base transition-colors ${
                pathname === '/' 
                  ? 'text-gray-900 dark:text-white font-medium border-b-2 border-gray-900 dark:border-white pb-1' 
                  : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Home
            </Link>
            <Link 
              href="/products" 
              className={`text-base transition-colors ${
                pathname?.startsWith('/products') 
                  ? 'text-gray-900 dark:text-white font-medium border-b-2 border-gray-900 dark:border-white pb-1' 
                  : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Products
            </Link>
            <Link 
              href="/blog" 
              className={`text-base transition-colors ${
                pathname?.startsWith('/blog') 
                  ? 'text-gray-900 dark:text-white font-medium border-b-2 border-gray-900 dark:border-white pb-1' 
                  : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Blog
            </Link>
            <Link 
              href="/about" 
              className={`text-base transition-colors ${
                pathname === '/about' 
                  ? 'text-gray-900 dark:text-white font-medium border-b-2 border-gray-900 dark:border-white pb-1' 
                  : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              About
            </Link>
            <Link 
              href="/contact" 
              className={`text-base transition-colors ${
                pathname === '/contact' 
                  ? 'text-gray-900 dark:text-white font-medium border-b-2 border-gray-900 dark:border-white pb-1' 
                  : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Mobile - Center Logo Spacer */}
          <div className="md:hidden flex-1"></div>

          {/* Right Side - Cart, Login, Theme */}
          <div className="flex items-center space-x-3">
            {/* Cart Icon */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors rounded"
              aria-label="Shopping Cart"
            >
              <ShoppingCart size={20} className="text-gray-700 dark:text-gray-300" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Login/User Icon */}
            {isAuth ? (
              <Link
                href="/account"
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors rounded"
                title="My Account"
              >
                <User size={20} className="text-gray-700 dark:text-gray-300" />
              </Link>
            ) : (
              <Link
                href="/login"
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors rounded"
                title="Login"
                aria-label="Login"
              >
                <LogIn size={20} className="text-gray-700 dark:text-gray-300" />
              </Link>
            )}

            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors rounded"
              aria-label="Toggle theme"
              suppressHydrationWarning
            >
              {mounted ? (theme === 'dark' ? <Sun size={20} className="text-gray-700 dark:text-gray-300" /> : <Moon size={20} className="text-gray-700 dark:text-gray-300" />) : <Moon size={20} className="text-gray-700 dark:text-gray-300" />}
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors rounded"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <nav className="md:hidden py-4 border-t border-gray-200 dark:border-gray-800">
            {/* Mobile Search */}
            <div className="px-4 mb-4">
              <SearchAutocomplete onClose={() => setIsMenuOpen(false)} />
            </div>
            <div className="flex flex-col space-y-2">
              <Link
                href="/"
                className={`px-4 py-2 rounded-lg transition-colors ${
                  pathname === '/' 
                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-medium' 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                href="/products"
                className={`px-4 py-2 rounded-lg transition-colors ${
                  pathname?.startsWith('/products') 
                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-medium' 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Products
              </Link>
              <Link
                href="/blog"
                className={`px-4 py-2 rounded-lg transition-colors ${
                  pathname?.startsWith('/blog') 
                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-medium' 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Blog
              </Link>
              <Link
                href="/about"
                className={`px-4 py-2 rounded-lg transition-colors ${
                  pathname === '/about' 
                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-medium' 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                About
              </Link>
              <Link
                href="/contact"
                className={`px-4 py-2 rounded-lg transition-colors ${
                  pathname === '/contact' 
                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-medium' 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Contact
              </Link>
            </div>
          </nav>
        )}
      </div>

      <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </header>
  )
}

