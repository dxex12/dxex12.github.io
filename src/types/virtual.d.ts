declare module 'virtual:dxex-news' {
  import type { NewsPost } from '@/types/content'
  export const newsPosts: NewsPost[]
}

declare module 'virtual:dxex-games' {
  import type { GameEntry } from '@/types/content'
  export const games: GameEntry[]
}
