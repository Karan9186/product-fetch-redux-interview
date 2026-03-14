'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { logoutUser } from '@/store/slices/authSlice'
import { setSearchQuery } from '@/store/slices/productsSlice'
import { Search, ShoppingCart, User, Heart } from 'lucide-react'

interface CommonNavbarProps {
  currentPage?: string
}

export function CommonNavbar({ currentPage }: CommonNavbarProps) {
  const [cartAnimation, setCartAnimation] = useState(false)
  const [likedProductsCount, setLikedProductsCount] = useState(0)
  const [searchQuery, setSearchQueryLocal] = useState('')
  
  const dispatch = useAppDispatch()
  const router = useRouter()
  const { isAuthenticated, user } = useAppSelector((state: any) => state.auth)
  const { items: cartItems } = useAppSelector((state: any) => state.cart)
  const { filteredProducts } = useAppSelector((state: any) => state.products)

  useEffect(() => {
    // Update liked products count from localStorage
    const updateLikedCount = () => {
      const likedProducts = JSON.parse(localStorage.getItem('likedProducts') || '[]')
      setLikedProductsCount(likedProducts.length)
    }
    
    updateLikedCount()
    
    // Listen for storage changes
    const handleStorageChange = () => updateLikedCount()
    window.addEventListener('storage', handleStorageChange)
    
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  const handleLogout = () => {
    dispatch(logoutUser())
    router.push('/login')
  }

  const handleSearch = (query: string) => {
    setSearchQueryLocal(query)
    dispatch(setSearchQuery(query))
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Navigate to home page with search query if not already there
    if (currentPage !== 'home') {
      router.push('/')
    }
  }

  const getNavbarTitle = () => {
    switch (currentPage) {
      case 'liked':
        return {
          title: 'Your Liked Products',
          subtitle: 'Wishlist items you love'
        }
      case 'checkout':
        return {
          title: 'Shopping Cart',
          subtitle: 'Review your cart items'
        }
      default:
        return {
          title: 'ShopKart',
          subtitle: 'Your favorite shopping destination'
        }
    }
  }

  const { title, subtitle } = getNavbarTitle()

  return (
    <div className="bg-white shadow-sm border-b sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-blue-600 font-bold text-xl">
            <ShoppingCart className="h-8 w-8" />
            <span>{title}</span>
          </div>
          
          <div className="flex-1 max-w-2xl">
            <form onSubmit={handleSearchSubmit}>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search for products, brands and more"
                  className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 text-gray-900 placeholder-gray-400"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
            </form>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-gray-700">
              <User className="h-5 w-5" />
              <span>{user?.firstName || 'Profile'}</span>
            </div>
            
            <div className="relative">
              <button 
                onClick={() => router.push('/checkout')}
                className="flex items-center space-x-1 text-gray-700 hover:text-blue-600"
              >
                <ShoppingCart className={`h-5 w-5 ${cartAnimation ? 'animate-pulse' : ''}`} />
                <span>Cart</span>
                {cartItems.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full h-5 w-5 flex items-center justify-center text-xs">
                    {cartItems.length}
                  </span>
                )}
              </button>
            </div>
            
            <button 
              onClick={() => router.push('/liked')}
              className="flex items-center space-x-1 text-red-500 hover:text-red-600 relative"
            >
              <Heart className="h-5 w-5" />
              <span>Liked</span>
              {likedProductsCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full h-5 w-5 flex items-center justify-center text-xs">
                  {likedProductsCount}
                </span>
              )}
            </button>
            
            <button 
              onClick={handleLogout}
              className="text-gray-500 hover:text-gray-700"
              title="Logout"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
