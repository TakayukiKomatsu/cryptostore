// src/shared/components/ErrorBoundary.tsx
// WHY: React error boundaries MUST be class components — there is no hook
// equivalent for the componentDidCatch + getDerivedStateFromError lifecycle.
// This is one of the few cases where a class component is the right tool in 2026.
// We use this to wrap every <Suspense> block so errors in one section don't
// crash the whole page.
import { Component, type ErrorInfo, type ReactNode } from 'react'
import { RateLimitError } from '@/shared/lib/api'

interface Props {
  children: ReactNode
  // WHY: fallback prop lets the parent customize the error UI per context.
  // The default fallback is generic; specific sections can provide richer messages.
  fallback?: (error: Error, reset: () => void) => ReactNode
}

interface State {
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    // WHY: getDerivedStateFromError is a static method that runs before render.
    // It updates state so the component re-renders with the error UI instead of crashing.
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // WHY: componentDidCatch is where you'd log to an error tracking service
    // (e.g., Sentry). Kept as console.error for now — easy to extend later.
    console.error('ErrorBoundary caught:', error, info.componentStack)
  }

  reset = () => {
    this.setState({ error: null })
  }

  render() {
    const { error } = this.state
    const { children, fallback } = this.props

    if (error) {
      if (fallback) return fallback(error, this.reset)

      const isRateLimit = error instanceof RateLimitError

      return (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-center">
          <p className="text-sm font-medium text-destructive">
            {isRateLimit
              ? 'Rate limit reached. Please wait a moment before retrying.'
              : 'Something went wrong loading this section.'}
          </p>
          <button
            type="button"
            onClick={this.reset}
            className="text-xs text-muted-foreground underline hover:text-foreground"
          >
            Try again
          </button>
        </div>
      )
    }

    return children
  }
}
