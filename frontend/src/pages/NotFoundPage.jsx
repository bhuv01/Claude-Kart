import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center animate-fade-up">
        <p className="font-display font-bold text-8xl text-ink-800 mb-4">404</p>
        <div className="text-5xl mb-6">🤔</div>
        <h2 className="font-display font-bold text-2xl text-ink-100 mb-3">Page not found</h2>
        <p className="text-ink-400 mb-8 max-w-sm mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn-primary">
          <ArrowLeft size={18} /> Back to Home
        </Link>
      </div>
    </div>
  )
}
