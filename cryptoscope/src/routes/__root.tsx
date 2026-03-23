// src/routes/__root.tsx
// WHY: __root.tsx is TanStack Router's root layout route. It wraps ALL other
// routes and renders <Outlet /> where child routes appear. This is where we
// mount the Layout component so it appears on every page without repeating it
// in every route file.

import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/router-devtools'
import { Layout } from '@/shared/components/Layout'

// WHY: createRootRouteWithContext passes the queryClient type through the
// router's context — this enables type-safe access to queryClient in route
// loaders (e.g., for prefetching) without prop drilling.
interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: () => (
    <Layout>
      <Outlet />
      {/* WHY: RouterDevtools show the current route tree, matched params,
          and navigation history. import.meta.env.DEV means zero production cost. */}
      {import.meta.env.DEV && <TanStackRouterDevtools />}
    </Layout>
  ),
})
