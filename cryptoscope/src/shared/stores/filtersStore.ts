// src/shared/stores/filtersStore.ts
// WHY: filtersStore is NOT persisted. Category filter preference is ephemeral —
// we don't want the user's last-used filter reappearing on every visit.
// Pagination (page number) is NOT stored here — it lives in the URL search
// params (managed by TanStack Router) so pages are shareable and bookmarkable.
import { create } from 'zustand'

interface FiltersStore {
  category: string | null
  setCategory: (category: string | null) => void
}

export const useFiltersStore = create<FiltersStore>()((set) => ({
  category: null,
  setCategory: (category) => set({ category }),
}))
