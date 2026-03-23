// src/features/watchlist/hooks/useWatchlistMarkets.ts
// WHY: This hook reads coin IDs from the watchlistStore and fetches market
// data for only those IDs. When the store changes (user adds/removes a coin),
// the query key changes and TanStack Query refetches automatically.
import { useSuspenseQuery } from '@tanstack/react-query'
import { type CoinMarket, MarketsResponseSchema } from '@/features/markets/types'
import { apiFetch } from '@/shared/lib/api'
import { queryKeys } from '@/shared/lib/query-keys'
import { useUserStore } from '@/shared/stores/userStore'
import { useWatchlistStore } from '@/shared/stores/watchlistStore'

export function useWatchlistMarkets() {
  // WHY: We read coinIds from the store inside the hook — not passed as a param.
  // This makes the hook self-contained: components that use it don't need to
  // know about the store at all.
  const coinIds = useWatchlistStore((s) => s.coinIds)
  // WHY: baseCurrency is also read here so the watchlist respects the same
  // currency the user selected in settings — consistent with every other page.
  const baseCurrency = useUserStore((s) => s.baseCurrency)

  return useSuspenseQuery({
    // WHY: queryKey includes both coinIds and baseCurrency so switching
    // currency fetches fresh data rather than reusing cached USD values.
    queryKey: queryKeys.watchlistMarkets(coinIds, baseCurrency),
    queryFn: async (): Promise<CoinMarket[]> => {
      // WHY: Early return for empty watchlist avoids an API call with ids=''
      // which would return all coins instead of nothing.
      if (coinIds.length === 0) return []

      const params = new URLSearchParams({
        vs_currency: baseCurrency,
        ids: coinIds.join(','),
        order: 'market_cap_desc',
        sparkline: 'false',
        price_change_percentage: '7d',
      })

      const raw = await apiFetch(`/coins/markets?${params.toString()}`)
      return MarketsResponseSchema.parse(raw)
    },
    staleTime: 25_000,
    // WHY: refetchInterval keeps watchlist prices as fresh as the Markets page.
    refetchInterval: 30_000,
  })
}
