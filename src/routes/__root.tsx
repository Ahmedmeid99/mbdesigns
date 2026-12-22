import type { ReactNode } from 'react'
import {
  HeadContent,
  Scripts,
  createRootRoute,
  useLocation,
} from '@tanstack/react-router'
import { withPayloadRoot } from '@payloadcms/tanstack-start/client'
import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'
import { getCMSSiteSettings } from '../functions/cms-content'
import stylesHref from '../styles.css?url'
import designSystemHref from '../design-system.css?url'

export const Route = createRootRoute({
  loader: () => getCMSSiteSettings(),
  staleTime: 0,
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      {
        name: 'description',
        content:
          'MB Designs — award-winning architecture and interior design in Cairo and Dubai.',
      },
      { title: 'MB Designs | Architecture & Interior Design' },
    ],
    links: [
      { rel: 'preload', as: 'font', href: '/assets/fonts/cal-sans-semibold.woff2', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'preload', as: 'font', href: '/assets/fonts/league-spartan-bold.woff2', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'preload', as: 'image', href: '/assets/branding/mb-designs-logo-white-hq.png' },
      { rel: 'stylesheet', href: stylesHref },
      { rel: 'stylesheet', href: designSystemHref },
      { rel: 'preload', as: 'image', href: '/assets/images/projects/beb217_466180a7bf63450abb43b2388160a908.webp' },
    ],
  }),
  shellComponent: withPayloadRoot(RootDocument),
})

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = useLocation({ select: (location) => location.pathname })
  const siteSettings = Route.useLoaderData()
  const isCMS = pathname === '/admin' || pathname.startsWith('/admin/')
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {!isCMS && <SiteHeader />}
        {children}
        {!isCMS && <SiteFooter settings={siteSettings} />}
        <Scripts />
      </body>
    </html>
  )
}
