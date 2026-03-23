// src/features/markets/hooks/useMarkets.ts
import { useSuspenseQuery } from '@tanstack/react-query'
import { apiFetch } from '@/shared/lib/api'
import { queryKeys } from '@/shared/lib/query-keys'
import { useUserStore } from '@/shared/stores/userStore'
import { type CoinMarket, MarketsResponseSchema } from '../types'

interface UseMarketsParams {
  page: number
  category: string | null
  search: string
}

export function useMarkets({ page, category, search }: UseMarketsParams) {
  // WHY: Reading baseCurrency and coinsPerPage from the store here means the
  // hook re-runs automatically when the user changes settings — no prop drilling.
  const baseCurrency = useUserStore((s) => s.baseCurrency)
  const coinsPerPage = useUserStore((s) => s.coinsPerPage)

  return useSuspenseQuery({
    // WHY: currency in the key means USD and EUR data are cached separately.
    // Switching currencies shows fresh data, not stale USD values.
    queryKey: queryKeys.markets({ page, category, search, currency: baseCurrency }),
    queryFn: async (): Promise<CoinMarket[]> => {
      const params = new URLSearchParams({
        vs_currency: baseCurrency,
        order: 'market_cap_desc',
        per_page: String(coinsPerPage),
        page: String(page),
        sparkline: 'true',
        price_change_percentage: '7d',
      })

      if (category) params.set('category', category)

      const raw = await apiFetch(`/coins/markets?${params.toString()}`)
      return MarketsResponseSchema.parse(raw)
    },
    staleTime: 25_000,
    refetchInterval: 30_000,
  })
}
