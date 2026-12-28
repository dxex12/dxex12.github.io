import { Button } from '@/components/ui/button'
import { DiscordIcon, KofiIcon, LinktreeIcon, PatreonIcon } from '@/components/icons'
import { siteConfig } from '@/config/site'
import { cn } from '@/lib/utils'

interface CommunityButtonsProps {
  size?: 'sm' | 'default' | 'lg'
  includeLinktree?: boolean
  compactLabels?: boolean
  className?: string
}

export function CommunityButtons({
  size = 'default',
  includeLinktree = false,
  compactLabels = false,
  className,
}: CommunityButtonsProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <Button
        asChild
        size={size}
        className="border border-[#5865F2]/60 bg-[#5865F2] text-white hover:bg-[#4752C4]"
      >
        <a
          href={siteConfig.links.discord}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Join DXEX on Discord"
        >
          <DiscordIcon className="size-4" />
          <span>{compactLabels ? 'Discord' : 'Join Discord'}</span>
        </a>
      </Button>

      <Button
        asChild
        size={size}
        className="border border-[#FF5E5B]/60 bg-[#FF5E5B] text-white hover:bg-[#E74C49]"
      >
        <a
          href={siteConfig.links.kofi}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Support DXEX on Ko-fi"
        >
          <KofiIcon className="size-4" />
          <span>Ko-fi</span>
        </a>
      </Button>

      <Button
        asChild
        size={size}
        className="border border-[#FF424D]/60 bg-[#FF424D] text-white hover:bg-[#E0313C]"
      >
        <a
          href={siteConfig.links.patreon}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Support DXEX on Patreon"
        >
          <PatreonIcon className="size-4" />
          <span>Patreon</span>
        </a>
      </Button>

      {includeLinktree ? (
        <Button asChild size={size} variant="outline">
          <a
            href={siteConfig.links.linktree}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit RohitDev on Linktree"
          >
            <LinktreeIcon className="size-4 text-[#23B244] dark:text-[#43E660]" />
            <span>Linktree</span>
          </a>
        </Button>
      ) : null}
    </div>
  )
}
