// src/shared/components/GlobalStatsBar.tsx
// WHY: GlobalStatsBar is a layout-level component — it appears on every page.
// It polls /global every 60 seconds and shows aggregate market data.
// The Suspense boundary is on the OUTSIDE (in Layout.tsx), so while the first
// fetch is pending, the skeleton shows in the bar area only.
import { useSuspenseQuery } from '@tanstack/react-query'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import { apiFetch } from '@/shared/lib/api'
import { queryKeys } from '@/shared/lib/query-keys'
import { GlobalStatsSchema } from '@/shared/lib/schemas'
import { Skeleton } from './Skeleton'

function formatCompact(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value)
}

function StatItem({
  label,
  value,
  className,
}: {
  label: string
  value: React.ReactNode
  className?: string
}) {
  return (
    <span className={cn('flex items-center gap-1', className)}>
      <span className="text-muted-foreground/70">{label}:</span>
      <span className="font-mono font-medium text-foreground/90">{value}</span>
    </span>
  )
}

export function GlobalStatsBar() {
  // WHY: useSuspenseQuery — this component only renders when data is ready.
  // staleTime: 55_000 means re-mounting within 55s won't trigger a new fetch.
  // refetchInterval: 60_000 polls CoinGecko every minute in the background.
  const { data } = useSuspenseQuery({
    queryKey: queryKeys.global(),
    queryFn: async () => {
      const raw = await apiFetch('/global')
      return GlobalStatsSchema.parse(raw)
    },
    staleTime: 55_000,
    refetchInterval: 60_000,
  })

  const {
    active_cryptocurrencies,
    total_market_cap,
    market_cap_change_percentage_24h_usd,
    market_cap_percentage,
  } = data.data

  const totalMarketCap = total_market_cap.usd ?? 0
  const btcDominance = market_cap_percentage.btc ?? 0
  const ethDominance = market_cap_percentage.eth ?? 0
  const change24h = market_cap_change_percentage_24h_usd

  const isPositive = (change24h ?? 0) >= 0

  return (
    <div className="border-b border-border/40 bg-muted/30 px-4 py-1.5">
      <div className="mx-auto flex max-w-screen-xl items-center gap-5 overflow-x-auto scrollbar-none text-[11px]">
        <StatItem label="Coins" value={active_cryptocurrencies?.toLocaleString() ?? 'N/A'} />
        <div className="h-3 w-px bg-border/50" />
        <StatItem
          label="Market Cap"
          value={
            <span className="flex items-center gap-0.5">
              {formatCompact(totalMarketCap)}
              <span
                className={cn(
                  'ml-1 flex items-center gap-0.5',
                  isPositive ? 'text-emerald-500' : 'text-red-500',
                )}
              >
                {isPositive ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {change24h !== null ? `${isPositive ? '+' : ''}${change24h.toFixed(2)}%` : 'N/A'}
              </span>
            </span>
          }
        />
        <div className="h-3 w-px bg-border/50" />
        <StatItem label="BTC Dom" value={`${btcDominance.toFixed(1)}%`} />
        <StatItem label="ETH Dom" value={`${ethDominance.toFixed(1)}%`} />
      </div>
    </div>
  )
}

export function GlobalStatsBarSkeleton() {
  return (
    <div className="border-b border-border/40 bg-muted/30 px-4 py-1.5">
      <div className="mx-auto flex max-w-screen-xl items-center gap-5">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
  )
}
