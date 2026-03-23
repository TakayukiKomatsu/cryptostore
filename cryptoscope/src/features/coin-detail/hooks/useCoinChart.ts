// src/features/coin-detail/hooks/useCoinChart.ts
import { useSuspenseQuery } from '@tanstack/react-query'
import { apiFetch } from '@/shared/lib/api'
import { queryKeys } from '@/shared/lib/query-keys'
import { useUserStore } from '@/shared/stores/userStore'
import { type ChartPoint, ChartResponseSchema, type Timeframe } from '../types'

export function useCoinChart(id: string, days: Timeframe) {
  const baseCurrency = useUserStore((s) => s.baseCurrency)

  return useSuspenseQuery({
    queryKey: queryKeys.chart(id, days, baseCurrency),
    queryFn: async (): Promise<ChartPoint[]> => {
      const raw = await apiFetch(
        `/coins/${id}/market_chart?vs_currency=${baseCurrency}&days=${days}`,
      )
      const parsed = ChartResponseSchema.parse(raw)
      // WHY: Transform [timestamp, price] tuples into named {time, price} objects.
      // Recharts accesses chart data by key name (dataKey='price'), not index,
      // so named objects are clearer and less error-prone than tuples.
      return parsed.prices.map(([time, price]) => ({ time, price }))
    },
    // WHY: No refetchInterval for chart data — historical prices don't change.
    // staleTime of 25s means switching timeframes rapidly won't hammer the API.
    staleTime: 25_000,
  })
}
