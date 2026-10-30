import type { ReactNode } from 'react'
import { Loader2, AlertTriangle, Inbox } from 'lucide-react'

export function Spinner({ className = '' }: { className?: string }) {
  return <Loader2 className={`animate-spin ${className}`} />
}

export function LoadingScreen({ message = 'Loading...' }: { message?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[60vh] flex items-center justify-center transition-colors"
    >
      <div className="text-center">
        <Spinner className="w-12 h-12 text-teal-700 dark:text-teal-400 mx-auto" />
        <p className="mt-3.5 text-base sm:text-lg font-semibold text-gray-600 dark:text-gray-300">
          {message}
        </p>
      </div>
    </div>
  )
}

export function ErrorMsg({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
    >
      <div
        className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 flex items-center justify-center mb-4 text-amber-600 dark:text-amber-400 shrink-0"
        aria-hidden="true"
      >
        <AlertTriangle size={32} />
      </div>
      <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300 font-medium mb-4 max-w-md">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary px-6 min-h-[44px] text-base">
          Try Again
        </button>
      )}
    </div>
  )
}

export function EmptyState({
  title,
  subtitle,
  icon,
}: {
  title: string
  subtitle?: string
  icon?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div
        className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center mb-4 text-gray-400 dark:text-gray-500 shrink-0"
        aria-hidden="true"
      >
        {icon ?? <Inbox size={32} />}
      </div>
      <p className="text-base sm:text-lg text-gray-800 dark:text-gray-200 font-bold">{title}</p>
      {subtitle && <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base mt-1.5 font-medium max-w-sm">{subtitle}</p>}
    </div>
  )
}

/** ── Skeleton Components for Smooth Perceived Loading ────── */

export function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <div
      className={`card p-4 sm:p-5 border-2 border-gray-200/80 dark:border-gray-800 animate-pulse flex items-center gap-3.5 sm:gap-4 ${className}`}
      aria-hidden="true"
    >
      <div className="w-12 h-12 rounded-2xl bg-gray-200 dark:bg-gray-700/80 shrink-0" />
      <div className="flex-1 space-y-2.5">
        <div className="h-4 bg-gray-200 dark:bg-gray-700/80 rounded-md w-3/4" />
        <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-md w-1/2" />
      </div>
      <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700/80 rounded-lg shrink-0" />
    </div>
  )
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4"
    >
      <span className="sr-only">Loading items...</span>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}

export function SkeletonList({ count = 4 }: { count?: number }) {
  return (
    <div role="status" aria-live="polite" className="space-y-3">
      <span className="sr-only">Loading records...</span>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}
