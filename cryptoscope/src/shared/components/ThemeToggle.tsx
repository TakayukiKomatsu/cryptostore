// src/shared/components/ThemeToggle.tsx
// WHY: This component is purely presentational — it reads the current theme
// from the store and calls toggle(). No props needed because the theme is
// global state, not component state.
import { Moon, Sun } from 'lucide-react'
import { useThemeStore } from '@/shared/stores/themeStore'
import { Button } from '@/components/ui/button'

export function ThemeToggle() {
  // WHY: We only subscribe to `theme` and `toggle`, not the whole store object.
  // Zustand re-renders this component only when these specific values change.
  const theme = useThemeStore((s) => s.theme)
  const toggle = useThemeStore((s) => s.toggle)

  return (
    <Button
      variant='ghost'
      size='icon'
      onClick={toggle}
      // WHY: aria-label is required because there's no visible text on this button.
      // Screen readers need to know what the button does.
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {/* WHY: We show the icon for the OPPOSITE theme (the one you'll switch TO),
          not the current theme. This is the conventional pattern — the icon acts
          as a preview of the next state. */}
      {theme === 'light' ? (
        <Moon className='h-5 w-5' />
      ) : (
        <Sun className='h-5 w-5' />
      )}
    </Button>
  )
}
