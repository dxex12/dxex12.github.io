import type { GameApi, GameEntry, PaginationResult } from '../src/types/content'

export const STEAM_CDN_PRIMARY: string
export const STEAM_CDN_FALLBACK: string
export function buildSteamHeaderUrl(appId: string): string
export function buildSteamFallbackUrl(appId: string): string
export function buildSteamStoreUrl(appId: string): string
export function slugify(value: string): string
export function deriveNewsSlug(fileName: string, frontmatterSlug?: unknown): string
export function estimateReadingTimeMinutes(text: string): number
export function stripInlineMarkdown(value: string): string
export function extractImageUrl(rawCell: string): string
export function extractApis(rawApi: string): GameApi[]
export function extractArch(rawArch: string, rawApi: string): string | undefined
export function parseMarkdownTableRow(line: string): string[]
export function parseGamesMarkdown(markdown: string): GameEntry[]
export function paginateItems<T>(
  items: T[],
  requestedPage: number,
  pageSize?: number,
): PaginationResult<T>
