// src/shared/stores/themeStore.ts
// WHY: We use Zustand's persist middleware to save the user's theme preference
// to localStorage. On the next page load, the store hydrates from localStorage.
// However, store hydration happens AFTER React mounts — too late to prevent the
// flash. That's why index.html also has an inline script (Step 5 below).
// The inline script and this store work together: the script applies the class
// immediately, and the store keeps it in sync during the session.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'light' | 'dark'

interface ThemeStore {
  theme: Theme
  toggle: () => void
  set: (theme: Theme) => void
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      theme: 'light',
      // WHY: toggle() mutates the <html> class directly. We do this here
      // (in the store action) so the DOM stays in sync regardless of which
      // component triggered the change.
      toggle: () =>
        set((state) => {
          const next: Theme = state.theme === 'light' ? 'dark' : 'light'
          // Guard for non-browser environments (tests, SSR)
          if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', next === 'dark')
          }
          return { theme: next }
        }),
      set: (theme) => {
        // Guard for non-browser environments (tests, SSR)
        if (typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', theme === 'dark')
        }
        set({ theme })
      },
    }),
    {
      name: 'cryptoscope-theme', // localStorage key — must match index.html inline script
    },
  ),
)
