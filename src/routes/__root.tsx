import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from '@tanstack/react-router'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { siteConfig, withBasePath } from '@/config/site'
import appCss from '@/styles/app.css?url'

const themeInitScript = `
(function () {
  try {
    var stored = window.localStorage.getItem('dxex-theme');
    if (stored === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`

const gtmInitScript = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
`

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: siteConfig.fullName },
      { name: 'description', content: siteConfig.description },
      { property: 'og:title', content: siteConfig.fullName },
      { property: 'og:description', content: siteConfig.description },
      { property: 'og:type', content: 'website' },
    ],
    links: [
      { rel: 'icon', href: withBasePath('/favicon.ico'), sizes: 'any' },
      { rel: 'icon', type: 'image/svg+xml', href: withBasePath('/favicon.svg') },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  component: RootDocument,
})

function RootDocument() {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-K459WJMG"
        />
        <script dangerouslySetInnerHTML={{ __html: gtmInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <HeadContent />
      </head>
      <body className="flex min-h-screen flex-col bg-background text-foreground antialiased">
        <SiteHeader />
        <main className="flex-1">
          <Outlet />
        </main>
        <SiteFooter />
        <Scripts />
      </body>
    </html>
  )
}
