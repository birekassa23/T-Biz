import { Loader2 } from 'lucide-react'

export function Spinner({ className = '' }: { className?: string }) {
  return <Loader2 className={`animate-spin ${className}`} />
}

export function LoadingScreen() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center transition-colors">
      <div className="text-center">
        <Spinner className="w-12 h-12 text-teal-700 dark:text-teal-400 mx-auto" />
        <p className="mt-3.5 text-base sm:text-lg font-semibold text-gray-600 dark:text-gray-300">Loading...</p>
      </div>
    </div>
  )
}

export function ErrorMsg({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="text-5xl mb-4">⚠️</div>
      <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300 font-medium mb-4 max-w-md">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary px-6 min-h-[44px] text-base">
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
      <p className="text-base sm:text-lg text-gray-800 dark:text-gray-200 font-bold">{title}</p>
      {subtitle && <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base mt-1.5 font-medium">{subtitle}</p>}
    </div>
  )
}
