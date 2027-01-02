export const STEAM_CDN_PRIMARY =
  'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps'
export const STEAM_CDN_FALLBACK =
  'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps'

export function buildSteamHeaderUrl(appId) {
  return `${STEAM_CDN_PRIMARY}/${appId}/header.jpg`
}

export function buildSteamFallbackUrl(appId) {
  return `${STEAM_CDN_FALLBACK}/${appId}/header.jpg`
}

export function buildSteamStoreUrl(appId) {
  return `https://store.steampowered.com/app/${appId}/`
}

export function slugify(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function deriveNewsSlug(fileName, frontmatterSlug) {
  if (typeof frontmatterSlug === 'string' && frontmatterSlug.trim()) {
    return slugify(frontmatterSlug.trim())
  }
  const withoutExt = fileName.replace(/\.md$/i, '')
  const withoutDatePrefix = withoutExt.replace(/^\d{4}-\d{2}-\d{2}-/, '')
  return slugify(withoutDatePrefix || withoutExt)
}

export function estimateReadingTimeMinutes(text) {
  const words = String(text ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

export function stripInlineMarkdown(value) {
  return String(value ?? '')
    .trim()
    .replace(/^\*+|\*+$/g, '')
    .replace(/^_+|_+$/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

export function extractImageUrl(rawCell) {
  const trimmed = String(rawCell ?? '').trim()
  if (!trimmed || trimmed === '-' || trimmed === '—') {
    return ''
  }

  const markdownMatch = trimmed.match(/^!\[[^\]]*]\(([^)\s]+)(?:\s+"[^"]*")?\)$/)
  if (markdownMatch?.[1]) {
    return markdownMatch[1].trim()
  }

  const linkMatch = trimmed.match(/^\[[^\]]*]\((https?:\/\/[^)\s]+)\)$/i)
  if (linkMatch?.[1]) {
    return linkMatch[1].trim()
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed
  }

  return ''
}

export function extractApis(rawApi) {
  const source = String(rawApi ?? '')
  const matches = source.match(/D3D(?:9|10|11)|DXGI/gi) ?? []
  const seen = new Set()
  const apis = []

  for (const match of matches) {
    const upper = match.toUpperCase()
    if (!seen.has(upper)) {
      seen.add(upper)
      apis.push(upper)
    }
  }

  if (apis.length === 0) {
    return ['Other']
  }

  return apis
}

export function extractArch(rawArch, rawApi) {
  const cleanArch = String(rawArch ?? '').trim()
  if (cleanArch && cleanArch !== '-' && cleanArch !== '—') {
    return cleanArch
  }

  const parenMatch = String(rawApi ?? '').match(/\(([^)]+)\)/)
  if (parenMatch?.[1]) {
    return parenMatch[1].trim()
  }

  return undefined
}

export function parseMarkdownTableRow(line) {
  let content = line.trim()
  if (content.startsWith('|')) {
    content = content.slice(1)
  }
  if (content.endsWith('|') && !content.endsWith('\\|')) {
    content = content.slice(0, -1)
  }

  const cells = []
  let current = ''

  for (let i = 0; i < content.length; i += 1) {
    const ch = content[i]
    if (ch === '\\' && content[i + 1] === '|') {
      current += '|'
      i += 1
      continue
    }
    if (ch === '|') {
      cells.push(current.trim())
      current = ''
      continue
    }
    current += ch
  }

  cells.push(current.trim())
  return cells
}

function isSeparatorRow(line) {
  const cells = parseMarkdownTableRow(line)
  if (cells.length === 0) return false
  return cells.every((cell) => /^:?-{3,}:?$/.test(cell))
}

function normalizeHeader(name) {
  return String(name ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export function parseGamesMarkdown(markdown) {
  const withoutComments = String(markdown ?? '').replace(/<!--[\s\S]*?-->/g, '')
  const lines = withoutComments.split(/\r?\n/)

  let headerIndex = -1
  for (let i = 0; i < lines.length - 1; i += 1) {
    if (lines[i].includes('|') && lines[i + 1].includes('|') && isSeparatorRow(lines[i + 1])) {
      headerIndex = i
      break
    }
  }

  if (headerIndex === -1) {
    return []
  }

  const headers = parseMarkdownTableRow(lines[headerIndex]).map(normalizeHeader)
  const colIndex = (candidates) =>
    headers.findIndex((header) => candidates.some((candidate) => header === candidate))

  const nameIdx = colIndex(['game', 'name', 'title'])
  const appIdIdx = colIndex(['steam appid', 'appid', 'app id', 'steam id', 'steam'])
  const imageIdx = colIndex(['image', 'cover', 'steam image', 'header image'])
  const apiIdx = colIndex(['api', 'apis', 'directx'])
  const archIdx = colIndex(['arch', 'architecture', 'bitness'])
  const notesIdx = colIndex(['notes', 'note', 'remarks'])
  const addedIdx = colIndex(['added', 'date', 'date added', 'added date'])

  if (nameIdx === -1) {
    throw new Error('content/games.md table must include a "Game" or "Name" column.')
  }

  const entries = []

  for (let i = headerIndex + 2; i < lines.length; i += 1) {
    const rawLine = lines[i].trim()
    if (!rawLine || !rawLine.includes('|')) {
      break
    }

    const cells = parseMarkdownTableRow(rawLine)
    const rawName = cells[nameIdx] ?? ''
    const name = stripInlineMarkdown(rawName)
    if (!name) {
      continue
    }

    const rawAppId = appIdIdx >= 0 ? String(cells[appIdIdx] ?? '').trim() : ''
    const steamAppId = /^\d+$/.test(rawAppId) ? rawAppId : undefined

    const rawImage = imageIdx >= 0 ? cells[imageIdx] : ''
    const explicitImageUrl = extractImageUrl(rawImage)
    const imageUrl = explicitImageUrl || (steamAppId ? buildSteamHeaderUrl(steamAppId) : '')
    const fallbackImageUrl = steamAppId ? buildSteamFallbackUrl(steamAppId) : undefined

    const apiLabelRaw = apiIdx >= 0 ? stripInlineMarkdown(cells[apiIdx] ?? '') : ''
    const apis = extractApis(apiLabelRaw)
    const apiLabel = apiLabelRaw || apis.join(' / ')

    const arch = extractArch(archIdx >= 0 ? cells[archIdx] : '', apiLabelRaw)
    const rawNotes = notesIdx >= 0 ? stripInlineMarkdown(cells[notesIdx] ?? '') : ''
    const notes = rawNotes && rawNotes !== '-' && rawNotes !== '—' ? rawNotes : undefined
    const rawAdded = addedIdx >= 0 ? stripInlineMarkdown(cells[addedIdx] ?? '') : ''
    const added = rawAdded && rawAdded !== '-' && rawAdded !== '—' ? rawAdded : undefined

    entries.push({
      id: `${slugify(name)}${steamAppId ? `-${steamAppId}` : ''}`,
      name,
      ...(steamAppId ? { steamAppId, steamStoreUrl: buildSteamStoreUrl(steamAppId) } : {}),
      imageUrl,
      ...(fallbackImageUrl && fallbackImageUrl !== imageUrl ? { fallbackImageUrl } : {}),
      apis,
      apiLabel,
      ...(arch ? { arch } : {}),
      ...(notes ? { notes } : {}),
      ...(added ? { added } : {}),
    })
  }

  return entries.sort((a, b) => {
    const aAdded = a.added ?? ''
    const bAdded = b.added ?? ''
    if (aAdded !== bAdded) {
      if (!aAdded) return 1
      if (!bAdded) return -1
      return bAdded.localeCompare(aAdded)
    }
    return a.name.localeCompare(b.name, 'en', { sensitivity: 'base', numeric: true })
  })
}

export function paginateItems(items, requestedPage, pageSize = 50) {
  const safePageSize = Math.max(1, pageSize)
  const totalItems = items.length
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize))
  const parsedPage = Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1
  const currentPage = Math.min(Math.max(1, parsedPage), totalPages)

  if (totalItems === 0) {
    return {
      pageItems: [],
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      startItem: 0,
      endItem: 0,
    }
  }

  const startOffset = (currentPage - 1) * safePageSize
  const pageItems = items.slice(startOffset, startOffset + safePageSize)

  return {
    pageItems,
    currentPage,
    totalPages,
    totalItems,
    startItem: startOffset + 1,
    endItem: startOffset + pageItems.length,
  }
}
