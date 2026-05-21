import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCartStore } from '../context/cartStore'
import { useAuthStore } from '../context/authStore'
import toast from 'react-hot-toast'

function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart } = useCartStore()
  const user = useAuthStore(s => s.user)
  const navigate = useNavigate()

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)

  const handleCheckout = () => {
    if (!user) {
      toast.error('Please sign in to checkout')
      navigate('/login')
      return
    }
    // Simple mock checkout
    toast.success('Order placed successfully! 🎉')
    clearCart()
    navigate('/orders')
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="text-7xl mb-6">🛒</div>
        <h2 className="font-display font-bold text-2xl text-ink-100 mb-3">Your cart is empty</h2>
        <p className="text-ink-400 mb-8">Looks like you haven't added anything yet.</p>
        <Link to="/products" className="btn-primary">
          Start Shopping <ArrowRight size={18} />
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display font-bold text-3xl text-ink-50">
          Cart <span className="text-ink-500 text-xl font-normal">({itemCount} items)</span>
        </h1>
        <button onClick={clearCart} className="btn-ghost text-sm text-ink-500 hover:text-red-400">
          <Trash2 size={15} /> Clear all
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map((item, i) => (
            <div key={item.productId} className={`card p-4 flex items-center gap-4 animate-fade-up stagger-${Math.min(i + 1, 6)}`}>
              {/* Icon */}
              <div className="w-16 h-16 bg-ink-700 rounded-xl flex items-center justify-center text-2xl shrink-0">
                📦
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-semibold text-ink-100 text-base truncate">{item.name}</h3>
                <p className="text-ink-400 text-sm mt-0.5">{formatPrice(item.price)} each</p>
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  className="w-8 h-8 bg-ink-700 hover:bg-ink-600 text-ink-300 rounded-lg flex items-center justify-center transition-colors"
                >
                  <Minus size={14} />
                </button>
                <span className="w-8 text-center font-medium text-ink-100 font-mono">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  className="w-8 h-8 bg-ink-700 hover:bg-ink-600 text-ink-300 rounded-lg flex items-center justify-center transition-colors"
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Subtotal */}
              <div className="text-right shrink-0">
                <p className="font-display font-bold text-ink-100">{formatPrice(item.price * item.quantity)}</p>
              </div>

              {/* Remove */}
              <button
                onClick={() => removeItem(item.productId)}
                className="text-ink-600 hover:text-red-400 transition-colors p-1"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24 animate-fade-up">
            <h2 className="font-display font-bold text-lg text-ink-100 mb-5">Order Summary</h2>
            <div className="space-y-3 mb-5">
              {items.map(item => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span className="text-ink-400 truncate mr-2">{item.name} × {item.quantity}</span>
                  <span className="text-ink-300 shrink-0">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="border-t border-ink-700 pt-3 flex justify-between">
                <span className="text-ink-300 font-medium">Subtotal</span>
                <span className="text-ink-100 font-medium">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-500">Shipping</span>
                <span className="text-jade text-sm">
                  {total >= 999 ? 'Free' : formatPrice(99)}
                </span>
              </div>
              <div className="border-t border-ink-700 pt-3 flex justify-between">
                <span className="font-display font-bold text-ink-50">Total</span>
                <span className="font-display font-bold text-xl text-ink-50">
                  {formatPrice(total >= 999 ? total : total + 99)}
                </span>
              </div>
            </div>

            <button onClick={handleCheckout} className="btn-primary w-full justify-center text-base">
              <ShoppingBag size={18} />
              {user ? 'Place Order' : 'Sign in to Checkout'}
            </button>

            {!user && (
              <p className="text-ink-500 text-xs text-center mt-3">
                <Link to="/login" className="text-accent hover:underline">Sign in</Link> or{' '}
                <Link to="/register" className="text-accent hover:underline">create account</Link>
              </p>
            )}

            <div className="mt-4 pt-4 border-t border-ink-800">
              <p className="text-ink-600 text-xs text-center">
                🔒 Secured by OpenBao secret management
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
