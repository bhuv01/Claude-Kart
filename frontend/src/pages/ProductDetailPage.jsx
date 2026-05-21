import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ShoppingCart, ArrowLeft, Star, Zap, Package } from 'lucide-react'
import { useCartStore } from '../context/cartStore'
import toast from 'react-hot-toast'
import api from '../hooks/useApi'

function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

export default function ProductDetailPage() {
  const { id } = useParams()
  const addItem = useCartStore(s => s.addItem)

  const { data, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: () => api.get(`/products/${id}`).then(r => r.data),
  })

  if (isLoading) return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="card h-80 animate-pulse" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => <div key={i} className="h-6 bg-ink-800 rounded-lg animate-pulse" />)}
        </div>
      </div>
    </div>
  )

  if (error || !data?.product) return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-20 text-center">
      <p className="text-5xl mb-4">😕</p>
      <h2 className="font-display font-bold text-2xl text-ink-100 mb-4">Product not found</h2>
      <Link to="/products" className="btn-primary">Back to shop</Link>
    </div>
  )

  const { product } = data
  const discount = product.original_price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : 0

  const handleAddToCart = () => {
    addItem(product)
    toast.success(`Added to cart!`)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/products" className="btn-ghost text-sm text-ink-400 mb-8 inline-flex">
        <ArrowLeft size={15} /> Back to products
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Image */}
        <div className="card bg-gradient-to-br from-ink-700 to-ink-800 flex items-center justify-center h-80 lg:h-auto min-h-80">
          <span className="text-9xl select-none">
            {product.name.includes('Headphone') ? '🎧'
              : product.name.includes('Keyboard') ? '⌨️'
              : product.name.includes('Watch') ? '⌚'
              : product.name.includes('Shoe') ? '👟'
              : product.name.includes('Yoga') ? '🧘'
              : product.name.includes('Shirt') ? '👕'
              : '📦'}
          </span>
        </div>

        {/* Details */}
        <div className="flex flex-col gap-5 animate-fade-up">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="badge bg-ink-700 text-ink-300 border border-ink-600 text-xs">
                {product.category_name || 'General'}
              </span>
              {product.featured && (
                <span className="badge bg-accent/15 text-accent border border-accent/30">
                  <Zap size={10} /> Featured
                </span>
              )}
            </div>
            <h1 className="font-display font-bold text-3xl text-ink-50 leading-tight">
              {product.name}
            </h1>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={16} className={
                  i < Math.floor(product.rating || 4.5)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-ink-600'
                } />
              ))}
            </div>
            <span className="font-medium text-ink-200">{product.rating || '4.5'}</span>
            <span className="text-ink-500 text-sm">({product.review_count || 0} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-end gap-3">
            <span className="font-display font-bold text-4xl text-ink-50">
              {formatPrice(product.price)}
            </span>
            {product.original_price && (
              <>
                <span className="text-ink-500 text-xl line-through mb-1">
                  {formatPrice(product.original_price)}
                </span>
                <span className="badge bg-jade/15 text-jade border border-jade/30 mb-1">
                  -{discount}% OFF
                </span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="text-ink-300 leading-relaxed">
            {product.description || 'Premium quality product from our curated collection.'}
          </p>

          {/* Stock */}
          <div className="flex items-center gap-2">
            <Package size={16} className={product.stock > 0 ? 'text-jade' : 'text-red-400'} />
            <span className={`text-sm font-medium ${product.stock > 0 ? 'text-jade' : 'text-red-400'}`}>
              {product.stock > 0 ? `In stock (${product.stock} available)` : 'Out of stock'}
            </span>
          </div>

          {/* CTA */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="btn-primary flex-1 justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingCart size={18} />
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {product.tags.map(tag => (
                <span key={tag} className="badge bg-ink-800 text-ink-400 border border-ink-700 text-xs">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
