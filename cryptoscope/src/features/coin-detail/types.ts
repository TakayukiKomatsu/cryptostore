// src/features/coin-detail/types.ts
// WHY: /coins/{id} returns a very large object. We only schema-validate the
// fields we actually use — Zod's default .strip() behavior silently ignores
// unknown fields, so we get only what we need without breaking on API additions.
import { z } from 'zod'

// WHY: z.record(z.string(), z.number().nullable()) instead of z.object({ usd: ... })
// because CoinGecko returns prices for every supported currency in the same object:
// { usd: 65000, eur: 60000, btc: 1.0, ... }
// Using a record lets us access data.market_data.current_price[baseCurrency]
// at runtime, so all components automatically show the user's chosen currency
// without any special-casing per currency code.
const CurrencyMapSchema = z.record(z.string(), z.number().nullable())

// WHY: ATH/ATL dates are keyed the same way as prices — one date per currency.
// We use a string record here (not number) because dates are ISO strings.
const CurrencyDateMapSchema = z.record(z.string(), z.string().nullable())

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
    current_price: CurrencyMapSchema,
    market_cap: CurrencyMapSchema,
    total_volume: CurrencyMapSchema,
    // WHY: price_change_percentage_24h is a single number, not per-currency,
    // because CoinGecko calculates it relative to the vs_currency you request.
    price_change_percentage_24h: z.number().nullable(),
    ath: CurrencyMapSchema,
    ath_date: CurrencyDateMapSchema,
    atl: CurrencyMapSchema,
    atl_date: CurrencyDateMapSchema,
    circulating_supply: z.number().nullable(),
    total_supply: z.number().nullable(),
    fully_diluted_valuation: CurrencyMapSchema,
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
