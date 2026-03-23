// WHY: Zod schemas serve double duty:
// 1. Runtime validation — if CoinGecko changes their API shape, we get a
//    clear ZodError pointing to the exact field, not a cryptic undefined error deep in the UI.
// 2. TypeScript types — `z.infer<typeof GlobalStatsSchema>` gives us the type
//    for free, with no duplication between the schema and the type definition.

import { z } from 'zod'

export const GlobalStatsSchema = z.object({
  data: z.object({
    // WHY: .nullable() because CoinGecko can return null for these fields
    // when data is temporarily unavailable.
    active_cryptocurrencies: z.number().nullable(),
    total_market_cap: z.record(z.string(), z.number()),
    market_cap_change_percentage_24h_usd: z.number().nullable(),
    market_cap_percentage: z.record(z.string(), z.number()),
  }),
})

// WHY: z.infer extracts the TypeScript type FROM the Zod schema.
// This is the single source of truth — no separate interface needed.
export type GlobalStats = z.infer<typeof GlobalStatsSchema>
