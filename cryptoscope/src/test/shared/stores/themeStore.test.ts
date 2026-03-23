// WHY: We test the store in isolation — no DOM, no React — because it's
// pure state logic. This kind of test runs in milliseconds.
import { beforeEach, describe, expect, it } from 'vitest'
import { useThemeStore } from '@/shared/stores/themeStore'

// Reset the store before each test to prevent state leakage between tests.
beforeEach(() => {
  useThemeStore.setState({ theme: 'light' })
})

describe('themeStore', () => {
  it('defaults to light theme', () => {
    expect(useThemeStore.getState().theme).toBe('light')
  })

  it('toggles to dark', () => {
    useThemeStore.getState().toggle()
    expect(useThemeStore.getState().theme).toBe('dark')
  })

  it('toggles back to light', () => {
    useThemeStore.setState({ theme: 'dark' })
    useThemeStore.getState().toggle()
    expect(useThemeStore.getState().theme).toBe('light')
  })
})
