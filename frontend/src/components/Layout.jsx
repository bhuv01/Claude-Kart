import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, User, LogOut, Package, Search, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuthStore } from '../context/authStore'
import { useCartStore } from '../context/cartStore'
import toast from 'react-hot-toast'

export default function Layout() {
  const { user, logout } = useAuthStore()
  const cartCount = useCartStore(s => s.count)
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    toast.success('Signed out')
    navigate('/')
    setMenuOpen(false)
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Shop' },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-ink-900">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-ink-800 bg-ink-900/90 backdrop-blur-md">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
              <span className="text-white font-display font-bold text-sm">CK</span>
            </div>
            <span className="font-display font-bold text-lg text-ink-50 hidden sm:block">
              Claude<span className="text-accent">Kart</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === link.to
                    ? 'text-accent bg-accent/10'
                    : 'text-ink-300 hover:text-ink-100 hover:bg-ink-800'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <Link to="/products" className="btn-ghost p-2 rounded-lg" title="Search">
              <Search size={18} />
            </Link>

            <Link to="/cart" className="relative btn-ghost p-2 rounded-lg" title="Cart">
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent text-white text-xs rounded-full flex items-center justify-center font-medium animate-fade-in">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center gap-2">
                <Link to="/orders" className="btn-ghost p-2 rounded-lg hidden sm:flex" title="Orders">
                  <Package size={18} />
                </Link>
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-ink-800 rounded-xl border border-ink-700">
                  <div className="w-6 h-6 bg-accent/20 rounded-full flex items-center justify-center">
                    <span className="text-accent text-xs font-bold">{user.name?.[0]?.toUpperCase()}</span>
                  </div>
                  <span className="text-ink-200 text-sm font-medium">{user.name?.split(' ')[0]}</span>
                </div>
                <button onClick={handleLogout} className="btn-ghost p-2 rounded-lg text-ink-400 hover:text-accent" title="Logout">
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login" className="btn-ghost text-sm">Sign in</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">Sign up</Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden btn-ghost p-2 rounded-lg"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-ink-800 bg-ink-900 px-4 py-4 flex flex-col gap-2 animate-fade-up">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className="text-ink-200 hover:text-ink-50 py-2 px-3 rounded-lg hover:bg-ink-800 font-medium"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link to="/orders" onClick={() => setMenuOpen(false)} className="text-ink-200 hover:text-ink-50 py-2 px-3 rounded-lg hover:bg-ink-800 font-medium">
                  My Orders
                </Link>
                <button onClick={handleLogout} className="text-left text-ink-400 hover:text-accent py-2 px-3 rounded-lg hover:bg-ink-800 font-medium">
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="text-ink-200 py-2 px-3 rounded-lg hover:bg-ink-800">Sign in</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary text-sm text-center">Sign up</Link>
              </>
            )}
          </div>
        )}
      </header>

      {/* Page content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-ink-800 py-10 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-accent rounded-md flex items-center justify-center">
                <span className="text-white font-bold text-xs">CK</span>
              </div>
              <span className="font-display font-bold text-ink-300">ClaudeKart</span>
            </div>
            <p className="text-ink-500 text-sm">
              Enterprise K8s learning project · ArgoCD + OpenBao + PostgreSQL
            </p>
            <div className="flex gap-2">
              <span className="badge bg-jade/10 text-jade border border-jade/20">K8s Ready</span>
              <span className="badge bg-accent/10 text-accent border border-accent/20">GitOps</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
