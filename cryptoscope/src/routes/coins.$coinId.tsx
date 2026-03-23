import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/coins/$coinId')({
  component: () => <div className='text-muted-foreground text-sm'>Coin detail coming soon…</div>,
})
