import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/watchlist')({
  component: () => <div className='text-muted-foreground text-sm'>Watchlist coming soon…</div>,
})
