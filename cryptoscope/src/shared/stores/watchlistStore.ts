// src/shared/stores/watchlistStore.ts
// WHY: watchlistStore lives in shared/ (not features/watchlist/) because it is
// consumed by TWO features: features/markets (toggle per coin row) and
// features/watchlist (the watchlist page). Putting it inside one feature would
// create a cross-feature import dependency, which defeats the purpose of
// feature isolation.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface WatchlistStore {
  coinIds: string[]
  // WHY: toggle() is the only mutation — it adds if absent, removes if present.
  // This is simpler than separate add/remove actions and matches the star-button UX.
  toggle: (id: string) => void
  has: (id: string) => boolean
}

export const useWatchlistStore = create<WatchlistStore>()(
  persist(
    (set, get) => ({
      coinIds: [],

      toggle: (id) =>
        set((state) => ({
          coinIds: state.coinIds.includes(id)
            ? state.coinIds.filter((x) => x !== id)
            : [...state.coinIds, id],
        })),

      // WHY: has() is a derived read from the store, not state itself.
      // Keeping it on the store means components can subscribe to it directly
      // without each component implementing its own includes() check.
      has: (id) => get().coinIds.includes(id),
    }),
    {
      name: 'cryptoscope-watchlist', // localStorage key
    },
  ),
)
