// src/shared/stores/userStore.ts
// WHY: userStore holds all user preferences that persist across sessions.
// Keeping them in a single store means one localStorage key, one place to
// read/write preferences, and a single Zustand subscription per component.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Timeframe } from '@/features/coin-detail/types'

// WHY: Named union types instead of plain strings give TypeScript a closed set
// of valid values — a component can't accidentally pass 'CAD' or misspell 'btc'.
export type Currency = 'usd' | 'eur' | 'gbp' | 'jpy' | 'brl' | 'btc' | 'eth'
export type CoinsPerPage = 10 | 25 | 50

// WHY: Re-export so settings page only needs to import from userStore,
// not reach into feature internals.
export type { Timeframe }

export const CURRENCIES: { value: Currency; label: string }[] = [
  { value: 'usd', label: 'USD – US Dollar' },
  { value: 'eur', label: 'EUR – Euro' },
  { value: 'gbp', label: 'GBP – British Pound' },
  { value: 'jpy', label: 'JPY – Japanese Yen' },
  { value: 'brl', label: 'BRL – Brazilian Real' },
  { value: 'btc', label: 'BTC – Bitcoin' },
  { value: 'eth', label: 'ETH – Ethereum' },
]

export const COINS_PER_PAGE_OPTIONS: CoinsPerPage[] = [10, 25, 50]

export const DEFAULT_TIMEFRAME_OPTIONS: { label: string; days: Timeframe }[] = [
  { label: '1 Day', days: 1 },
  { label: '7 Days', days: 7 },
  { label: '30 Days', days: 30 },
  { label: '1 Year', days: 365 },
]

interface UserState {
  username: string
  baseCurrency: Currency
  defaultTimeframe: Timeframe
  coinsPerPage: CoinsPerPage
  // Actions follow the same pattern as watchlistStore — plain setter functions,
  // no thunks, because all state changes are synchronous.
  setUsername: (name: string) => void
  setBaseCurrency: (currency: Currency) => void
  setDefaultTimeframe: (days: Timeframe) => void
  setCoinsPerPage: (n: CoinsPerPage) => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      username: '',
      baseCurrency: 'usd',
      defaultTimeframe: 7,
      // WHY: 25 is the standard default for crypto market lists — enough to
      // scan the major coins without requiring a scroll.
      coinsPerPage: 25,
      setUsername: (username) => set({ username }),
      setBaseCurrency: (baseCurrency) => set({ baseCurrency }),
      setDefaultTimeframe: (defaultTimeframe) => set({ defaultTimeframe }),
      setCoinsPerPage: (coinsPerPage) => set({ coinsPerPage }),
    }),
    // WHY: persist key is namespaced to avoid collisions with other
    // localStorage entries from different apps on the same domain.
    { name: 'cryptoscope-user' },
  ),
)
