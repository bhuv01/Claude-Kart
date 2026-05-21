import { Link } from 'react-router-dom'
import { ArrowRight, Zap, Shield, Truck, Star } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import api from '../hooks/useApi'
import ProductCard from '../components/ProductCard'

const CATEGORIES = [
  { slug: 'electronics', label: 'Electronics', emoji: '💻', color: 'from-blue-900/40 to-blue-800/20' },
  { slug: 'clothing', label: 'Clothing', emoji: '👕', color: 'from-purple-900/40 to-purple-800/20' },
  { slug: 'sports', label: 'Sports', emoji: '⚽', color: 'from-green-900/40 to-green-800/20' },
  { slug: 'home-garden', label: 'Home', emoji: '🏡', color: 'from-amber-900/40 to-amber-800/20' },
  { slug: 'books', label: 'Books', emoji: '📚', color: 'from-rose-900/40 to-rose-800/20' },
]

const PERKS = [
  { icon: Truck, label: 'Free Shipping', desc: 'On orders above ₹999' },
  { icon: Shield, label: 'Secure Payments', desc: 'OpenBao encrypted' },
  { icon: Zap, label: 'Fast Delivery', desc: '2–5 business days' },
  { icon: Star, label: 'Quality Picks', desc: 'Curated products only' },
]

export default function HomePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => api.get('/products?featured=true&limit=6').then(r => r.data),
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-20">

      {/* Hero */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-ink-800 via-ink-800 to-ink-900 border border-ink-700 p-8 sm:p-14 noise">
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-20 w-72 h-72 bg-jade/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-2xl">
          <div className="inline-flex items-center gap-2 badge bg-accent/15 text-accent border border-accent/30 mb-6">
            <Zap size={12} />
            <span>Enterprise GitOps · ArgoCD · OpenBao · K8s</span>
          </div>
          <h1 className="font-display font-bold text-4xl sm:text-6xl text-ink-50 leading-tight mb-6">
            Shop smart,<br />
            <span className="text-accent">scale smart.</span>
          </h1>
          <p className="text-ink-300 text-lg mb-8 max-w-lg leading-relaxed">
            A production-grade e-commerce platform running on Kubernetes with GitOps-powered deployments and zero-trust secret management.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/products" className="btn-primary text-base">
              Browse Products <ArrowRight size={18} />
            </Link>
            <Link to="/register" className="btn-secondary text-base">
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-2xl text-ink-50">Shop by Category</h2>
          <Link to="/products" className="btn-ghost text-sm text-ink-400 hover:text-accent">
            All products <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {CATEGORIES.map((cat, i) => (
            <Link
              key={cat.slug}
              to={`/products?category=${cat.slug}`}
              className={`card bg-gradient-to-br ${cat.color} border-ink-700 hover:border-ink-600 p-5 flex flex-col items-center gap-3 text-center group transition-all duration-200 hover:-translate-y-1 opacity-0 animate-fade-up stagger-${i + 1}`}
            >
              <span className="text-3xl group-hover:scale-110 transition-transform duration-200">{cat.emoji}</span>
              <span className="font-display font-semibold text-sm text-ink-200 group-hover:text-ink-50">{cat.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display font-bold text-2xl text-ink-50">Featured Products</h2>
            <p className="text-ink-400 text-sm mt-1">Hand-picked selection just for you</p>
          </div>
          <Link to="/products?featured=true" className="btn-ghost text-sm text-ink-400 hover:text-accent">
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card h-72 animate-pulse bg-ink-800" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {data?.products?.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* Perks strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {PERKS.map((perk, i) => (
          <div key={perk.label} className={`card p-5 flex items-start gap-4 opacity-0 animate-fade-up stagger-${i + 1}`}>
            <div className="w-10 h-10 bg-accent/15 rounded-xl flex items-center justify-center shrink-0">
              <perk.icon size={20} className="text-accent" />
            </div>
            <div>
              <p className="font-display font-semibold text-ink-100 text-sm">{perk.label}</p>
              <p className="text-ink-400 text-xs mt-0.5">{perk.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* K8s info banner */}
      <section className="card border-jade/20 bg-jade/5 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex-1">
            <h3 className="font-display font-bold text-jade text-lg mb-2">🚀 Running on Enterprise K8s Stack</h3>
            <p className="text-ink-300 text-sm leading-relaxed">
              This app runs as microservices on an on-prem Kubernetes cluster managed by <strong className="text-ink-100">ArgoCD</strong> (App-of-Apps pattern), 
              secrets injected from <strong className="text-ink-100">OpenBao</strong>, data persisted in <strong className="text-ink-100">PostgreSQL</strong> StatefulSet, 
              with HPA auto-scaling and GitOps-driven deployments.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            {['ArgoCD', 'OpenBao', 'PostgreSQL', 'HPA', 'RBAC', 'GitOps'].map(tag => (
              <span key={tag} className="badge bg-ink-800 text-ink-300 border border-ink-700 font-mono text-xs">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

    </div>
  )
}
