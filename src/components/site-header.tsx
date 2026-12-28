import { Link } from '@tanstack/react-router'
import { DxexMark, GithubIcon } from '@/components/icons'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import { siteConfig } from '@/config/site'

const navItems = [
  { to: '/', label: 'Home', exact: true },
  { to: '/download', label: 'Download', exact: false },
  { to: '/news', label: 'News', exact: false },
  { to: '/games', label: 'Tested Games', exact: false },
] as const

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <DxexMark className="size-8 text-primary" />
            <div className="flex flex-col leading-none">
              <span className="text-base font-extrabold tracking-tight">DXEX</span>
              <span className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                DirectX Extended
              </span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.exact }}
                activeProps={{
                  className: 'bg-accent text-foreground',
                }}
                inactiveProps={{
                  className: 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                }}
                className="rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1">
          <Button asChild variant="ghost" size="icon" aria-label="DXEX on GitHub">
            <a
              href={siteConfig.links.github}
              target="_blank"
              rel="noopener noreferrer"
              title="GitHub"
            >
              <GithubIcon className="size-4" />
            </a>
          </Button>
          <ThemeToggle />
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex items-center gap-1 overflow-x-auto border-t border-border/60 px-4 py-2 md:hidden"
      >
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.exact }}
            activeProps={{
              className: 'bg-accent text-foreground',
            }}
            inactiveProps={{
              className: 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
            }}
            className="rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
