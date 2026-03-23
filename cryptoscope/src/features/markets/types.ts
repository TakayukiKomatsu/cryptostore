// src/features/markets/types.ts
// WHY: Types and schemas for this feature live together — co-location means
// when CoinGecko changes the API shape, you update the schema and type in
// one place and TypeScript shows you every affected component.
import { z } from 'zod'

export const CoinMarketSchema = z.object({
  id: z.string(),
  symbol: z.string(),
  name: z.string(),
  image: z.string().url(),
  current_price: z.number().nullable(),
  market_cap: z.number().nullable(),
  market_cap_rank: z.number().nullable(),
  total_volume: z.number().nullable(),
  // WHY: .nullable() for all numeric fields — CoinGecko can return null for
  // newly listed coins or coins with missing data.
  price_change_percentage_24h: z.number().nullable(),
  price_change_percentage_7d_in_currency: z.number().nullable(),
  // WHY: .optional() because the watchlist query passes sparkline=false,
  // so CoinGecko omits the field entirely (undefined) rather than returning null.
  // .nullable() handles the case when sparkline=true but data is unavailable.
  sparkline_in_7d: z
    .object({ price: z.array(z.number()) })
    .optional()
    .nullable(),
})

export const MarketsResponseSchema = z.array(CoinMarketSchema)

export type CoinMarket = z.infer<typeof CoinMarketSchema>

export const CategorySchema = z.object({
  category_id: z.string(),
  name: z.string(),
})

export const CategoriesResponseSchema = z.array(CategorySchema)

export type Category = z.infer<typeof CategorySchema>
