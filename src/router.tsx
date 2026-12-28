import { createRouter, Link } from '@tanstack/react-router'
import { ArrowLeft, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { routeTree } from './routeTree.gen'

function NotFoundView() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-28 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border bg-card text-primary">
        <SearchX className="size-7" />
      </div>
      <h1 className="text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        The page you requested does not exist or may have moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link to="/">
            <ArrowLeft className="size-4" />
            Back to Home
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/games">Tested Games</Link>
        </Button>
      </div>
    </div>
  )
}

export function getRouter() {
  const rawBase = import.meta.env.BASE_URL || '/'
  const basepath = rawBase === '/' ? '/' : rawBase.replace(/\/+$/, '')

  return createRouter({
    routeTree,
    basepath,
    defaultPreload: 'intent',
    scrollRestoration: true,
    defaultNotFoundComponent: NotFoundView,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
