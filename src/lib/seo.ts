import { siteConfig } from '@/config/site'

const KNOWN_IMAGE_DIMENSIONS: Record<string, { width: number; height: number }> = {
  '/images/dxex-og.jpg': { width: 1200, height: 630 },
  '/images/dx9-dx10-dx11-to-dx12.png': { width: 1671, height: 941 },
  '/images/dxex-0-17-0-showcase.png': { width: 1536, height: 1024 },
  '/images/dxex-0-18-0-showcase.png': { width: 1920, height: 1280 },
}

export function absoluteUrl(assetOrPath: string): string {
  if (/^https?:\/\//i.test(assetOrPath)) {
    return assetOrPath
  }
  const origin = siteConfig.siteUrl.replace(/\/+$/, '')
  const normalizedPath = assetOrPath.startsWith('/') ? assetOrPath : `/${assetOrPath}`
  return `${origin}${normalizedPath}`
}

function inferImageMimeType(imagePath: string): string {
  const lower = imagePath.toLowerCase()
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg'
  if (lower.endsWith('.webp')) return 'image/webp'
  return 'image/png'
}

export interface SeoHeadOptions {
  title: string
  description: string
  path: string
  type?: 'website' | 'article'
  image?: string
  imageAlt?: string
  publishedTime?: string
  author?: string
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>
}

export function buildSeoHead({
  title,
  description,
  path,
  type = 'website',
  image = siteConfig.ogImagePath,
  imageAlt = `${siteConfig.fullName} — Direct3D 9, 10 & 11 to Direct3D 12`,
  publishedTime,
  author,
  jsonLd,
}: SeoHeadOptions) {
  const canonicalUrl = absoluteUrl(path)
  const imageUrl = absoluteUrl(image)
  const dimensions = KNOWN_IMAGE_DIMENSIONS[image]
  const schemas = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : []

  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:site_name', content: siteConfig.name },
      { property: 'og:locale', content: 'en_US' },
      { property: 'og:type', content: type },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: canonicalUrl },
      { property: 'og:image', content: imageUrl },
      { property: 'og:image:secure_url', content: imageUrl },
      { property: 'og:image:type', content: inferImageMimeType(image) },
      { property: 'og:image:alt', content: imageAlt },
      ...(dimensions
        ? [
            { property: 'og:image:width', content: String(dimensions.width) },
            { property: 'og:image:height', content: String(dimensions.height) },
          ]
        : []),
      ...(type === 'article' && publishedTime
        ? [{ property: 'article:published_time', content: publishedTime }]
        : []),
      ...(type === 'article' && author
        ? [{ property: 'article:author', content: author }]
        : []),
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: imageUrl },
      { name: 'twitter:image:alt', content: imageAlt },
    ],
    links: [{ rel: 'canonical', href: canonicalUrl }],
    ...(schemas.length > 0
      ? {
          scripts: schemas.map((schema) => ({
            type: 'application/ld+json',
            children: JSON.stringify(schema),
          })),
        }
      : {}),
  }
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}
