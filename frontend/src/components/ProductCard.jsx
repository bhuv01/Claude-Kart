import { Link } from 'react-router-dom'
import { ShoppingCart, Star, Zap } from 'lucide-react'
import { useCartStore } from '../context/cartStore'
import toast from 'react-hot-toast'

const PRODUCT_EMOJIS = {
  electronics: ['💻', '🎧', '⌨️', '⌚', '📱'],
  clothing: ['👕', '👗', '🧥', '👟'],
  sports: ['⚽', '🏃', '🧘', '🎾'],
  books: ['📚', '📖', '✏️'],
  'home-garden': ['🏡', '🌿', '🛋️'],
}

function getProductEmoji(product) {
  const slug = product.category_slug || ''
  const emojis = PRODUCT_EMOJIS[slug] || ['📦']
  // Deterministic based on name length
  return emojis[product.name.length % emojis.length]
}

function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)
}

export default function ProductCard({ product, index = 0 }) {
  const addItem = useCartStore(s => s.addItem)
  const emoji = getProductEmoji(product)
  const discount = product.original_price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : 0

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product)
    toast.success(`${product.name} added to cart`)
  }

  return (
    <Link
      to={`/products/${product.id}`}
      className={`product-card card group cursor-pointer opacity-0 animate-fade-up stagger-${Math.min(index + 1, 6)}`}
    >
      {/* Product image area */}
      <div className="relative h-48 bg-gradient-to-br from-ink-700 to-ink-800 flex items-center justify-center overflow-hidden">
        <span className="text-6xl select-none group-hover:scale-110 transition-transform duration-300">
          {emoji}
        </span>
        {product.featured && (
          <div className="absolute top-3 left-3 badge bg-accent/20 text-accent border border-accent/30">
            <Zap size={10} />
            Featured
          </div>
        )}
        {discount > 0 && (
          <div className="absolute top-3 right-3 badge bg-jade/20 text-jade border border-jade/30">
            -{discount}%
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      {/* Product info */}
      <div className="p-4 flex flex-col gap-3">
        <div>
          <p className="text-ink-500 text-xs font-medium uppercase tracking-wider mb-1">
            {product.category_name || 'General'}
          </p>
          <h3 className="font-display font-semibold text-ink-100 text-base leading-snug line-clamp-2 group-hover:text-white transition-colors">
            {product.name}
          </h3>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Star size={12} className="fill-amber-400 text-amber-400" />
            <span className="text-ink-300 text-sm font-medium">{product.rating || '4.5'}</span>
          </div>
          <span className="text-ink-600 text-xs">({product.review_count || 0} reviews)</span>
          {product.stock <= 5 && product.stock > 0 && (
            <span className="ml-auto text-xs text-amber-400 font-medium">Only {product.stock} left</span>
          )}
        </div>

        {/* Price + Cart */}
        <div className="flex items-center justify-between mt-1">
          <div>
            <span className="font-display font-bold text-lg text-ink-50">
              {formatPrice(product.price)}
            </span>
            {product.original_price && (
              <span className="text-ink-500 text-sm line-through ml-2">
                {formatPrice(product.original_price)}
              </span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            className="w-9 h-9 bg-ink-700 hover:bg-accent text-ink-300 hover:text-white rounded-xl flex items-center justify-center transition-all duration-200 border border-ink-600 hover:border-accent active:scale-90"
            title="Add to cart"
          >
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>
    </Link>
  )
}
