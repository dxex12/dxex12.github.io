import { Badge } from '@/components/ui/badge'
import type { GameApi } from '@/types/content'
import { cn } from '@/lib/utils'

const apiStyleMap: Record<GameApi, string> = {
  D3D9: 'border-[#e0a84e]/40 bg-[#e0a84e]/12 text-[#8a540c] dark:text-[#f3cf7a]',
  D3D10: 'border-amber-600/35 bg-amber-600/12 text-amber-800 dark:text-amber-300',
  D3D11: 'border-[#c98b2c]/40 bg-[#c98b2c]/12 text-[#7a4b0b] dark:text-[#e0a84e]',
  DXGI: 'border-stone-500/35 bg-stone-500/12 text-stone-700 dark:text-[#c3bdb0]',
  Other: 'border-border bg-secondary text-secondary-foreground',
}

export function ApiBadge({ api, className }: { api: GameApi; className?: string }) {
  return (
    <Badge variant="outline" className={cn('font-mono text-[11px]', apiStyleMap[api], className)}>
      {api}
    </Badge>
  )
}
