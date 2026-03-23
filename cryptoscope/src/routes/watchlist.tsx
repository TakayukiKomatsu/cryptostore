// src/routes/watchlist.tsx

import { createFileRoute, Link } from '@tanstack/react-router'
import { Suspense } from 'react'
import { WatchlistTable } from '@/features/watchlist/components/WatchlistTable'
import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { TableSkeleton } from '@/shared/components/Skeleton'
import { useWatchlistStore } from '@/shared/stores/watchlistStore'

export const Route = createFileRoute('/watchlist')({
  component: WatchlistPage,
})

function WatchlistPage() {
  // WHY: We read coinIds here (not inside WatchlistTable) so we can
  // conditionally render the empty state without mounting WatchlistTable
  // at all — avoiding a useSuspenseQuery call with an empty watchlist.
  const coinIds = useWatchlistStore((s) => s.coinIds)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Watchlist</h1>
        {coinIds.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {coinIds.length} coin{coinIds.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      {coinIds.length === 0 ? (
        // WHY: Empty state with a clear call-to-action is better than an empty table.
        // The user might not know how to add coins — this tells them where to go.
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-lg font-medium">No coins in your watchlist yet.</p>
          <p className="text-sm text-muted-foreground">
            Click the star icon next to any coin to add it here.
          </p>
          <Link
            to="/"
            className="mt-2 rounded-lg bg-violet-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-600"
          >
            Browse Markets
          </Link>
        </div>
      ) : (
        <ErrorBoundary>
          {/* WHY: TableSkeleton rows matches the number of watched coins so
              the skeleton is the same height as the real table — no layout shift. */}
          <Suspense fallback={<TableSkeleton rows={coinIds.length} />}>
            <WatchlistTable />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  )
}
