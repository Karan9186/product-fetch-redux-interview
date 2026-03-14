'use client'

import React from 'react'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { setCategory, fetchProductsByCategory } from '@/store/slices/productsSlice'

export function CategoryFilter() {
  const dispatch = useAppDispatch()
  const { categories, selectedCategory, itemsPerPage } = useAppSelector((state: any) => state.products)

  const handleCategoryChange = (category: string | null) => {
    dispatch(setCategory(category))
    dispatch(fetchProductsByCategory({ category: category || undefined, page: 1, limit: itemsPerPage }))
  }

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      <button
        onClick={() => handleCategoryChange(null)}
        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
          selectedCategory === null
            ? 'bg-blue-600 text-white'
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        }`}
      >
        All Categories
      </button>
      
      {categories.map((category: any) => (
        <button
          key={category.slug}
          onClick={() => handleCategoryChange(category.slug)}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors capitalize ${
            selectedCategory === category.slug
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {category.name}
        </button>
      ))}
    </div>
  )
}
