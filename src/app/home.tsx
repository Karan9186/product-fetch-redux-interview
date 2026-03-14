'use client'

import React, { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { fetchProducts, fetchCategories } from '@/store/slices/productsSlice'
import { checkAuth } from '@/store/slices/authSlice'
import { ProductCard } from '@/components/ProductCard'
import { CategoryFilter } from '@/components/CategoryFilter'
import { Pagination } from '@/components/Pagination'
import { Navigation } from '@/components/Navigation'

export default function HomePage() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const { 
    filteredProducts, 
    isLoading, 
    error, 
    currentPage, 
    itemsPerPage 
  } = useAppSelector((state: any) => state.products)
  const { isAuthenticated } = useAppSelector((state: any) => state.auth)

  useEffect(() => {
    dispatch(checkAuth())
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    
    dispatch(fetchProducts({ page: 1, limit: 12 }))
    dispatch(fetchCategories())
  }, [dispatch, isAuthenticated, router])

  const getPaginatedProducts = () => {
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    return filteredProducts.slice(startIndex, endIndex)
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Our Products
        </h1>

        <CategoryFilter />

        {isLoading && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading products...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-8">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {!isLoading && !error && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {getPaginatedProducts().map((product :any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-600">No products found.</p>
              </div>
            )}

            <Pagination />
          </>
        )}
      </main>
    </div>
  )
}
