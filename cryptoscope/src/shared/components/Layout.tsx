// src/shared/components/Layout.tsx
// WHY: Layout wraps all pages. The nav is sticky with glass morphism so
// it stays readable while scrolling. GlobalStatsBar has its own Suspense
// boundary so it loads independently of the main page content.

import { Link } from '@tanstack/react-router'
import { BarChart3, Settings2 } from 'lucide-react'
import { Suspense } from 'react'
import { useUserStore } from '@/shared/stores/userStore'
import { ErrorBoundary } from './ErrorBoundary'
import { GlobalStatsBar, GlobalStatsBarSkeleton } from './GlobalStatsBar'
import { ThemeToggle } from './ThemeToggle'

interface Props {
  children: React.ReactNode
}

export function Layout({ children }: Props) {
  // WHY: username is shown in the nav when set so the user sees their name
  // without navigating to Settings — a small personalization touch.
  const username = useUserStore((s) => s.username)

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* WHY: ErrorBoundary wraps GlobalStatsBar specifically so a /global
          fetch failure doesn't crash the nav or page content. */}
      <ErrorBoundary>
        <Suspense fallback={<GlobalStatsBarSkeleton />}>
          <GlobalStatsBar />
        </Suspense>
      </ErrorBoundary>

      {/* WHY: sticky + backdrop-blur creates a glass morphism effect —
          the nav blurs content scrolling behind it. z-50 ensures it
          stays above charts and dropdowns. */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-screen-xl items-center justify-between px-4 py-3">
          <nav className="flex items-center gap-6">
            {/* Logo with gradient text */}
            <Link to="/" className="group flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 shadow-lg shadow-violet-500/20">
                <BarChart3 className="h-4 w-4 text-white" />
              </div>
              <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-base font-bold tracking-tight text-transparent">
                CryptoScope
              </span>
            </Link>

            <div className="h-4 w-px bg-border/60" />

            <Link
              to="/"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground [&.active]:font-medium [&.active]:text-foreground"
            >
              Markets
            </Link>
            <Link
              to="/watchlist"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground [&.active]:font-medium [&.active]:text-foreground"
            >
              Watchlist
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {/* WHY: Show username when set — gives the app a personalized feel
                and acts as a visual hint that Settings has been configured. */}
            {username && (
              <span className="hidden text-sm text-muted-foreground sm:block">{username}</span>
            )}
            <Link
              to="/settings"
              aria-label="Settings"
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground [&.active]:text-violet-400"
            >
              <Settings2 className="h-4 w-4" />
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-screen-xl px-4 py-6">{children}</main>
    </div>
  )
}
