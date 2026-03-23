// WHY: setupServer creates an MSW node server. It must be started before tests
// (beforeAll), reset between tests (afterEach) to clear per-test overrides,
// and stopped after the suite (afterAll).
import { setupServer } from 'msw/node'
import { handlers } from './handlers'

export const server = setupServer(...handlers)
