// src/features/markets/hooks/useMarkets.ts
// WHY: This hook encapsulates ALL concerns for fetching market data:
// the query key, the fetch function, staleTime, and polling.
// Components that display market data import THIS hook — they never call
// apiFetch or construct query keys directly. This is the "thin waist" pattern:
// the hook is the interface between the network layer and the UI layer.
import { useSuspenseQuery } from '@tanstack/react-query'
import { apiFetch } from '@/shared/lib/api'
import { queryKeys } from '@/shared/lib/query-keys'
import { MarketsResponseSchema, type CoinMarket } from '../types'

interface UseMarketsParams {
  page: number
  category: string | null
  search: string
}

export function useMarkets({ page, category, search }: UseMarketsParams) {
  return useSuspenseQuery({
    queryKey: queryKeys.markets({ page, category, search }),
    queryFn: async (): Promise<CoinMarket[]> => {
      // WHY: We build the URL params dynamically — only add optional params
      // when they have a value. An empty category param would filter out all results.
      const params = new URLSearchParams({
        vs_currency: 'usd',
        order: 'market_cap_desc',
        per_page: '25',
        page: String(page),
        sparkline: 'true',
        price_change_percentage: '7d',
      })

      if (category) params.set('category', category)

      // WHY: CoinGecko doesn't support a search param on /coins/markets —
      // filtering by search happens client-side after fetch (in the component).
      // We don't add search to the API call but DO include it in the query key
      // so the cache is keyed correctly per search term.

      const raw = await apiFetch(`/coins/markets?${params.toString()}`)
      return MarketsResponseSchema.parse(raw)
    },
    staleTime: 25_000,
    refetchInterval: 30_000,
  })
}
