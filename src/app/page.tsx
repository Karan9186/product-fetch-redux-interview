'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { fetchProductsByCategory, fetchCategories, setSearchQuery, setSortOrder, loadMoreProducts, setCategory } from '@/store/slices/productsSlice'
import { checkAuth } from '@/store/slices/authSlice'
import { ProductCard } from '@/components/ProductCard'
import { CommonNavbar } from '@/components/CommonNavbar'
import { logoutUser } from '@/store/slices/authSlice'
import { Menu } from 'lucide-react'

export default function HomePage() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const { 
    filteredProducts, 
    isLoading, 
    error, 
    currentPage, 
    totalItems,
    itemsPerPage,
    hasMore,
    isLoadingMore,
    selectedCategory,
    categories,
    searchQuery,
    sortOrder
  } = useAppSelector((state: any) => state.products)
  const { isAuthenticated, user } = useAppSelector((state: any) => state.auth)

  useEffect(() => {
    dispatch(checkAuth())
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    
    dispatch(fetchProductsByCategory({ page: 1, limit: itemsPerPage }))
    dispatch(fetchCategories())
  }, [dispatch, isAuthenticated, router, itemsPerPage])

  const handleCategoryChange = (category: string | null) => {
  dispatch(setCategory(category))
  dispatch(fetchProductsByCategory({ category: category || undefined, page: 1, limit: itemsPerPage }))
}

  const handleSearch = (query: string) => {
    dispatch(setSearchQuery(query))
  }

  const handleSort = (order: string) => {
    dispatch(setSortOrder(order))
  }

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore) {
      dispatch(loadMoreProducts())
    }
  }

  const handleLogout = () => {
    dispatch(logoutUser())
    router.push('/login')
  }

  // Infinite scroll handler
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 100 &&
        !isLoadingMore && hasMore
      ) {
        handleLoadMore()
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isLoadingMore, hasMore, itemsPerPage])

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <CommonNavbar />
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">Big Shopping Days Are Here!</h1>
          <p className="text-xl mb-4">Get 50% off on selected items</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar Categories */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">Categories</h3>
                <Menu className="h-5 w-5 text-gray-600" />
              </div>
              
              <div className="space-y-2">
                <button
                  onClick={() => handleCategoryChange(null)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                    !selectedCategory
                      ? 'bg-blue-50 text-blue-600 font-medium'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  All Categories
                </button>
                
                {categories.map((category: any) => (
                  <button
                    key={category.slug}
                    onClick={() => handleCategoryChange(category.slug)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm capitalize transition-colors ${
                      selectedCategory === category.slug
                        ? 'bg-blue-50 text-blue-600 font-medium'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Category Header */}
            <div className="bg-white rounded-lg shadow-md p-4 mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">
                    {selectedCategory ? `${selectedCategory} Products` : 'All Products'}
                  </h2>
                  <p className="text-sm text-gray-600">
                    Showing {filteredProducts.length} products
                  </p>
                </div>
                
                <div className="flex items-center space-x-4">
                  <select 
                    className="border border-gray-300 text-black rounded-md px-3 py-1 text-sm focus:outline-none focus:border-blue-500"
                    value={sortOrder}
                    onChange={(e) => handleSort(e.target.value)}
                  >
                    <option value="relevance">Sort by: Relevance</option>
                    <option value="price-low-high">Price: Low to High</option>
                    <option value="price-high-low">Price: High to Low</option>
                    <option value="newest">Newest First</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading amazing deals...</p>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="text-center py-12">
                <p className="text-red-600">{error}</p>
                <button 
                  onClick={() => dispatch(fetchProductsByCategory({ page: 1, limit: itemsPerPage }))}
                  className="mt-4 text-blue-600 hover:underline"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Products Grid */}
            {!isLoading && !error && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {filteredProducts.map((product: any, index: number) => (
                    <ProductCard key={`${product.id}-${index}`} product={product} />
                  ))}
                </div>

                {filteredProducts.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-gray-600">No products found.</p>
                  </div>
                )}

                {/* Load More Button */}
                {hasMore && (
                  <div className="text-center py-8">
                    <button
                      onClick={handleLoadMore}
                      disabled={isLoadingMore}
                      className="bg-blue-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-blue-700 disabled:opacity-50"
                    >
                      {isLoadingMore ? (
                        <span className="flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent border-r-transparent border-b-transparent"></div>
                          <span className="ml-2">Loading more products...</span>
                        </span>
                      ) : (
                        'Load More Products'
                      )}
                    </button>
                  </div>
                )}

                {!hasMore && filteredProducts.length > 0 && (
                  <div className="text-center py-8 text-gray-600">
                    <p>You've reached the end!</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
