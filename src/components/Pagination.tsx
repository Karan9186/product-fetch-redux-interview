'use client'

import React from 'react'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { setPage, fetchProductsByPage, fetchProductsByCategory } from '@/store/slices/productsSlice'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Pagination() {
  const dispatch = useAppDispatch()
  const { currentPage, totalPages, itemsPerPage, selectedCategory } = useAppSelector((state: any) => state.products)

  const handlePageChange = (page: number) => {
    dispatch(setPage(page))
    
    // Fetch products based on whether a category is selected
    if (selectedCategory) {
      dispatch(fetchProductsByCategory({ category: selectedCategory, page, limit: itemsPerPage }))
    } else {
      dispatch(fetchProductsByPage({ page, limit: itemsPerPage }))
    }
  }

  const getVisiblePages = () => {
    const pages = []
    const start = Math.max(1, currentPage - 2)
    const end = Math.min(totalPages, start + 4)
    
    for (let i = start; i <= end; i++) {
      pages.push(i)
    }
    
    return pages
  }

  if (totalPages <= 1) return null

  return (
    <div className="flex items-center justify-center space-x-2 mt-8">
      <Button
        variant="outline"
        size="icon"
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {getVisiblePages().map((page) => (
        <Button
          key={page}
          variant={currentPage === page ? "default" : "outline"}
          onClick={() => handlePageChange(page)}
        >
          {page}
        </Button>
      ))}

      <Button
        variant="outline"
        size="icon"
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
}
