import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeSlug from 'rehype-slug'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import rehypeStringify from 'rehype-stringify'
import type { Plugin } from 'vite'
import {
  deriveNewsSlug,
  estimateReadingTimeMinutes,
  parseGamesMarkdown,
} from './content-parsers.mjs'
import type { NewsPost } from '../src/types/content'

const VIRTUAL_NEWS_ID = 'virtual:dxex-news'
const VIRTUAL_GAMES_ID = 'virtual:dxex-games'
const RESOLVED_NEWS_ID = `\0${VIRTUAL_NEWS_ID}`
const RESOLVED_GAMES_ID = `\0${VIRTUAL_GAMES_ID}`

const markdownSanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    h1: [...(defaultSchema.attributes?.h1 ?? []), 'id'],
    h2: [...(defaultSchema.attributes?.h2 ?? []), 'id'],
    h3: [...(defaultSchema.attributes?.h3 ?? []), 'id'],
    h4: [...(defaultSchema.attributes?.h4 ?? []), 'id'],
    code: [...(defaultSchema.attributes?.code ?? []), 'className'],
    a: [...(defaultSchema.attributes?.a ?? []), 'target', 'rel'],
    img: [...(defaultSchema.attributes?.img ?? []), 'src', 'alt', 'title', 'loading'],
  },
}

const markdownProcessor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype)
  .use(rehypeSlug)
  .use(rehypeSanitize, markdownSanitizeSchema)
  .use(rehypeStringify)

async function renderMarkdown(content: string): Promise<string> {
  const file = await markdownProcessor.process(content)
  return String(file)
}

function normalizeDate(rawDate: unknown): string {
  if (rawDate instanceof Date && !Number.isNaN(rawDate.getTime())) {
    return rawDate.toISOString().slice(0, 10)
  }
  const str = String(rawDate ?? '').trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return str
  }
  const parsed = new Date(str)
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10)
  }
  return str
}

export async function loadNewsPosts(newsDir: string): Promise<NewsPost[]> {
  if (!fs.existsSync(newsDir)) {
    return []
  }

  const files = fs.readdirSync(newsDir).filter((file) => file.endsWith('.md'))
  const posts: NewsPost[] = []

  for (const fileName of files) {
    const filePath = path.join(newsDir, fileName)
    const raw = fs.readFileSync(filePath, 'utf8')
    const { data, content } = matter(raw)

    const title = String(data.title ?? '').trim()
    const date = normalizeDate(data.date)

    if (!title || !date) {
      throw new Error(
        `News file "${fileName}" must define both "title" and "date" in YAML frontmatter.`,
      )
    }

    const slug = deriveNewsSlug(fileName, data.slug)
    const summary = String(data.summary ?? '').trim() || content.slice(0, 180).trim()
    const tags = Array.isArray(data.tags)
      ? data.tags.map((tag) => String(tag).trim()).filter(Boolean)
      : []
    const author = String(data.author ?? 'Rohit Kumar').trim()
    const version = data.version ? String(data.version).trim() : undefined
    const coverImage = data.coverImage ? String(data.coverImage).trim() : undefined
    const html = await renderMarkdown(content)

    posts.push({
      slug,
      title,
      date,
      summary,
      tags,
      author,
      ...(version ? { version } : {}),
      ...(coverImage ? { coverImage } : {}),
      html,
      readingTimeMinutes: estimateReadingTimeMinutes(content),
    })
  }

  const seenSlugs = new Set<string>()
  for (const post of posts) {
    if (seenSlugs.has(post.slug)) {
      throw new Error(`Duplicate news slug detected: "${post.slug}".`)
    }
    seenSlugs.add(post.slug)
  }

  return posts.sort((a, b) => {
    const dateOrder = b.date.localeCompare(a.date)
    if (dateOrder !== 0) return dateOrder
    const versionOrder = (b.version ?? '').localeCompare(a.version ?? '', undefined, {
      numeric: true,
    })
    if (versionOrder !== 0) return versionOrder
    return a.title.localeCompare(b.title)
  })
}

export function getNewsPrerenderSlugs(newsDir: string): string[] {
  if (!fs.existsSync(newsDir)) {
    return []
  }

  return fs
    .readdirSync(newsDir)
    .filter((file) => file.endsWith('.md'))
    .map((fileName) => {
      const raw = fs.readFileSync(path.join(newsDir, fileName), 'utf8')
      const { data } = matter(raw)
      return deriveNewsSlug(fileName, data.slug)
    })
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function buildSitemapXml(
  siteUrl: string,
  posts: Array<{ slug: string; date: string }>,
): string {
  const origin = siteUrl.replace(/\/+$/, '')
  const latestPostDate = posts[0]?.date
  const staticRoutes: Array<{ path: string; lastmod?: string }> = [
    { path: '/', lastmod: latestPostDate },
    { path: '/download/' },
    { path: '/news/', lastmod: latestPostDate },
    { path: '/games/' },
  ]

  const entries = [
    ...staticRoutes.map((route) => ({
      loc: `${origin}${route.path}`,
      lastmod: route.lastmod,
    })),
    ...posts.map((post) => ({
      loc: `${origin}/news/${post.slug}/`,
      lastmod: post.date,
    })),
  ]

  const urls = entries
    .map((entry) => {
      const lastmodTag = entry.lastmod
        ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`
        : ''
      return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>${lastmodTag}\n  </url>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

export function dxexContentPlugin(options: {
  rootDir: string
  siteUrl?: string
}): Plugin {
  const contentDir = path.resolve(options.rootDir, 'content')
  const newsDir = path.join(contentDir, 'news')
  const gamesFile = path.join(contentDir, 'games.md')
  const siteUrl = (options.siteUrl || process.env.VITE_SITE_URL || 'https://dxex12.github.io').replace(
    /\/+$/,
    '',
  )

  return {
    name: 'dxex-content-plugin',
    resolveId(id) {
      if (id === VIRTUAL_NEWS_ID) return RESOLVED_NEWS_ID
      if (id === VIRTUAL_GAMES_ID) return RESOLVED_GAMES_ID
      return null
    },
    async generateBundle() {
      if (this.environment?.name !== 'client') {
        return
      }
      const posts = await loadNewsPosts(newsDir)
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: buildSitemapXml(siteUrl, posts),
      })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      })
    },
    async load(id) {
      if (id === RESOLVED_NEWS_ID) {
        if (fs.existsSync(newsDir)) {
          for (const file of fs.readdirSync(newsDir)) {
            if (file.endsWith('.md')) {
              this.addWatchFile(path.join(newsDir, file))
            }
          }
        }
        const posts = await loadNewsPosts(newsDir)
        return `export const newsPosts = ${JSON.stringify(posts)};`
      }

      if (id === RESOLVED_GAMES_ID) {
        if (fs.existsSync(gamesFile)) {
          this.addWatchFile(gamesFile)
        }
        const markdown = fs.existsSync(gamesFile)
          ? fs.readFileSync(gamesFile, 'utf8')
          : ''
        const games = parseGamesMarkdown(markdown)
        return `export const games = ${JSON.stringify(games)};`
      }

      return null
    },
    configureServer(server) {
      if (fs.existsSync(contentDir)) {
        server.watcher.add(contentDir)
      }

      const invalidate = (filePath: string) => {
        const normalized = path.resolve(filePath)
        if (!normalized.startsWith(contentDir)) {
          return
        }

        const modIds = normalized.endsWith('games.md')
          ? [RESOLVED_GAMES_ID]
          : [RESOLVED_NEWS_ID]

        for (const modId of modIds) {
          const mod = server.moduleGraph.getModuleById(modId)
          if (mod) {
            server.moduleGraph.invalidateModule(mod)
          }
        }
        server.ws.send({ type: 'full-reload' })
      }

      server.watcher.on('add', invalidate)
      server.watcher.on('change', invalidate)
      server.watcher.on('unlink', invalidate)
    },
  }
}
