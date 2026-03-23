import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { WatchlistToggle } from '@/shared/components/WatchlistToggle'
import { useWatchlistStore } from '@/shared/stores/watchlistStore'

// WHY: WatchlistToggle doesn't use router features itself, but wrapping
// in RouterProvider satisfies any child components that might use Link.
// WHY: We must await router.load() and wrap render in act() because TanStack
// Router initializes asynchronously — without this the body renders empty
// and act() warnings flood stderr.
async function renderWithRouter(ui: React.ReactNode) {
  const rootRoute = createRootRoute({ component: () => <>{ui}</> })
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory(),
  })
  let result!: ReturnType<typeof render>
  await act(async () => {
    await router.load()
    result = render(<RouterProvider router={router} />)
  })
  return result
}

beforeEach(() => {
  useWatchlistStore.setState({ coinIds: [] })
})

describe('WatchlistToggle', () => {
  it('renders an add button when coin is not watched', async () => {
    await renderWithRouter(<WatchlistToggle coinId="bitcoin" />)
    expect(screen.getByRole('button', { name: /add bitcoin to watchlist/i })).toBeInTheDocument()
  })

  it('renders a remove button when coin is watched', async () => {
    useWatchlistStore.setState({ coinIds: ['bitcoin'] })
    await renderWithRouter(<WatchlistToggle coinId="bitcoin" />)
    expect(
      screen.getByRole('button', { name: /remove bitcoin from watchlist/i }),
    ).toBeInTheDocument()
  })

  it('toggles the watchlist on click', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<WatchlistToggle coinId="bitcoin" />)
    await user.click(screen.getByRole('button'))
    expect(useWatchlistStore.getState().has('bitcoin')).toBe(true)
  })
})
