import { Package, Clock, CheckCircle, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../hooks/useApi'

function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'text-amber-400 bg-amber-400/10 border-amber-400/30', icon: Clock },
  confirmed: { label: 'Confirmed', color: 'text-jade bg-jade/10 border-jade/30', icon: CheckCircle },
  shipped: { label: 'Shipped', color: 'text-blue-400 bg-blue-400/10 border-blue-400/30', icon: Package },
  delivered: { label: 'Delivered', color: 'text-ink-300 bg-ink-700 border-ink-600', icon: CheckCircle },
}

export default function OrdersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => api.get('/orders').then(r => r.data),
  })

  if (isLoading) return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-4">
      {[...Array(3)].map((_, i) => <div key={i} className="card h-32 animate-pulse" />)}
    </div>
  )

  const orders = data?.orders || []

  if (orders.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
      <div className="text-7xl mb-6">📦</div>
      <h2 className="font-display font-bold text-2xl text-ink-100 mb-3">No orders yet</h2>
      <p className="text-ink-400 mb-8">Your order history will appear here.</p>
      <Link to="/products" className="btn-primary">
        Start Shopping <ArrowRight size={18} />
      </Link>
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display font-bold text-3xl text-ink-50 mb-8">My Orders</h1>
      <div className="space-y-4">
        {orders.map((order, i) => {
          const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
          const StatusIcon = status.icon
          const items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items || []

          return (
            <div key={order.id} className={`card p-5 animate-fade-up stagger-${Math.min(i + 1, 6)}`}>
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-ink-500 text-xs font-mono mb-1">#{order.id.substring(0, 8).toUpperCase()}</p>
                  <p className="text-ink-400 text-sm">
                    {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
                <span className={`badge border ${status.color} text-xs`}>
                  <StatusIcon size={11} />
                  {status.label}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                {items.slice(0, 3).map((item, j) => (
                  <div key={j} className="flex justify-between text-sm">
                    <span className="text-ink-300 truncate mr-2">{item.name} × {item.quantity}</span>
                    <span className="text-ink-400 shrink-0">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
                {items.length > 3 && (
                  <p className="text-ink-600 text-xs">+{items.length - 3} more items</p>
                )}
              </div>

              <div className="border-t border-ink-800 pt-3 flex justify-between items-center">
                <span className="text-ink-400 text-sm">Total</span>
                <span className="font-display font-bold text-ink-100">{formatPrice(order.total)}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
