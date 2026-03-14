import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'

export interface Product {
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

interface Category {
  slug: string
  name: string
  url: string
}

interface ProductsState {
  products: Product[]
  categories: Category[]
  filteredProducts: Product[]
  searchResults: Product[]
  selectedCategory: string | null
  currentPage: number
  totalPages: number
  itemsPerPage: number
  isLoading: boolean
  error: string | null
  searchQuery: string
  sortOrder: string
  hasMore: boolean
  isLoadingMore: boolean
}

const initialState: ProductsState = {
  products: [],
  categories: [],
  filteredProducts: [],
  searchResults: [],
  selectedCategory: null,
  currentPage: 1,
  totalPages: 1,
  itemsPerPage: 12,
  isLoading: false,
  error: null,
  searchQuery: '',
  sortOrder: 'relevance',
  hasMore: true,
  isLoadingMore: false,
}

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ page = 1, limit = 12 }: { page?: number; limit?: number } = {}) => {
    try {
      const skip = (page - 1) * limit
      const response = await fetch(`https://dummyjson.com/products?limit=${limit}&skip=${skip}`)
      const data = await response.json()
      
      return data
    } catch (error) {
      throw error
    }
  }
)

export const loadMoreProducts = createAsyncThunk(
  'products/loadMoreProducts',
  async (_, { getState }) => {
    try {
      const state = getState() as { products: ProductsState }
      const { currentPage, itemsPerPage, products, filteredProducts, selectedCategory } = state.products
      const nextPage = currentPage + 1
      const skip = nextPage * itemsPerPage
      
      let url = `https://dummyjson.com/products?limit=${itemsPerPage}&skip=${skip}`
      
      // Use category filter if selected
      if (selectedCategory) {
        url = `https://dummyjson.com/products/category/${selectedCategory}?limit=${itemsPerPage}&skip=${skip}`
      }
      
      const response = await fetch(url)
      const data = await response.json()
      
      return { 
        products: data.products,
        hasMore: data.total > (nextPage * itemsPerPage),
        total: data.total
      }
    } catch (error) {
      throw error
    }
  }
)

export const fetchProductsByPage = createAsyncThunk(
  'products/fetchProductsByPage',
  async ({ page, limit = 12 }: { page: number; limit?: number }) => {
    try {
      const skip = (page - 1) * limit
      const response = await fetch(`https://dummyjson.com/products?limit=${limit}&skip=${skip}`)
      const data = await response.json()
      return data
    } catch (error) {
      throw error
    }
  }
)

export const fetchProductsByCategory = createAsyncThunk(
  'products/fetchProductsByCategory',
  async ({ category, page = 1, limit = 12 }: { category?: string; page?: number; limit?: number }) => {
    try {
      const skip = (page - 1) * limit
      let url = `https://dummyjson.com/products?limit=${limit}&skip=${skip}`
      
      if (category) {
        url = `https://dummyjson.com/products/category/${category}?limit=${limit}&skip=${skip}`
      }
      
      const response = await fetch(url)
      const data = await response.json()
      
      return data
    } catch (error) {
      throw error
    }
  }
)

export const fetchCategories = createAsyncThunk('products/fetchCategories', async () => {
  try {
    const response = await fetch('https://dummyjson.com/products/categories')
    const data = await response.json()
    return data
  } catch (error) {
    throw error
  }
})

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setCategory: (state, action: PayloadAction<string | null>) => {
      state.selectedCategory = action.payload
      state.currentPage = 1
      
      // Note: The actual filtering and data fetching will be handled by the component
      // This just updates the state, the component will trigger the fetch
      
      state.totalPages = Math.ceil(state.filteredProducts.length / state.itemsPerPage)
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload
      if (action.payload.trim()) {
        state.searchResults = state.products.filter(product =>
          product && product.title && product.title.toLowerCase().includes(action.payload.toLowerCase()) ||
          product && product.description && product.description.toLowerCase().includes(action.payload.toLowerCase()) ||
          product && product.brand && product.brand.toLowerCase().includes(action.payload.toLowerCase()) ||
          product && product.category && product.category.toLowerCase().includes(action.payload.toLowerCase())
        )
        state.filteredProducts = state.searchResults
      } else {
        state.searchResults = []
        state.filteredProducts = state.products
      }
      state.currentPage = 1
    },
    setSortOrder: (state, action: PayloadAction<string>) => {
      state.sortOrder = action.payload
      let sorted = [...state.filteredProducts]
      
      switch (action.payload) {
        case 'price-low-high':
          sorted.sort((a, b) => a.price - b.price)
          break
        case 'price-high-low':
          sorted.sort((a, b) => b.price - a.price)
          break
        case 'newest':
          sorted.sort((a, b) => b.id - a.id)
          break
        case 'relevance':
        default:
          // Keep original order
          break
      }
      
      state.filteredProducts = sorted
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false
        state.products = action.payload.products
        state.filteredProducts = action.payload.products
        state.totalPages = Math.ceil(action.payload.total / state.itemsPerPage)
        state.error = null
        state.hasMore = action.payload.total > state.itemsPerPage
        state.isLoadingMore = false
      })
      .addCase(loadMoreProducts.pending, (state) => {
        state.isLoadingMore = true
        state.error = null
      })
      .addCase(loadMoreProducts.fulfilled, (state, action) => {
        state.isLoadingMore = false
        state.isLoading = false
        
        // Filter out duplicates and append new products
        const existingIds = new Set(state.products.map(p => p.id))
        const newProducts = action.payload.products.filter((p: any) => !existingIds.has(p.id))
        
        state.products = [...state.products, ...newProducts]
        state.filteredProducts = [...state.filteredProducts, ...newProducts]
        state.hasMore = action.payload.hasMore
        state.totalPages = Math.ceil(action.payload.total / state.itemsPerPage)
        state.currentPage = state.currentPage + 1 // Increment page number
        state.error = null
      })
      .addCase(loadMoreProducts.rejected, (state, action) => {
        state.isLoadingMore = false
        state.error = 'Failed to load more products'
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false
        state.error = 'Failed to fetch products'
      })
      .addCase(fetchProductsByPage.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchProductsByPage.fulfilled, (state, action) => {
        state.isLoading = false
        state.products = action.payload.products
        state.filteredProducts = action.payload.products
        state.totalPages = Math.ceil(action.payload.total / state.itemsPerPage)
        state.error = null
      })
      .addCase(fetchProductsByPage.rejected, (state, action) => {
        state.isLoading = false
        state.error = 'Failed to fetch products for page'
      })
      .addCase(fetchProductsByCategory.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchProductsByCategory.fulfilled, (state, action) => {
        state.isLoading = false
        state.products = action.payload.products
        state.filteredProducts = action.payload.products
        state.totalPages = Math.ceil(action.payload.total / state.itemsPerPage)
        state.error = null
        state.hasMore = action.payload.total > state.itemsPerPage
        state.currentPage = 1 // Reset to page 1
        state.isLoadingMore = false
      })
      .addCase(fetchProductsByCategory.rejected, (state, action) => {
        state.isLoading = false
        state.error = 'Failed to fetch products by category'
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload
      })
      .addCase(fetchCategories.rejected, (state) => {
        state.error = 'Failed to fetch categories'
      })
  },
})

export const { setCategory, setPage, setSearchQuery, setSortOrder, clearError: clearProductsError } = productsSlice.actions
export default productsSlice.reducer
