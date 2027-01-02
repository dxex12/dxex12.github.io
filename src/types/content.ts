export type GameApi = 'D3D9' | 'D3D10' | 'D3D11' | 'DXGI' | 'Other'

export interface NewsPost {
  slug: string
  title: string
  date: string
  summary: string
  tags: string[]
  author: string
  version?: string
  coverImage?: string
  html: string
  readingTimeMinutes: number
}

export interface GameEntry {
  id: string
  name: string
  steamAppId?: string
  imageUrl: string
  fallbackImageUrl?: string
  apis: GameApi[]
  apiLabel: string
  arch?: string
  notes?: string
  added?: string
  steamStoreUrl?: string
}

export interface PaginationResult<T> {
  pageItems: T[]
  currentPage: number
  totalPages: number
  totalItems: number
  startItem: number
  endItem: number
}
