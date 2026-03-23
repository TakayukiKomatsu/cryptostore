import { beforeEach, describe, expect, it } from 'vitest'
import { useWatchlistStore } from '@/shared/stores/watchlistStore'

beforeEach(() => {
  useWatchlistStore.setState({ coinIds: [] })
})

describe('watchlistStore', () => {
  it('starts empty', () => {
    expect(useWatchlistStore.getState().coinIds).toHaveLength(0)
  })

  it('adds a coin on toggle when not present', () => {
    useWatchlistStore.getState().toggle('bitcoin')
    expect(useWatchlistStore.getState().has('bitcoin')).toBe(true)
  })

  it('removes a coin on toggle when already present', () => {
    useWatchlistStore.setState({ coinIds: ['bitcoin'] })
    useWatchlistStore.getState().toggle('bitcoin')
    expect(useWatchlistStore.getState().has('bitcoin')).toBe(false)
  })

  it('has() returns false for a coin not in the list', () => {
    expect(useWatchlistStore.getState().has('ethereum')).toBe(false)
  })
})
