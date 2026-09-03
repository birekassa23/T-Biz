import { Loader2 } from 'lucide-react'

export function Spinner({ className = '' }: { className?: string }) {
  return <Loader2 className={`animate-spin ${className}`} />
}

export function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 transition-colors">
      <div className="text-center">
        <Spinner className="w-10 h-10 text-teal-700 dark:text-teal-400 mx-auto" />
        <p className="mt-3 text-gray-500 dark:text-gray-400">Loading...</p>
      </div>
    </div>
  )
}

export function ErrorMsg({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4">⚠️</div>
      <p className="text-gray-600 dark:text-gray-400 mb-4">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary px-6">
          Try Again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, subtitle, icon = '📭' }: {
  title: string; subtitle?: string; icon?: string
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <p className="text-gray-600 dark:text-gray-400 font-medium">{title}</p>
      {subtitle && <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">{subtitle}</p>}
    </div>
  )
}
