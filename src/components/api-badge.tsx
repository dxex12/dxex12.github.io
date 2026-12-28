import { Badge } from '@/components/ui/badge'
import type { GameApi } from '@/types/content'
import { cn } from '@/lib/utils'

const apiStyleMap: Record<GameApi, string> = {
  D3D9: 'border-sky-500/35 bg-sky-500/12 text-sky-700 dark:text-sky-300',
  D3D10: 'border-cyan-500/35 bg-cyan-500/12 text-cyan-700 dark:text-cyan-300',
  D3D11: 'border-blue-500/35 bg-blue-500/12 text-blue-700 dark:text-blue-300',
  DXGI: 'border-indigo-500/35 bg-indigo-500/12 text-indigo-700 dark:text-indigo-300',
  Other: 'border-border bg-secondary text-secondary-foreground',
}

export function ApiBadge({ api, className }: { api: GameApi; className?: string }) {
  return (
    <Badge variant="outline" className={cn('font-mono text-[11px]', apiStyleMap[api], className)}>
      {api}
    </Badge>
  )
}
