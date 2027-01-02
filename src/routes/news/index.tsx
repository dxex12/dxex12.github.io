import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { newsPosts } from 'virtual:dxex-news'
import { Newspaper, Search, X } from 'lucide-react'
import { NewsCard } from '@/components/news-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { siteConfig } from '@/config/site'
import { buildBreadcrumbSchema, buildSeoHead } from '@/lib/seo'

type SortOption = 'newest' | 'oldest'

export const Route = createFileRoute('/news/')({
  head: () =>
    buildSeoHead({
      title: `News & Changelogs — ${siteConfig.fullName}`,
      description:
        'Latest DXEX announcements, release highlights, and compatibility updates.',
      path: '/news/',
      jsonLd: buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'News', path: '/news/' },
      ]),
    }),
  component: NewsIndexPage,
})

function NewsIndexPage() {
  const [query, setQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState<string>('ALL')
  const [sortBy, setSortBy] = useState<SortOption>('newest')

  const allTags = useMemo(() => {
    const set = new Set<string>()
    for (const post of newsPosts) {
      for (const tag of post.tags) {
        set.add(tag)
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [])

  const filteredPosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const filtered = newsPosts.filter((post) => {
      const matchesTag = selectedTag === 'ALL' || post.tags.includes(selectedTag)
      if (!matchesTag) return false
      if (!normalizedQuery) return true
      const haystack = `${post.title} ${post.summary} ${post.tags.join(' ')} ${post.version ?? ''}`.toLowerCase()
      return haystack.includes(normalizedQuery)
    })

    return [...filtered].sort((a, b) => {
      const dateOrder =
        sortBy === 'newest'
          ? b.date.localeCompare(a.date)
          : a.date.localeCompare(b.date)
      if (dateOrder !== 0) return dateOrder
      const versionOrder =
        sortBy === 'newest'
          ? (b.version ?? '').localeCompare(a.version ?? '', undefined, { numeric: true })
          : (a.version ?? '').localeCompare(b.version ?? '', undefined, { numeric: true })
      if (versionOrder !== 0) return versionOrder
      return a.title.localeCompare(b.title)
    })
  }, [query, selectedTag, sortBy])

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">
          <Newspaper className="size-3" />
          Announcements &amp; Releases
        </Badge>
        <h1 className="text-4xl font-extrabold tracking-tight">News &amp; Releases</h1>
        <p className="text-base text-muted-foreground">
          Announcements, release notes, and updates for DXEX.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search news, releases, or tags..."
            aria-label="Search news articles"
            className="pl-9 pr-9"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          <div className="w-full sm:w-48">
            <Select
              value={sortBy}
              onValueChange={(value) => setSortBy(value as SortOption)}
            >
              <SelectTrigger aria-label="Sort news articles">
                <SelectValue placeholder="Sort order" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest → Oldest</SelectItem>
                <SelectItem value="oldest">Oldest → Newest</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <p className="text-sm whitespace-nowrap text-muted-foreground">
            Showing <strong className="text-foreground">{filteredPosts.length}</strong> of{' '}
            {newsPosts.length} {newsPosts.length === 1 ? 'post' : 'posts'}
          </p>
        </div>
      </div>

      {allTags.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={selectedTag === 'ALL' ? 'default' : 'outline'}
            onClick={() => setSelectedTag('ALL')}
          >
            All
          </Button>
          {allTags.map((tag) => (
            <Button
              key={tag}
              type="button"
              size="sm"
              variant={selectedTag === tag ? 'default' : 'outline'}
              onClick={() => setSelectedTag(tag)}
            >
              {tag}
            </Button>
          ))}
        </div>
      ) : null}

      {filteredPosts.length === 0 ? (
        <Card className="mt-10">
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <Newspaper className="mb-3 size-8 text-muted-foreground" />
            <p className="font-semibold">No matching articles</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try clearing your search query or selecting another tag.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setQuery('')
                setSelectedTag('ALL')
                setSortBy('newest')
              }}
            >
              Reset filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => (
            <NewsCard key={post.slug} post={post} />
          ))}
        </div>
      )}
    </div>
  )
}
