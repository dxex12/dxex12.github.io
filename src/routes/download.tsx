import { useEffect, useState, type MouseEvent } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  Bug,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FolderOpen,
  Gamepad2,
  MonitorCheck,
  Trash2,
} from 'lucide-react'
import { GithubIcon, KofiIcon } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { siteConfig } from '@/config/site'
import { formatCounter, getDownloadCount, incrementDownloadCount } from '@/lib/counters'
import { buildBreadcrumbSchema, buildSeoHead } from '@/lib/seo'

export const Route = createFileRoute('/download')({
  head: () =>
    buildSeoHead({
      title: `Download — ${siteConfig.fullName}`,
      description:
        'Download the latest DXEX binaries from GitHub Releases, Nexus Mods, or SolMods, follow installation steps, view setup remarks for ReShade, ENB, and HDR, and review dxex.ini configuration options.',
      path: '/download/',
      jsonLd: buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Download', path: '/download/' },
      ]),
    }),
  component: DownloadPage,
})

const dxexIniSnippet = `[dxex]
# Pipeline state caching
enableStateCache = True

# ENB Series compatibility (enable when using ENB)
enb = False

# Non-tearing presentation without capping FPS when Vsync is off
tearFree = Auto

# DXBC-to-DXIL shader translation for Direct3D 12 pipelines
useDxil = Auto

# Diagnostic HUD overlay (e.g. "fps,frametimes", "1", "full")
# hud =

# HDR output example (enable HDR in Windows display settings first)
# colorSpace = r10g10b10a2_hdr

# Enable logging to dxex.log for bug reports
enableLogs = False

[d3d9]
# Optional frame rate limiter (-1 = disabled, 0 = refresh rate, or target FPS)
# maxFrameRate = 0`

function DownloadPage() {
  const [copied, setCopied] = useState(false)
  const [downloads, setDownloads] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    void getDownloadCount().then((count) => {
      if (active) setDownloads(count)
    })
    return () => {
      active = false
    }
  }, [])

  const handleDownloadClick = () => {
    void incrementDownloadCount().then((count) => {
      if (count !== null) setDownloads(count)
    })
  }

  const handleDownloadAuxClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button === 1) {
      handleDownloadClick()
    }
  }

  const handleCopyIni = async () => {
    try {
      await navigator.clipboard.writeText(dxexIniSnippet)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">
          Official Release Portal
        </Badge>
        <h1 className="text-4xl font-extrabold tracking-tight">Download DXEX</h1>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          Compiled binary releases are distributed exclusively through the official releases
          portal.
        </p>
      </div>

      {/* Latest release hero card */}
      <Card className="mt-8 border-primary/35 bg-gradient-to-br from-[#e0a84e]/10 via-card to-card">
        <CardHeader className="sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">Latest Release</Badge>
              <Badge variant="outline">Windows 10 / 11</Badge>
              <Badge variant="secondary">Direct3D 12</Badge>
            </div>
            <CardTitle className="text-2xl">Latest DXEX Release</CardTitle>
            <CardDescription className="max-w-2xl">
              Get the newest compiled release archive for D3D9, D3D10, and D3D11 translation
              directly to native Direct3D 12 from GitHub, Nexus Mods, or SolMods.
            </CardDescription>
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:mt-0 sm:shrink-0">
            <Button asChild size="lg">
              <a
                href={siteConfig.links.releases}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleDownloadClick}
                onAuxClick={handleDownloadAuxClick}
              >
                <GithubIcon className="size-4" />
                Download from GitHub
                <ExternalLink className="size-3.5" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a
                href={siteConfig.links.nexusDownload}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleDownloadClick}
                onAuxClick={handleDownloadAuxClick}
              >
                <Download className="size-4" />
                Download from Nexus Mods
                <ExternalLink className="size-3.5" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a
                href={siteConfig.links.solmodsDownload}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleDownloadClick}
                onAuxClick={handleDownloadAuxClick}
              >
                <Download className="size-4" />
                Download on SolMods
                <ExternalLink className="size-3.5" />
              </a>
            </Button>
            <p className="flex items-center justify-center gap-1.5 pt-0.5 text-xs text-muted-foreground tabular-nums">
              <Download className="size-3" />
              <span>{formatCounter(downloads)} downloads</span>
            </p>
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3 pt-0">
          <Button asChild variant="outline" size="sm">
            <Link to="/news">
              Read release notes
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a
              href={siteConfig.links.changelog}
              target="_blank"
              rel="noopener noreferrer"
            >
              Full CHANGELOG.md
              <ExternalLink className="size-3" />
            </a>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/games">
              <Gamepad2 className="size-4" />
              View Tested Games
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Support Development */}
      <Card className="mt-8 border-primary/30 bg-gradient-to-br from-[#e0a84e]/10 via-card to-card">
        <CardHeader>
          <Badge variant="outline" className="w-fit border-primary/40 text-primary">
            Support Development
          </Badge>
          <CardTitle className="text-2xl">Help keep DXEX moving forward</CardTitle>
          <CardDescription className="text-sm leading-relaxed">
            Support ongoing development of DXEX with a donation on Ko-fi.
          </CardDescription>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>

      {/* System Requirements */}
      <Card className="mt-8">
        <CardHeader>
          <div className="flex items-center gap-2 text-primary">
            <MonitorCheck className="size-5" />
            <CardTitle>System Requirements</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            <li>
              <strong className="text-foreground">Operating System:</strong> Windows 10 or
              Windows 11 (64-bit).
            </li>
            <li>
              <strong className="text-foreground">GPU:</strong> Direct3D 12–capable graphics
              hardware (NVIDIA, AMD, or Intel) with up-to-date drivers.
            </li>
            <li>
              <strong className="text-foreground">32-bit Games (D3D9):</strong> A 4GB (LAA)
              patch is recommended for heavy 32-bit titles where default 2GB VAS is tight.
            </li>
            <li>
              <strong className="text-foreground">Supported APIs:</strong> Direct3D 9,
              Direct3D 10 / 10.1, and Direct3D 11 translated to native Direct3D 12.
            </li>
          </ul>
        </CardContent>
      </Card>

      {/* Installation */}
      <section className="mt-12" id="installation">
        <div className="mb-4 space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Installation</h2>
          <p className="text-sm text-muted-foreground">
            Extract the release archive, match the game&apos;s architecture (<code>x32</code> or{' '}
            <code>x64</code>), and copy the required files next to the game executable.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01',
              title: 'Download & Extract',
              desc: 'Download the latest DXEX release from SolMods and extract the zip archive.',
            },
            {
              step: '02',
              title: 'Pick Architecture',
              desc: 'Open x32 for 32-bit games or x64 for 64-bit games (use game-specific folders such as Crysis1 when included).',
            },
            {
              step: '03',
              title: 'Copy Next to Game EXE',
              desc: 'Copy the DLLs for your game’s DirectX API along with dxil.dll and the D3D12\\ subfolder beside the game executable.',
            },
            {
              step: '04',
              title: 'Configure & Launch',
              desc: 'Optionally place dxex.ini in the same folder to tune settings, enable HDR/ENB, or turn on logs, then launch the game.',
            },
          ].map((item) => (
            <Card key={item.step} className="gap-3 py-5">
              <CardHeader className="px-5">
                <span className="font-mono text-xs font-bold text-primary">
                  STEP {item.step}
                </span>
                <CardTitle className="text-base">{item.title}</CardTitle>
              </CardHeader>
              <CardContent className="px-5 text-sm leading-relaxed text-muted-foreground">
                {item.desc}
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-6 overflow-hidden">
          <CardHeader>
            <div className="flex items-center gap-2 text-primary">
              <FolderOpen className="size-5" />
              <CardTitle className="text-base">Files to Copy by API</CardTitle>
            </div>
            <CardDescription>
              Keep <code>D3D12Core.dll</code> inside the <code>D3D12\</code> subfolder next to the
              game executable — do not flatten it into the root game folder.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>API</TableHead>
                  <TableHead>Archive Folder</TableHead>
                  <TableHead>Files to Copy</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium whitespace-nowrap">D3D9</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <code className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
                      x32\
                    </code>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    <code className="font-mono text-xs text-foreground">d3d9.dll</code>,{' '}
                    <code className="font-mono text-xs text-foreground">dxbcSigner.dll</code>,{' '}
                    <code className="font-mono text-xs text-foreground">dxil.dll</code>,{' '}
                    <code className="font-mono text-xs text-foreground">D3D12\D3D12Core.dll</code>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium whitespace-nowrap">D3D10</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    <code className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                      x32\
                    </code>{' '}
                    or{' '}
                    <code className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                      x64\
                    </code>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    <code className="font-mono text-xs text-foreground">d3d10core.dll</code>,{' '}
                    <code className="font-mono text-xs text-foreground">d3d11.dll</code>,{' '}
                    <code className="font-mono text-xs text-foreground">dxgi.dll</code>,{' '}
                    <code className="font-mono text-xs text-foreground">dxil.dll</code>,{' '}
                    <code className="font-mono text-xs text-foreground">D3D12\D3D12Core.dll</code>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium whitespace-nowrap">D3D11</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    <code className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                      x32\
                    </code>{' '}
                    or{' '}
                    <code className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                      x64\
                    </code>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    <code className="font-mono text-xs text-foreground">d3d11.dll</code>,{' '}
                    <code className="font-mono text-xs text-foreground">dxgi.dll</code>,{' '}
                    <code className="font-mono text-xs text-foreground">dxil.dll</code>,{' '}
                    <code className="font-mono text-xs text-foreground">D3D12\D3D12Core.dll</code>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="mt-4 flex flex-col gap-3 rounded-lg border bg-muted/40 px-4 py-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2">
            <Trash2 className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong className="text-foreground">Uninstall:</strong> Delete the copied DXEX DLL
              files, the <code>D3D12\</code> folder, and any optional <code>dxex.ini</code> or{' '}
              <code>dxex.log</code> from the game directory.
            </span>
          </p>
        </div>
      </section>

      {/* Setup notes tabs */}
      <section className="mt-12">
        <div className="mb-4 space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Setup &amp; Configuration Notes</h2>
          <p className="text-sm text-muted-foreground">
            Official remarks from the DXEX changelog and default <code>dxex.ini</code> profile.
          </p>
        </div>

        <Tabs defaultValue="reshade">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="reshade">ReShade</TabsTrigger>
            <TabsTrigger value="enb">ENB</TabsTrigger>
            <TabsTrigger value="hdr">HDR</TabsTrigger>
            <TabsTrigger value="ini">dxex.ini</TabsTrigger>
          </TabsList>

          <TabsContent value="reshade">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">ReShade Setup Remarks</CardTitle>
                <CardDescription>
                  Follow the instructions matching the translation API used by your game.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <div className="rounded-lg border bg-muted/40 p-4">
                  <p className="font-semibold text-foreground">Direct3D 9 Games</p>
                  <p className="mt-1">
                    While setting up ReShade, select <strong>DirectX 10/11/12</strong> instead
                    of DirectX 9.
                  </p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-4">
                  <p className="font-semibold text-foreground">Direct3D 10 / 11 Games</p>
                  <p className="mt-1">
                    First run ReShade setup, then rename ReShade&apos;s{' '}
                    <code className="rounded border bg-background px-1.5 py-0.5 font-mono text-xs">
                      dxgi.dll
                    </code>{' '}
                    to{' '}
                    <code className="rounded border bg-background px-1.5 py-0.5 font-mono text-xs">
                      d3d12.dll
                    </code>
                    .
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="enb">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">ENB Configuration</CardTitle>
                <CardDescription>
                  ENB support is available for supported titles including Skyrim Special Edition
                  and Fallout 4.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>
                  1. Open <code className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">dxex.ini</code>{' '}
                  and set <code className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">enb = true</code>{' '}
                  under <code className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">[dxex]</code>.
                </p>
                <p>
                  2. Configure DXEX&apos;s{' '}
                  <code className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
                    d3d11.dll
                  </code>{' '}
                  as the proxy library in{' '}
                  <code className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
                    enblocal.ini
                  </code>
                  .
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="hdr">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">HDR Output</CardTitle>
                <CardDescription>
                  DXEX supports 10-bit HDR swapchain color spaces on compatible displays.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>1. Enable HDR in Windows monitor / display settings.</p>
                <p>
                  2. Set{' '}
                  <code className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
                    colorSpace = r10g10b10a2_hdr
                  </code>{' '}
                  under <code className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">[dxex]</code>{' '}
                  in <code className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">dxex.ini</code>.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ini">
            <Card>
              <CardHeader className="flex-row items-center justify-between gap-4">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <FileCode2 className="size-4 text-primary" />
                    Starter dxex.ini
                  </CardTitle>
                  <CardDescription>
                    Place next to the game executable to customize DXEX runtime behavior.
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={handleCopyIni}>
                  {copied ? (
                    <>
                      <Check className="size-3.5 text-emerald-500" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" />
                      Copy
                    </>
                  )}
                </Button>
              </CardHeader>
              <CardContent>
                <pre className="overflow-x-auto rounded-lg border bg-[#0c0d0e] p-4 font-mono text-xs leading-relaxed text-[#ece8df]">
                  <code>{dxexIniSnippet}</code>
                </pre>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </section>

      <Separator className="my-12" />

      {/* Reporting bugs */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-primary">
            <Bug className="size-5" />
            <CardTitle>Found an issue?</CardTitle>
          </div>
          <CardDescription>
            Open a report on GitHub Issues with the following details for faster triage:
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
            <li>Game title &amp; edition</li>
            <li>Translation layer used (D3D9, D3D10, or D3D11 → D3D12)</li>
            <li>GPU model, driver version, and Windows version</li>
            <li>
              Attached <code>dxex.log</code> (set <code>enableLogs = True</code> in{' '}
              <code>dxex.ini</code>) and screenshots if visual
            </li>
          </ul>
          <Button asChild variant="outline">
            <a
              href={siteConfig.links.issues}
              target="_blank"
              rel="noopener noreferrer"
            >
              <GithubIcon className="size-4" />
              Open GitHub Issues
              <ExternalLink className="size-3.5" />
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
