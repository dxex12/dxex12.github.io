import { useMemo } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { games } from 'virtual:dxex-games'
import { ExternalLink, Gamepad2, Search, X } from 'lucide-react'
import { paginateItems } from '../../plugins/content-parsers.mjs'
import { ApiBadge } from '@/components/api-badge'
import { GameCover } from '@/components/game-cover'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Pagination,
  PaginationButton,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { siteConfig } from '@/config/site'
import { buildBreadcrumbSchema, buildSeoHead } from '@/lib/seo'
import type { GameApi, GameEntry, PaginationResult } from '@/types/content'

type ApiFilter = 'all' | 'D3D9' | 'D3D10' | 'D3D11'
type SortOption = 'newest' | 'oldest' | 'az' | 'za' | 'api'

interface GamesSearch {
  q?: string
  api?: ApiFilter
  sort?: SortOption
  page?: number
}

const VALID_APIS: ApiFilter[] = ['all', 'D3D9', 'D3D10', 'D3D11']
const VALID_SORTS: SortOption[] = ['newest', 'oldest', 'az', 'za', 'api']

function buildPageNumbers(currentPage: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const pages: Array<number | 'ellipsis'> = [1]
  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)

  if (start > 2) pages.push('ellipsis')
  for (let p = start; p <= end; p += 1) {
    pages.push(p)
  }
  if (end < totalPages - 1) pages.push('ellipsis')
  pages.push(totalPages)

  return pages
}

export const Route = createFileRoute('/games')({
  validateSearch: (search: Record<string, unknown>): GamesSearch => {
    const q = typeof search.q === 'string' && search.q.trim() ? search.q : undefined
    const rawApi = typeof search.api === 'string' ? search.api : 'all'
    const api = VALID_APIS.includes(rawApi as ApiFilter) ? (rawApi as ApiFilter) : undefined
    const rawSort = typeof search.sort === 'string' ? search.sort : 'newest'
    const sort = VALID_SORTS.includes(rawSort as SortOption)
      ? (rawSort as SortOption)
      : undefined
    const parsedPage = Number(search.page)
    const page = Number.isInteger(parsedPage) && parsedPage > 1 ? parsedPage : undefined

    return {
      ...(q ? { q } : {}),
      ...(api && api !== 'all' ? { api } : {}),
      ...(sort && sort !== 'newest' ? { sort } : {}),
      ...(page ? { page } : {}),
    }
  },
  head: () =>
    buildSeoHead({
      title: `Tested Games — ${siteConfig.fullName}`,
      description: `Search and browse all ${games.length} games tracked for DXEX (Direct3D 9, 10, and 11 to Direct3D 12).`,
      path: '/games/',
      jsonLd: buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Tested Games', path: '/games/' },
      ]),
    }),
  component: TestedGamesPage,
})

function TestedGamesPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()

  const query = search.q ?? ''
  const apiFilter: ApiFilter = search.api ?? 'all'
  const sortBy: SortOption = search.sort ?? 'newest'
  const requestedPage = search.page ?? 1

  const updateSearch = (patch: Partial<GamesSearch>, resetPage = true) => {
    navigate({
      replace: true,
      search: (prev) => {
        const nextQ = patch.q !== undefined ? patch.q : prev.q
        const nextApi = patch.api !== undefined ? patch.api : prev.api
        const nextSort = patch.sort !== undefined ? patch.sort : prev.sort
        const nextPage = resetPage ? 1 : (patch.page ?? prev.page ?? 1)

        return {
          ...(nextQ && nextQ.trim() ? { q: nextQ } : {}),
          ...(nextApi && nextApi !== 'all' ? { api: nextApi } : {}),
          ...(nextSort && nextSort !== 'newest' ? { sort: nextSort } : {}),
          ...(nextPage > 1 ? { page: nextPage } : {}),
        }
      },
    })
  }

  const apiCounts = useMemo(() => {
    const counts: Record<ApiFilter, number> = {
      all: games.length,
      D3D9: 0,
      D3D10: 0,
      D3D11: 0,
    }
    for (const game of games) {
      if (game.apis.includes('D3D9')) counts.D3D9 += 1
      if (game.apis.includes('D3D10')) counts.D3D10 += 1
      if (game.apis.includes('D3D11')) counts.D3D11 += 1
    }
    return counts
  }, [])

  const filteredGames = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    const list = games.filter((game) => {
      const matchesApi =
        apiFilter === 'all' || game.apis.includes(apiFilter as GameApi)
      if (!matchesApi) return false
      if (!normalizedQuery) return true

      const haystack = [
        game.name,
        game.steamAppId ?? '',
        game.apiLabel,
        game.arch ?? '',
        game.notes ?? '',
      ]
        .join(' ')
        .toLowerCase()

      return haystack.includes(normalizedQuery)
    })

    const sorted = [...list]
    if (sortBy === 'newest' || sortBy === 'oldest') {
      sorted.sort((a, b) => {
        const aAdded = a.added ?? ''
        const bAdded = b.added ?? ''
        if (aAdded !== bAdded) {
          if (!aAdded) return 1
          if (!bAdded) return -1
          return sortBy === 'newest'
            ? bAdded.localeCompare(aAdded)
            : aAdded.localeCompare(bAdded)
        }
        return a.name.localeCompare(b.name, 'en', { sensitivity: 'base', numeric: true })
      })
    } else if (sortBy === 'za') {
      sorted.sort((a, b) =>
        b.name.localeCompare(a.name, 'en', { sensitivity: 'base', numeric: true }),
      )
    } else if (sortBy === 'api') {
      sorted.sort((a, b) => {
        const apiCompare = a.apiLabel.localeCompare(b.apiLabel, 'en', { numeric: true })
        if (apiCompare !== 0) return apiCompare
        return a.name.localeCompare(b.name, 'en', { sensitivity: 'base', numeric: true })
      })
    } else {
      sorted.sort((a, b) =>
        a.name.localeCompare(b.name, 'en', { sensitivity: 'base', numeric: true }),
      )
    }

    return sorted
  }, [query, apiFilter, sortBy])

  const pagination: PaginationResult<GameEntry> = useMemo(
    () => paginateItems(filteredGames, requestedPage, siteConfig.gamesPerPage),
    [filteredGames, requestedPage],
  )

  const pageNumbers = useMemo(
    () => buildPageNumbers(pagination.currentPage, pagination.totalPages),
    [pagination.currentPage, pagination.totalPages],
  )

  const hasActiveFilters = Boolean(query.trim()) || apiFilter !== 'all' || sortBy !== 'newest'

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-3xl space-y-3">
          <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">
            <Gamepad2 className="size-3" />
            Compatibility List
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight">Tested Games</h1>
          <p className="text-base text-muted-foreground">
            Games supported or under active testing in DXEX.
          </p>
        </div>

        <Button asChild variant="outline" size="sm" className="w-fit">
          <a
            href={siteConfig.links.gamesSource}
            target="_blank"
            rel="noopener noreferrer"
          >
            Submit a game on GitHub
            <ExternalLink className="size-3.5" />
          </a>
        </Button>
      </div>

      {/* API breakdown pills */}
      <div className="mt-8 flex flex-wrap gap-2">
        {VALID_APIS.map((api) => (
          <Button
            key={api}
            type="button"
            size="sm"
            variant={apiFilter === api ? 'default' : 'outline'}
            onClick={() => updateSearch({ api })}
          >
            <span>{api === 'all' ? 'All APIs' : api}</span>
            <span className="ml-1 rounded-full bg-background/20 px-1.5 py-0.5 font-mono text-[11px] leading-none">
              {apiCounts[api]}
            </span>
          </Button>
        ))}
      </div>

      {/* Search + filter toolbar */}
      <div className="mt-5 grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(event) => updateSearch({ q: event.target.value })}
            placeholder="Search by game name, Steam AppID, API, or notes..."
            aria-label="Search tested games"
            className="pl-9 pr-9"
          />
          {query ? (
            <button
              type="button"
              onClick={() => updateSearch({ q: '' })}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        <div className="md:col-span-3">
          <Select
            value={apiFilter}
            onValueChange={(value) => updateSearch({ api: value as ApiFilter })}
          >
            <SelectTrigger aria-label="Filter by DirectX API">
              <SelectValue placeholder="Filter by API" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All APIs ({apiCounts.all})</SelectItem>
              <SelectItem value="D3D9">D3D9 ({apiCounts.D3D9})</SelectItem>
              <SelectItem value="D3D10">D3D10 ({apiCounts.D3D10})</SelectItem>
              <SelectItem value="D3D11">D3D11 ({apiCounts.D3D11})</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="md:col-span-3">
          <Select
            value={sortBy}
            onValueChange={(value) => updateSearch({ sort: value as SortOption })}
          >
            <SelectTrigger aria-label="Sort games">
              <SelectValue placeholder="Sort order" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest → Oldest</SelectItem>
              <SelectItem value="oldest">Oldest → Newest</SelectItem>
              <SelectItem value="az">Name: A → Z</SelectItem>
              <SelectItem value="za">Name: Z → A</SelectItem>
              <SelectItem value="api">API Group</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results count summary */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <p>
          {pagination.totalItems === 0 ? (
            'Showing 0 games'
          ) : (
            <>
              Showing{' '}
              <strong className="font-mono text-foreground">
                {pagination.startItem}–{pagination.endItem}
              </strong>{' '}
              of{' '}
              <strong className="font-mono text-foreground">
                {pagination.totalItems}
              </strong>{' '}
              {pagination.totalItems === 1 ? 'game' : 'games'} · Page{' '}
              <strong className="font-mono text-foreground">
                {pagination.currentPage}
              </strong>{' '}
              of{' '}
              <strong className="font-mono text-foreground">
                {pagination.totalPages}
              </strong>
            </>
          )}
        </p>

        {hasActiveFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => updateSearch({ q: '', api: 'all', sort: 'newest' })}
          >
            Reset filters
          </Button>
        ) : null}
      </div>

      {/* Grid */}
      {pagination.pageItems.length === 0 ? (
        <Card className="mt-8">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Gamepad2 className="mb-3 size-8 text-muted-foreground" />
            <p className="font-semibold">No games match your filters</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different title, Steam AppID, or clear your API filter.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => updateSearch({ q: '', api: 'all', sort: 'newest' })}
            >
              Reset filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pagination.pageItems.map((game) => (
            <Card
              key={game.id}
              className="group flex flex-row items-stretch gap-0 overflow-hidden p-0 transition-all hover:border-primary/40 hover:shadow-sm"
            >
              <GameCover
                name={game.name}
                imageUrl={game.imageUrl}
                fallbackImageUrl={game.fallbackImageUrl}
                className="w-28 shrink-0 sm:w-32"
              />

              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 px-3 py-2">
                <h2 className="truncate text-sm font-semibold leading-tight tracking-tight">
                  {game.name}
                </h2>

                <div className="flex flex-wrap items-center gap-1.5">
                  {game.apis.map((api) => (
                    <ApiBadge key={api} api={api} />
                  ))}
                  {game.arch ? (
                    <Badge variant="secondary" className="font-mono text-[10px] px-1.5 py-0">
                      {game.arch}
                    </Badge>
                  ) : null}
                  {game.steamAppId ? (
                    <span className="ml-auto font-mono text-[10px] text-muted-foreground">
                      {game.steamAppId}
                    </span>
                  ) : null}
                </div>

                {game.notes ? (
                  <p className="truncate text-[11px] text-muted-foreground">{game.notes}</p>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination (always rendered when > 1 page) */}
      {pagination.totalPages > 1 ? (
        <div className="mt-10">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  disabled={pagination.currentPage <= 1}
                  onClick={() => updateSearch({ page: pagination.currentPage - 1 }, false)}
                />
              </PaginationItem>

              {pageNumbers.map((entry, index) =>
                entry === 'ellipsis' ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={entry}>
                    <PaginationButton
                      isActive={entry === pagination.currentPage}
                      onClick={() => updateSearch({ page: entry }, false)}
                    >
                      {entry}
                    </PaginationButton>
                  </PaginationItem>
                ),
              )}

              <PaginationItem>
                <PaginationNext
                  disabled={pagination.currentPage >= pagination.totalPages}
                  onClick={() => updateSearch({ page: pagination.currentPage + 1 }, false)}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      ) : null}
    </div>
  )
}
