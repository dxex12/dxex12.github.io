import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  buildSteamFallbackUrl,
  buildSteamHeaderUrl,
  deriveNewsSlug,
  extractApis,
  extractImageUrl,
  paginateItems,
  parseGamesMarkdown,
} from '../plugins/content-parsers.mjs'

test('parseGamesMarkdown loads all 22 entries from content/games.md with Steam URLs', () => {
  const gamesPath = path.resolve(import.meta.dirname, '../content/games.md')
  const markdown = fs.readFileSync(gamesPath, 'utf8')
  const parsed = parseGamesMarkdown(markdown)

  assert.equal(parsed.length, 22)

  for (const game of parsed) {
    assert.ok(game.name.length > 0, 'game name must be non-empty')
    assert.match(String(game.steamAppId), /^\d+$/, `${game.name} must have numeric Steam AppID`)
    assert.match(String(game.added), /^\d{4}-\d{2}-\d{2}$/, `${game.name} must have YYYY-MM-DD added date`)
    assert.equal(game.imageUrl, buildSteamHeaderUrl(game.steamAppId))
    assert.equal(game.fallbackImageUrl, buildSteamFallbackUrl(game.steamAppId))
    assert.ok(game.apis.length > 0)
  }

  assert.equal(parsed[0].added, '2027-01-01')
  assert.equal(parsed.at(-1).added, '2026-12-18')

  const daysGone = parsed.find((item) => item.name === 'Days Gone')
  assert.equal(daysGone?.added, '2027-01-01')

  const deadSpace3 = parsed.find((item) => item.name === 'Dead Space 3')
  assert.equal(deadSpace3?.added, '2026-12-21')

  const arkhamCity = parsed.find((item) => item.name === 'Batman: Arkham City')
  assert.ok(arkhamCity)
  assert.deepEqual(arkhamCity.apis, ['D3D9', 'D3D11'])
  assert.equal(arkhamCity.arch, '32-bit')
  assert.equal(arkhamCity.added, '2026-12-23')

  const crysis = parsed.find((item) => item.name === 'Crysis (Crysis 1)')
  assert.ok(crysis)
  assert.deepEqual(crysis.apis, ['D3D10'])
  assert.equal(crysis.arch, '64-bit')
  assert.equal(crysis.added, '2026-12-18')
})

test('parseGamesMarkdown handles explicit Steam URLs, markdown images, and escaped pipes', () => {
  const sample = `
| Game | Steam AppID | Image | API | Arch | Notes | Added |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| *Game One* | 100 | https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/100/header.jpg | D3D9 | 32-bit | Note \\| with pipe | 2026-12-20 |
| Game Two | 200 | ![Cover](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/200/header.jpg) | D3D11 (64-bit) | | | 2027-01-01 |
| Game Three | | | D3D10 | | Non-Steam | |
`
  const parsed = parseGamesMarkdown(sample)
  assert.equal(parsed.length, 3)
  assert.equal(parsed[0].name, 'Game Two')
  assert.equal(parsed[1].name, 'Game One')
  assert.equal(parsed[2].name, 'Game Three')

  const one = parsed.find((item) => item.name === 'Game One')
  const two = parsed.find((item) => item.name === 'Game Two')
  const three = parsed.find((item) => item.name === 'Game Three')

  assert.equal(
    one.imageUrl,
    'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/100/header.jpg',
  )
  assert.equal(one.notes, 'Note | with pipe')
  assert.equal(one.added, '2026-12-20')
  assert.equal(two.imageUrl, buildSteamHeaderUrl('200'))
  assert.equal(two.arch, '64-bit')
  assert.equal(two.added, '2027-01-01')
  assert.equal(three.imageUrl, '')
  assert.equal(three.steamAppId, undefined)
  assert.equal(three.added, undefined)
})

test('extractImageUrl and extractApis parse edge cases', () => {
  assert.equal(extractImageUrl(''), '')
  assert.equal(extractImageUrl('—'), '')
  assert.equal(
    extractImageUrl('![Skyrim](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/72850/header.jpg)'),
    'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/72850/header.jpg',
  )
  assert.deepEqual(extractApis('D3D9 / D3D11 (32-bit) / D3D9'), ['D3D9', 'D3D11'])
  assert.deepEqual(extractApis('Unknown'), ['Other'])
})

test('deriveNewsSlug strips date prefix and respects explicit frontmatter slug', () => {
  assert.equal(deriveNewsSlug('2026-12-23-introducing-dxex.md'), 'introducing-dxex')
  assert.equal(deriveNewsSlug('2026-12-23-anything.md', 'Custom Slug!'), 'custom-slug')
})

test('paginateItems slices accurately at 50 items per page', () => {
  const empty = paginateItems([], 1, 50)
  assert.deepEqual(empty, {
    pageItems: [],
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    startItem: 0,
    endItem: 0,
  })

  const items19 = Array.from({ length: 19 }, (_, i) => i + 1)
  const p19 = paginateItems(items19, 3, 50)
  assert.equal(p19.currentPage, 1)
  assert.equal(p19.totalPages, 1)
  assert.equal(p19.pageItems.length, 19)
  assert.equal(p19.startItem, 1)
  assert.equal(p19.endItem, 19)

  const items50 = Array.from({ length: 50 }, (_, i) => i + 1)
  assert.equal(paginateItems(items50, 1, 50).totalPages, 1)

  const items51 = Array.from({ length: 51 }, (_, i) => i + 1)
  assert.equal(paginateItems(items51, 1, 50).totalPages, 2)
  assert.equal(paginateItems(items51, 2, 50).pageItems.length, 1)

  const items125 = Array.from({ length: 125 }, (_, i) => i + 1)
  const page1 = paginateItems(items125, 1, 50)
  const page2 = paginateItems(items125, 2, 50)
  const page3 = paginateItems(items125, 3, 50)
  const clamped = paginateItems(items125, 99, 50)

  assert.equal(page1.startItem, 1)
  assert.equal(page1.endItem, 50)
  assert.equal(page2.startItem, 51)
  assert.equal(page2.endItem, 100)
  assert.equal(page3.startItem, 101)
  assert.equal(page3.endItem, 125)
  assert.equal(page3.pageItems.length, 25)
  assert.equal(clamped.currentPage, 3)
})
