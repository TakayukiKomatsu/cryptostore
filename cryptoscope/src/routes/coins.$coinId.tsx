// src/routes/coins.$coinId.tsx
// WHY: $coinId in the filename is TanStack Router's convention for a dynamic
// path segment. It automatically becomes a typed `coinId` param accessible
// via `Route.useParams()`.

import { createFileRoute, Link } from '@tanstack/react-router'
import { Suspense } from 'react'
import { z } from 'zod'
import { PriceChart } from '@/features/coin-detail/components/PriceChart'
import { StatsGrid } from '@/features/coin-detail/components/StatsGrid'
import { TimeframeSelector } from '@/features/coin-detail/components/TimeframeSelector'
import { useCoinChart } from '@/features/coin-detail/hooks/useCoinChart'
import { useCoinDetail } from '@/features/coin-detail/hooks/useCoinDetail'
import type { Timeframe } from '@/features/coin-detail/types'
import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { Skeleton } from '@/shared/components/Skeleton'
import { WatchlistToggle } from '@/shared/components/WatchlistToggle'

const searchSchema = z.object({
  // WHY: .catch(7) defaults to 7-day chart when no timeframe param is in the URL.
  timeframe: z.union([z.literal(1), z.literal(7), z.literal(30), z.literal(365)]).catch(7),
})

export const Route = createFileRoute('/coins/$coinId')({
  validateSearch: searchSchema,
  component: CoinDetailPage,
})

// WHY: Inner components for chart and stats are separated so each gets its
// own Suspense boundary. Chart and stats are independent fetches — if one
// is slow, the other still renders. They don't block each other.
function ChartSection({ coinId, timeframe }: { coinId: string; timeframe: Timeframe }) {
  const { data: detail } = useCoinDetail(coinId)
  const { data: chartData } = useCoinChart(coinId, timeframe)

  return <PriceChart data={chartData} coinName={detail.name} />
}

function StatsSection({ coinId }: { coinId: string }) {
  const { data } = useCoinDetail(coinId)
  return <StatsGrid coin={data} />
}

function HeaderSection({ coinId }: { coinId: string }) {
  const { data } = useCoinDetail(coinId)

  // WHY: price_change_percentage_24h drives the color — green for positive,
  // red for negative, matching the convention used in CoinRow on the Markets page.
  const change = data.market_data.price_change_percentage_24h
  const isPositive = change !== null && change >= 0

  return (
    <div className="flex flex-wrap items-center gap-4">
      <img src={data.image.large} alt={`${data.name} logo`} className="h-12 w-12 rounded-full" />
      <div>
        <h1 className="text-2xl font-bold">{data.name}</h1>
        <p className="text-sm uppercase text-muted-foreground">{data.symbol}</p>
      </div>

      {/* WHY: Price + 24h change in the header gives immediate context
          without the user needing to scroll to the stats grid. */}
      <div className="ml-auto text-right">
        <p className="font-mono text-2xl font-semibold">
          {data.market_data.current_price.usd !== null
            ? new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumSignificantDigits: 6,
              }).format(data.market_data.current_price.usd)
            : '—'}
        </p>
        {change !== null && (
          <p className={`text-sm font-medium ${isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
            {isPositive ? '+' : ''}
            {change.toFixed(2)}%
          </p>
        )}
      </div>

      <WatchlistToggle coinId={coinId} className="ml-2" />
    </div>
  )
}

function CoinDetailPage() {
  const { coinId } = Route.useParams()
  // WHY: timeframe is validated by searchSchema above — it's always one of
  // 1 | 7 | 30 | 365, never undefined (defaults to 7 via .catch(7)).
  const { timeframe } = Route.useSearch()

  return (
    <div className="space-y-6">
      {/* WHY: Link to="/" returns to the Markets page. This is simpler than
          router.history.back() because the user may have landed here directly
          (e.g., from a shared URL) with no back history. */}
      <Link to="/" className="inline-flex text-sm text-muted-foreground hover:text-foreground">
        ← Back to Markets
      </Link>

      <ErrorBoundary>
        <Suspense fallback={<Skeleton className="h-12 w-64" />}>
          <HeaderSection coinId={coinId} />
        </Suspense>
      </ErrorBoundary>

      {/* WHY: Chart is in its own card with border to visually separate it
          from the stats grid below — matching the design of the Markets table card. */}
      <div className="rounded-xl border border-border/50 bg-card p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-medium text-muted-foreground">Price Chart</h2>
          <TimeframeSelector />
        </div>
        <ErrorBoundary>
          <Suspense fallback={<Skeleton className="h-[300px] w-full" />}>
            <ChartSection coinId={coinId} timeframe={timeframe as Timeframe} />
          </Suspense>
        </ErrorBoundary>
      </div>

      <ErrorBoundary>
        <Suspense
          fallback={
            // WHY: 4 skeleton cards mirror the first row of the StatsGrid
            // (4 columns on large screens) so the page doesn't jump on load.
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {/* WHY: Static keys instead of array index — these are fixed placeholder
                  slots that never reorder, so named keys are cleaner than index. */}
              {(['mc', 'vol', 'fdv', 'ath'] as const).map((k) => (
                <Skeleton key={k} className="h-20" />
              ))}
            </div>
          }
        >
          <StatsSection coinId={coinId} />
        </Suspense>
      </ErrorBoundary>
    </div>
  )
}
