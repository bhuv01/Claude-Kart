import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, Filter, X } from 'lucide-react'
import api from '../hooks/useApi'
import ProductCard from '../components/ProductCard'

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const [featured, setFeatured] = useState(searchParams.get('featured') === 'true')

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/products/categories').then(r => r.data),
  })

  const { data, isLoading } = useQuery({
    queryKey: ['products', { search, category, featured }],
    queryFn: () => {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (category) params.set('category', category)
      if (featured) params.set('featured', 'true')
      params.set('limit', '24')
      return api.get(`/products?${params}`).then(r => r.data)
    },
  })

  const clearFilters = () => {
    setSearch('')
    setCategory('')
    setFeatured(false)
    setSearchParams({})
  }

  const hasFilters = search || category || featured

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl text-ink-50 mb-2">All Products</h1>
        <p className="text-ink-400">
          {data?.total !== undefined ? `${data.total} products available` : 'Browse our collection'}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>

        {/* Category */}
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input-field sm:w-48 bg-ink-800"
        >
          <option value="">All Categories</option>
          {categoriesData?.categories?.map(cat => (
            <option key={cat.id} value={cat.slug}>{cat.name}</option>
          ))}
        </select>

        {/* Featured toggle */}
        <button
          onClick={() => setFeatured(!featured)}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl border font-medium text-sm transition-all ${
            featured
              ? 'bg-accent/15 border-accent text-accent'
              : 'bg-ink-800 border-ink-600 text-ink-300 hover:border-ink-500'
          }`}
        >
          <Filter size={15} />
          Featured
        </button>

        {hasFilters && (
          <button onClick={clearFilters} className="btn-ghost text-sm text-ink-400 hover:text-accent">
            <X size={15} />
            Clear
          </button>
        )}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="card h-72 animate-pulse" />
          ))}
        </div>
      ) : data?.products?.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">🔍</p>
          <h3 className="font-display font-bold text-xl text-ink-200 mb-2">No products found</h3>
          <p className="text-ink-400 mb-6">Try adjusting your filters</p>
          <button onClick={clearFilters} className="btn-secondary">Clear filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {data?.products?.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}
