'use client'

import { RouterAdapterContext } from '@payloadcms/ui'
import { useContext, useMemo, type ReactNode } from 'react'

type Props = {
  children?: ReactNode
}

/**
 * Payload's list paginator replaces the current query string. With the current
 * TanStack Start adapter/version combination that navigation is not committed
 * to the browser, so page and per-page controls appear to do nothing.
 *
 * Keep the official adapter for every other route, but use a native replace for
 * query-only list navigation. The reload also guarantees that list data and the
 * URL cannot drift out of sync.
 */
export function PayloadNavigationProvider({ children }: Props) {
  const adapter = useContext(RouterAdapterContext)

  const value = useMemo(() => ({
    ...adapter,
    router: {
      ...adapter.router,
      replace: (path: string, options?: { scroll?: boolean }) => {
        if (path.startsWith('?')) {
          const target = new URL(path, window.location.href)

          if (`${target.pathname}${target.search}${target.hash}` !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
            window.location.replace(target.href)
          }

          return
        }

        adapter.router.replace(path, options)
      },
    },
  }), [adapter])

  return (
    <RouterAdapterContext.Provider value={value}>
      {children}
    </RouterAdapterContext.Provider>
  )
}

