export const siteConfig = {
  name: 'DXEX',
  fullName: 'DXEX — DirectX Extended',
  tagline: 'Direct3D 9, 10 & 11 translated directly to native Direct3D 12 on Windows.',
  description:
    'DXEX (DirectX Extended) is a high-performance graphics translation layer suite translating legacy and modern DirectX APIs (D3D9, D3D10, D3D11) directly to native Direct3D 12 on Windows.',
  author: 'Rohit Kumar',
  licenseLabel: 'Closed Source',
  latestVersion: '0.19.0',
  latestReleaseDate: '2027-01-01',
  gamesPerPage: 50,
  counters: {
    baseUrl: 'https://abacus.jasoncameron.dev',
    namespace: 'dxex12.github.io',
    pageViewsKey: 'home-views',
    downloadsKey: 'downloads',
  },
  links: {
    github: 'https://github.com/dxex12/dxex',
    releases: 'https://github.com/dxex12/dxex/releases',
    issues: 'https://github.com/dxex12/dxex/issues',
    gamesSource: 'https://github.com/dxex12/dxex/blob/main/GAMES.md',
    changelog: 'https://github.com/dxex12/dxex/blob/main/CHANGELOG.md',
    license: 'https://github.com/dxex12/dxex/blob/main/LICENSE',
    kofi: 'https://ko-fi.com/rohitdev',
    patreon: 'https://www.patreon.com/cw/RohitDev',
    discord: 'https://discord.gg/TyyDD3C7wQ',
    linktree: 'https://linktr.ee/rohitdev1',
    nexusDownload: 'https://www.nexusmods.com/site/mods/3132',
    solmods: 'https://solmods.com/',
    solmodsDownload:
      'https://solmods.com/modding-tools/5-dxex-common-d3d12-graphic-api-translation',
    zuvLang: 'https://zuv-lang.github.io/',
  },
  siteUrl: 'https://dxex12.github.io',
  heroBannerPath: '/images/dx9-dx10-dx11-to-dx12.png',
  ogImagePath: '/images/dxex-og.jpg',
} as const

export function withBasePath(assetPath: string): string {
  const base = import.meta.env.BASE_URL || '/'
  if (/^https?:\/\//i.test(assetPath)) {
    return assetPath
  }
  const normalizedBase = base.endsWith('/') ? base : `${base}/`
  const normalizedPath = assetPath.startsWith('/') ? assetPath.slice(1) : assetPath
  return `${normalizedBase}${normalizedPath}`
}
