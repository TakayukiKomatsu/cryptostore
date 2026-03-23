// WHY: This file runs before every test file (configured in vitest.config.ts).
// It sets up the MSW server lifecycle and extends Vitest's expect with
// @testing-library/jest-dom matchers (e.g., toBeInTheDocument, toHaveValue).
import '@testing-library/jest-dom'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from './mocks/server'

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
