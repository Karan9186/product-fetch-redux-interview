'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { useAppDispatch } from '@/hooks'
import { addToCart } from '@/store/slices/cartSlice'
import { Button } from '@/components/ui/button'
import { Product } from '@/store/slices/productsSlice'
import { ShoppingCart, Heart, Star } from 'lucide-react'
import toast from 'react-hot-toast'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch()
  const [isHovered, setIsHovered] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [cartAnimation, setCartAnimation] = useState(false)

  const handleAddToCart = () => {
    dispatch(addToCart(product))
    setCartAnimation(true)
    setTimeout(() => setCartAnimation(false), 1000)
  }

  const toggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsWishlisted(!isWishlisted)
    
    // Get existing liked products from localStorage
    const existingLikedProducts = JSON.parse(localStorage.getItem('likedProducts') || '[]')
    
    if (!isWishlisted) {
      // Add product to liked products
      const updatedLikedProducts = [...existingLikedProducts, product]
      localStorage.setItem('likedProducts', JSON.stringify(updatedLikedProducts))
      toast.success(`${product.title} added to wishlist!`)
    } else {
      // Remove product from liked products
      const updatedLikedProducts = existingLikedProducts.filter((p: any) => p.id !== product.id)
      localStorage.setItem('likedProducts', JSON.stringify(updatedLikedProducts))
      toast.error(`${product.title} removed from wishlist`)
    }
  }

  const discountPrice = product.discountPercentage > 0 
    ? (product.price / (1 - product.discountPercentage / 100)).toFixed(2)
    : null

  return (
    <div 
      className="bg-white rounded-lg shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative">
        <div className="relative h-48 w-full bg-gray-100">
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            className="object-contain p-4"
          />
          
          {/* Wishlist Button */}
          <button 
            className={`absolute top-2 right-2 p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-all duration-300 ${
              isWishlisted ? 'bg-red-500' : 'bg-white'
            }`}
            onClick={toggleWishlist}
          >
            <Heart 
              className={`h-4 w-4 transition-colors duration-300 ${
                isWishlisted ? 'fill-current text-white' : 'text-gray-600'
              }`} 
            />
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
            <Star className="h-3 w-3 fill-current" />
            <span className="ml-1 font-medium">{product.rating}</span>
          </div>
        </div>
        
        {/* Price */}
        <div className="flex items-center space-x-2 mb-3">
          <span className="text-lg font-bold text-gray-900">
            ₹{Math.round(product.price * 83)} {/* Convert to INR */}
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
          
          {/* Exchange Offer */}
          <span className="text-xs text-blue-600 font-medium">
            Exchange Available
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
