// src/routes/coins.$coinId.tsx
// WHY: $coinId in the filename is TanStack Router's convention for a dynamic
// path segment. It automatically becomes a typed `coinId` param accessible
// via `Route.useParams()`.

import { createFileRoute, Link } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'
import { z } from 'zod'
// WHY: PriceChart bundles recharts (~300KB). Lazy-loading it means recharts is
// only downloaded when the user navigates to a coin detail page, not on initial load.
const PriceChart = lazy(() =>
  import('@/features/coin-detail/components/PriceChart').then((m) => ({ default: m.PriceChart })),
)
import { StatsGrid } from '@/features/coin-detail/components/StatsGrid'
import { TimeframeSelector } from '@/features/coin-detail/components/TimeframeSelector'
import { useCoinChart } from '@/features/coin-detail/hooks/useCoinChart'
import { useCoinDetail } from '@/features/coin-detail/hooks/useCoinDetail'
import type { Timeframe } from '@/features/coin-detail/types'
import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { Skeleton } from '@/shared/components/Skeleton'
import { WatchlistToggle } from '@/shared/components/WatchlistToggle'
import { formatPrecise } from '@/shared/lib/formatters'
import { useUserStore } from '@/shared/stores/userStore'

// WHY: timeframe is optional in the URL schema (no .catch() here).
// When absent, the component falls back to the user's defaultTimeframe from
// userStore. This lets the Settings page control the default without
// hardcoding 7 days into every coin detail link.
const searchSchema = z.object({
  timeframe: z.union([z.literal(1), z.literal(7), z.literal(30), z.literal(365)]).optional(),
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
  // WHY: Read baseCurrency inside the component (not from getState()) so React
  // re-renders ChartSection when the currency changes in Settings.
  const baseCurrency = useUserStore((s) => s.baseCurrency)

  return <PriceChart data={chartData} coinName={detail.name} currency={baseCurrency} />
}

function StatsSection({ coinId }: { coinId: string }) {
  const { data } = useCoinDetail(coinId)
  return <StatsGrid coin={data} />
}

function HeaderSection({ coinId }: { coinId: string }) {
  const { data } = useCoinDetail(coinId)
  const baseCurrency = useUserStore((s) => s.baseCurrency)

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
          {formatPrecise(data.market_data.current_price[baseCurrency], baseCurrency)}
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
  const { timeframe: urlTimeframe } = Route.useSearch()
  // WHY: Fall back to the user's preferred default timeframe when none is in the URL.
  // This means navigating to /coins/bitcoin with no ?timeframe= shows the
  // timeframe the user set in Settings, not a hardcoded 7-day default.
  const defaultTimeframe = useUserStore((s) => s.defaultTimeframe)
  const timeframe = (urlTimeframe ?? defaultTimeframe) as Timeframe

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

      <div className="rounded-xl border border-border/50 bg-card p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-medium text-muted-foreground">Price Chart</h2>
          <TimeframeSelector />
        </div>
        <ErrorBoundary>
          <Suspense fallback={<Skeleton className="h-[300px] w-full" />}>
            <ChartSection coinId={coinId} timeframe={timeframe} />
          </Suspense>
        </ErrorBoundary>
      </div>

      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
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
