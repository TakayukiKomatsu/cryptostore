// src/features/coin-detail/types.ts
// WHY: /coins/{id} returns a very large object. We only schema-validate the
// fields we actually use — Zod's default .strip() behavior silently ignores
// unknown fields, so we get only what we need without breaking on API additions.
import { z } from 'zod'

export const CoinDetailSchema = z.object({
  id: z.string(),
  name: z.string(),
  symbol: z.string(),
  image: z.object({
    large: z.string().url(),
  }),
  description: z.object({
    en: z.string(),
  }),
  links: z.object({
    homepage: z.array(z.string()),
  }),
  market_data: z.object({
    current_price: z.object({ usd: z.number().nullable() }),
    market_cap: z.object({ usd: z.number().nullable() }),
    total_volume: z.object({ usd: z.number().nullable() }),
    // WHY: .nullable() — CoinGecko can temporarily return null for these
    // when data pipelines are lagging.
    price_change_percentage_24h: z.number().nullable(),
    ath: z.object({ usd: z.number().nullable() }),
    ath_date: z.object({ usd: z.string().nullable() }),
    atl: z.object({ usd: z.number().nullable() }),
    atl_date: z.object({ usd: z.string().nullable() }),
    circulating_supply: z.number().nullable(),
    total_supply: z.number().nullable(),
    fully_diluted_valuation: z.object({ usd: z.number().nullable() }),
  }),
})

// WHY: z.infer extracts the TypeScript type FROM the Zod schema —
// single source of truth, no duplicate interface declarations.
export type CoinDetail = z.infer<typeof CoinDetailSchema>

// WHY: /market_chart returns [timestamp, price] tuples.
// We transform into named objects so Recharts can reference fields by name.
export const ChartResponseSchema = z.object({
  prices: z.array(z.tuple([z.number(), z.number()])),
})

export type ChartPoint = { time: number; price: number }

export type Timeframe = 1 | 7 | 30 | 365

export const TIMEFRAMES: { label: string; days: Timeframe }[] = [
  { label: '1D', days: 1 },
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '1Y', days: 365 },
]
