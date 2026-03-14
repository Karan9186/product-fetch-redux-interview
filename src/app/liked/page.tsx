'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { checkAuth } from '@/store/slices/authSlice'
import { logoutUser } from '@/store/slices/authSlice'
import { addToCart } from '@/store/slices/cartSlice'
import { ProductCard } from '@/components/ProductCard'
import { Search, ShoppingCart, User, Heart } from 'lucide-react'
import toast from 'react-hot-toast'
import { CommonNavbar } from '@/components/CommonNavbar'

interface LikedProduct {
  id: number
  title: string
  description: string
  price: number
  discountPercentage: number
  rating: number
  stock: number
  brand: string
  category: string
  thumbnail: string
  images: string[]
}

export default function LikedProductsPage() {
  const [likedProducts, setLikedProducts] = useState<LikedProduct[]>([])
  const [cartAnimation, setCartAnimation] = useState(false)
  
  const dispatch = useAppDispatch()
  const router = useRouter()
  const { isAuthenticated, user } = useAppSelector((state: any) => state.auth)
  const { items: cartItems } = useAppSelector((state: any) => state.cart)

  useEffect(() => {
    dispatch(checkAuth())
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    
    // Load liked products from localStorage
    const savedLikedProducts = localStorage.getItem('likedProducts')
    if (savedLikedProducts) {
      setLikedProducts(JSON.parse(savedLikedProducts))
    }
  }, [dispatch, isAuthenticated, router])

  const handleAddToCart = (product: LikedProduct) => {
    dispatch(addToCart(product))
    setCartAnimation(true)
    setTimeout(() => setCartAnimation(false), 1000)
    toast.success(`${product.title} added to cart!`)
  }

  const handleRemoveFromLiked = (productId: number) => {
    const updatedProducts = likedProducts.filter(product => product.id !== productId)
    setLikedProducts(updatedProducts)
    localStorage.setItem('likedProducts', JSON.stringify(updatedProducts))
    toast.error('Product removed from liked items')
  }

  const handleLogout = () => {
    dispatch(logoutUser())
    router.push('/login')
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <CommonNavbar currentPage="liked" />
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-red-600 to-pink-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Your Liked Products</h1>
              <p className="text-xl mb-4">
                {likedProducts.length > 0 
                  ? `You have ${likedProducts.length} liked product${likedProducts.length > 1 ? 's' : ''}`
                  : 'You haven\'t liked any products yet'
                }
              </p>
              {likedProducts.length > 0 && (
                <button 
                  onClick={() => router.push('/')}
                  className="bg-white text-red-600 px-6 py-2 rounded-md font-semibold hover:bg-gray-100"
                >
                  Continue Shopping
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {likedProducts.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              No liked products yet
            </h2>
            <p className="text-gray-600 mb-8">
              Start exploring and add products to your wishlist!
            </p>
            <button 
              onClick={() => router.push('/')}
              className="bg-blue-600 text-white px-6 py-2 rounded-md font-semibold hover:bg-blue-700"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {likedProducts.map((product, index) => (
              <LikedProductCard 
                key={`${product.id}-${index}`} 
                product={product} 
                onAddToCart={handleAddToCart}
                onRemoveFromLiked={handleRemoveFromLiked}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// Liked Product Card Component
interface LikedProductCardProps {
  product: LikedProduct
  onAddToCart: (product: LikedProduct) => void
  onRemoveFromLiked: (productId: number) => void
}

function LikedProductCard({ product, onAddToCart, onRemoveFromLiked }: LikedProductCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [cartAnimation, setCartAnimation] = useState(false)

  const handleAddToCart = () => {
    onAddToCart(product)
    setCartAnimation(true)
    setTimeout(() => setCartAnimation(false), 1000)
  }

  const discountPrice = product.discountPercentage > 0 
    ? (product.price / (1 - product.discountPercentage / 100)).toFixed(2)
    : null

  return (
    <div 
      className="bg-white rounded-lg shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative">
        <div className="relative h-48 w-full bg-gray-100">
          <img
            src={product.thumbnail}
            alt={product.title}
            className="object-contain p-4 w-full h-full"
          />
          
          {/* Remove from Liked Button */}
          <button 
            className="absolute top-2 right-2 p-2 bg-red-500 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-all duration-300"
            onClick={() => onRemoveFromLiked(product.id)}
          >
            <Heart className="h-4 w-4 fill-current text-white" />
          </button>
        </div>
        
        {/* Discount Badge */}
        {product.discountPercentage > 0 && (
          <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded-md text-xs font-bold">
            {product.discountPercentage}% OFF
          </div>
        )}
        
        {/* Quick Actions on Hover */}
        {isHovered && (
          <div className="absolute bottom-0 left-0 right-0 bg-blue-600 text-white p-2 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <div className="flex justify-center space-x-2">
              <button 
                onClick={(e) => {
                  e.stopPropagation()
                  handleAddToCart()
                }}
                className={`bg-white text-blue-600 px-3 py-1 rounded text-sm font-medium hover:bg-blue-50 transition-colors ${
                  cartAnimation ? 'animate-bounce' : ''
                }`}
              >
                <ShoppingCart className="h-4 w-4 inline mr-1" />
                {cartAnimation ? 'Added!' : 'Add to Cart'}
              </button>
            </div>
          </div>
        )}
      </div>
      
      <div className="p-4">
        {/* Product Title */}
        <h3 className="text-sm font-medium text-gray-800 mb-2 line-clamp-2 h-10 group-hover:text-blue-600 transition-colors">
          {product.title}
        </h3>
        
        {/* Brand */}
        <p className="text-xs text-gray-500 mb-2 capitalize">{product.brand}</p>
        
        {/* Rating */}
        <div className="flex items-center mb-2">
          <div className="flex items-center bg-green-500 text-white px-1 rounded text-xs">
            <span className="ml-1 font-medium">{product.rating}</span>
          </div>
        </div>
        
        {/* Price */}
        <div className="flex items-center space-x-2 mb-3">
          <span className="text-lg font-bold text-gray-900">
            ₹{Math.round(product.price * 83)}
          </span>
          {discountPrice && (
            <>
              <span className="text-sm text-gray-500 line-through">
                ₹{Math.round(parseFloat(discountPrice) * 83)}
              </span>
              <span className="text-xs text-green-600 font-medium">
                {Math.round(product.discountPercentage)}% off
              </span>
            </>
          )}
        </div>
        
        {/* Stock Status */}
        <div className="flex items-center justify-between">
          <span className={`text-xs ${product.stock > 10 ? 'text-green-600' : 'text-orange-600'} font-medium`}>
            {product.stock > 10 ? 'In Stock' : `Only ${product.stock} left`}
          </span>
          
          {/* Liked Badge */}
          <span className="text-xs text-red-600 font-medium">
            ❤️ Liked
          </span>
        </div>
        
        {/* Additional Info */}
        <div className="mt-2 pt-2 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Free Delivery</span>
            <span>Cash on Delivery</span>
          </div>
        </div>
      </div>
    </div>
  )
}
