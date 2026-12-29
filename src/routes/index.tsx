import { useEffect, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { newsPosts } from 'virtual:dxex-news'
import { games } from 'virtual:dxex-games'
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Download,
  Gamepad2,
  Layers,
  Monitor,
  Sparkles,
  Zap,
} from 'lucide-react'
import { KofiIcon } from '@/components/icons'
import { NewsCard } from '@/components/news-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { siteConfig, withBasePath } from '@/config/site'
import { formatCounter, getDownloadCount, recordHomePageView } from '@/lib/counters'
import { absoluteUrl, buildSeoHead } from '@/lib/seo'

export const Route = createFileRoute('/')({
  head: () =>
    buildSeoHead({
      title: `${siteConfig.fullName} — D3D9, D3D10 & D3D11 to Direct3D 12`,
      description: siteConfig.description,
      path: '/',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: siteConfig.fullName,
          url: `${siteConfig.siteUrl}/`,
          description: siteConfig.description,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: siteConfig.fullName,
          alternateName: siteConfig.name,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Windows 10, Windows 11',
          softwareVersion: siteConfig.latestVersion,
          url: `${siteConfig.siteUrl}/`,
          downloadUrl: `${siteConfig.siteUrl}/download/`,
          image: absoluteUrl(siteConfig.ogImagePath),
          description: siteConfig.description,
          author: {
            '@type': 'Person',
            name: siteConfig.author,
          },
          sameAs: [
            siteConfig.links.github,
            siteConfig.links.discord,
            siteConfig.links.patreon,
            siteConfig.links.kofi,
          ],
        },
      ],
    }),
  component: HomePage,
})

const capabilities = [
  {
    api: 'D3D9 → D3D12',
    title: 'Direct3D 9 to Direct3D 12',
    icon: Layers,
    points: [
      'Direct translation of D3D9/D3D9Ex draw submission, state management, and textures.',
      'On-the-fly D3D9 shader bytecode (DXSO) to Direct3D 12 DXBC container translation.',
      'Modern VRAM addressing, alpha-test specialization, depth bias correction, and 32-bit RAM crash mitigation.',
    ],
  },
  {
    api: 'D3D10 → D3D12',
    title: 'Direct3D 10 to Direct3D 12',
    icon: Monitor,
    points: [
      'Direct translation of Direct3D 10 / 10.1 devices, pipeline state objects, and resource views.',
      'Native DXBC shader execution, automated resource barrier management, and unified DXGI swapchain integration.',
      'Enhanced frame pacing, variable refresh rate, and hardware-accelerated presentation.',
    ],
  },
  {
    api: 'D3D11 → D3D12',
    title: 'Direct3D 11 to Direct3D 12',
    icon: Zap,
    points: [
      'High-throughput translation of Direct3D 11 rendering contexts to D3D12 command lists.',
      'Multi-threaded command recording, resource barrier management, and modern descriptor heap pooling.',
      'Unlocks enhanced frame pacing, variable refresh rate, and hardware-accelerated presentation.',
    ],
  },
] as const

const roadmapGroups = [
  {
    label: 'DX9 to DX12 (Initial Support)',
    done: true,
    items: ['Skyrim (Legendary Edition)', 'Fallout: New Vegas'],
  },
  {
    label: 'DX11 to DX12 (Initial Support)',
    done: true,
    items: ['Skyrim Special Edition', 'Fallout 4'],
  },
  {
    label: 'Release Milestones (In Progress)',
    done: false,
    items: [
      'Stable Release 1.0.0',
      'More DX9/DX10/DX11 titles, performance, memory management & stability',
    ],
  },
] as const

function HomePage() {
  const latestPosts = newsPosts.slice(0, 3)
  const [pageViews, setPageViews] = useState<number | null>(null)
  const [downloads, setDownloads] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    void recordHomePageView().then((count) => {
      if (active) setPageViews(count)
    })
    void getDownloadCount().then((count) => {
      if (active) setDownloads(count)
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/80 dxex-grid-bg">
        <div className="pointer-events-none absolute inset-0 dxex-hero-glow" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">
                <Sparkles className="size-3" />
                Active Development
              </Badge>
              <Badge variant="secondary">Windows 10 / 11 · Direct3D 12</Badge>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              DirectX Extended.
              <span className="mt-1 block bg-gradient-to-r from-[#8a540c] via-[#b87920] to-[#6e4209] bg-clip-text text-transparent dark:from-[#f3cf7a] dark:via-[#e0a84e] dark:to-[#c98b2c]">
                Classic APIs on Native D3D12.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              DXEX is a high-performance graphics translation layer suite translating{' '}
              <strong className="font-semibold text-foreground">Direct3D 9</strong>,{' '}
              <strong className="font-semibold text-foreground">Direct3D 10</strong>, and{' '}
              <strong className="font-semibold text-foreground">Direct3D 11</strong> directly to{' '}
              <strong className="font-semibold text-foreground">native Direct3D 12</strong> with
              ultra-low CPU overhead, modern memory management, and stutter-free shader caching.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link to="/download">
                  <Download className="size-4" />
                  Download
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                className="border border-[#FF5E5B]/60 bg-[#FF5E5B] text-white hover:bg-[#E74C49]"
              >
                <a
                  href={siteConfig.links.kofi}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Donate to DXEX on Ko-fi"
                >
                  <KofiIcon className="size-4" />
                  <span>Donate</span>
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/games">
                  <Gamepad2 className="size-4" />
                  Tested Games ({games.length})
                </Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#e0a84e]/25 bg-[#0c0d0e] shadow-2xl shadow-[#e0a84e]/10">
              <img
                src={withBasePath(siteConfig.heroBannerPath)}
                alt="DX9, DX10 and DX11 translated directly to DX12"
                width={1671}
                height={941}
                fetchPriority="high"
                decoding="sync"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Snapshot Stats */}
      <section className="border-b border-border/80 bg-card/40">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-border/70 lg:grid-cols-5 xl:border-x xl:border-border/70">
          <div className="col-span-2 bg-card px-4 py-5 sm:px-5 lg:col-span-1 lg:px-4 xl:px-6">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Source APIs
            </p>
            <p className="mt-1 font-mono text-lg font-bold whitespace-nowrap text-foreground xl:text-xl">
              D3D9 / 10 / 11
            </p>
          </div>
          <div className="bg-card px-4 py-5 sm:px-5 lg:px-4 xl:px-6">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Target Runtime
            </p>
            <p className="mt-1 font-mono text-lg font-bold whitespace-nowrap text-primary xl:text-xl">
              Native D3D12
            </p>
          </div>
          <div className="bg-card px-4 py-5 sm:px-5 lg:px-4 xl:px-6">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Tracked Games
            </p>
            <p className="mt-1 font-mono text-lg font-bold whitespace-nowrap text-foreground xl:text-xl">
              {games.length}
            </p>
          </div>
          <div className="bg-card px-4 py-5 sm:px-5 lg:px-4 xl:px-6">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Page Views
            </p>
            <p className="mt-1 font-mono text-lg font-bold whitespace-nowrap tabular-nums text-foreground xl:text-xl">
              {formatCounter(pageViews)}
            </p>
          </div>
          <div className="bg-card px-4 py-5 sm:px-5 lg:px-4 xl:px-6">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Downloads
            </p>
            <p className="mt-1 font-mono text-lg font-bold whitespace-nowrap tabular-nums text-foreground xl:text-xl">
              {formatCounter(downloads)}
            </p>
          </div>
        </div>
      </section>

      {/* Pipeline Overview */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <Badge variant="secondary" className="mb-3">
            Architecture
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight">
            One core engine across three generations of DirectX
          </h2>
          <p className="mt-2 text-muted-foreground">
            Direct translation straight into the Direct3D 12 runtime and native DXGI swapchain
            for NVIDIA, AMD, and Intel hardware.
          </p>
        </div>

        <Card className="mt-8 overflow-hidden border-primary/20 bg-card/70">
          <CardContent className="p-6 sm:p-8">
            <div className="flex flex-col items-center gap-4">
              <div className="w-full max-w-3xl rounded-xl border border-border bg-background/80 p-4 text-center">
                <p className="font-mono text-xs tracking-wider text-primary uppercase">
                  Game Application (x86 / x64)
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  e.g., Skyrim LE, Fallout: New Vegas, Crysis, Skyrim SE, Fallout 4
                </p>
              </div>

              <ArrowDown className="size-5 text-primary" />

              <div className="grid w-full max-w-4xl gap-3 sm:grid-cols-3">
                {[
                  { title: 'D3D9 → D3D12', desc: 'Direct3D 9 Translation' },
                  { title: 'D3D10 → D3D12', desc: 'Direct3D 10 Translation' },
                  { title: 'D3D11 → D3D12', desc: 'Direct3D 11 Translation' },
                ].map((layer) => (
                  <div
                    key={layer.title}
                    className="rounded-xl border border-[#e0a84e]/30 bg-[#e0a84e]/5 p-4 text-center"
                  >
                    <p className="font-mono text-sm font-bold text-primary">{layer.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{layer.desc}</p>
                  </div>
                ))}
              </div>

              <ArrowDown className="size-5 text-primary" />

              <div className="w-full max-w-3xl rounded-xl border border-primary/40 bg-gradient-to-r from-[#e0a84e]/12 via-[#c98b2c]/8 to-[#e0a84e]/12 p-5 text-center">
                <p className="font-mono text-sm font-bold tracking-tight text-foreground">
                  DXEX Direct3D 12 Core Engine
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline">Native DXBC / DXIL pipeline state compilation</Badge>
                  <Badge variant="outline">Native DXGI Presentation (IDXGISwapChain3/4)</Badge>
                </div>
              </div>

              <ArrowDown className="size-5 text-primary" />

              <div className="flex w-full max-w-3xl items-center justify-center gap-3 rounded-xl border border-border bg-background/80 p-4 text-center">
                <Cpu className="size-5 text-primary" />
                <div>
                  <p className="text-sm font-semibold">Direct3D 12 Hardware Driver &amp; GPU</p>
                  <p className="text-xs text-muted-foreground">NVIDIA · AMD · Intel</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Capabilities */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {capabilities.map(({ api, title, icon: Icon, points }) => (
            <Card key={api} className="h-full transition-colors hover:border-primary/40">
              <CardHeader>
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex size-10 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <Badge variant="outline" className="font-mono text-xs">
                    {api}
                  </Badge>
                </div>
                <CardTitle>{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                  {points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Roadmap */}
      <section className="border-y border-border/80 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="secondary" className="mb-3">
                Roadmap
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight">Progress toward 1.0.0</h2>
            </div>
            <Button asChild variant="outline">
              <Link to="/games">
                Browse all {games.length} tracked games
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {roadmapGroups.map((group) => (
              <Card key={group.label}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    {group.done ? (
                      <CheckCircle2 className="size-4 text-emerald-500" />
                    ) : (
                      <Clock className="size-4 text-amber-500" />
                    )}
                    <CardTitle className="text-base">{group.label}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {group.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Latest News */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="secondary" className="mb-3">
              News &amp; Releases
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight">Latest updates</h2>
            <CardDescription className="mt-1">
              Release highlights, announcements, and DXEX milestones.
            </CardDescription>
          </div>
          <Button asChild variant="outline">
            <Link to="/news">
              All news
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {latestPosts.map((post) => (
            <NewsCard key={post.slug} post={post} />
          ))}
        </div>
      </section>
    </div>
  )
}
