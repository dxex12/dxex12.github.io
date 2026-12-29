import { Link } from '@tanstack/react-router'
import { ExternalLink } from 'lucide-react'
import { CommunityButtons } from '@/components/community-buttons'
import { DxexMark, GithubIcon } from '@/components/icons'
import { Separator } from '@/components/ui/separator'
import { siteConfig } from '@/config/site'

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border/80 bg-card/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <DxexMark className="size-8 text-primary" />
              <span className="text-lg font-extrabold tracking-tight">
                {siteConfig.fullName}
              </span>
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {siteConfig.description} Developed and maintained by{' '}
              <span className="font-medium text-foreground">{siteConfig.author}</span>.
            </p>
            <CommunityButtons size="sm" compactLabels includeLinktree />
          </div>

          <div className="space-y-3 md:col-span-2">
            <h2 className="text-xs font-semibold tracking-wider text-foreground uppercase">
              Pages
            </h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/" className="transition-colors hover:text-foreground">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/download" className="transition-colors hover:text-foreground">
                  Download
                </Link>
              </li>
              <li>
                <Link to="/news" className="transition-colors hover:text-foreground">
                  News &amp; Changelogs
                </Link>
              </li>
              <li>
                <Link to="/games" className="transition-colors hover:text-foreground">
                  Tested Games
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h2 className="text-xs font-semibold tracking-wider text-foreground uppercase">
              Official Portal
            </h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a
                  href={siteConfig.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                >
                  <GithubIcon className="size-3.5" />
                  <span>github.com/dxex12/dxex</span>
                  <ExternalLink className="size-3 opacity-60" />
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.links.issues}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                >
                  <span>Issue Tracker &amp; Bug Reports</span>
                  <ExternalLink className="size-3 opacity-60" />
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-2">
            <h2 className="text-xs font-semibold tracking-wider text-foreground uppercase">
              Other Sites
            </h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a
                  href={siteConfig.links.solmods}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                >
                  <span>solmods.com</span>
                  <ExternalLink className="size-3 opacity-60" />
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.links.zuvLang}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                >
                  <span>zuv-lang.github.io</span>
                  <ExternalLink className="size-3 opacity-60" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col gap-3 text-xs leading-relaxed text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.author}. DXEX is proprietary / closed-source
            software.
          </p>
          <p className="max-w-xl sm:text-right">
            Not affiliated with or endorsed by Microsoft Corporation. DirectX, Direct3D,
            Windows, and all referenced game titles and marks belong to their respective owners.
          </p>
        </div>
      </div>
    </footer>
  )
}
