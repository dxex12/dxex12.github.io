import { siteConfig } from '@/config/site'

type CounterResponse = {
  value?: unknown
}

function parseCounterValue(data: CounterResponse): number | null {
  return typeof data?.value === 'number' && Number.isFinite(data.value) && data.value >= 0
    ? Math.floor(data.value)
    : null
}

function buildCounterUrl(action: 'get' | 'hit', key: string): string {
  const { baseUrl, namespace } = siteConfig.counters
  return `${baseUrl}/${action}/${encodeURIComponent(namespace)}/${encodeURIComponent(key)}`
}

export async function getCounter(key: string): Promise<number | null> {
  try {
    const response = await fetch(buildCounterUrl('get', key), {
      method: 'GET',
      cache: 'no-store',
    })
    if (response.status === 404) {
      return 0
    }
    if (!response.ok) {
      return null
    }
    const data = (await response.json()) as CounterResponse
    return parseCounterValue(data)
  } catch {
    return null
  }
}

export async function hitCounter(key: string): Promise<number | null> {
  try {
    const response = await fetch(buildCounterUrl('hit', key), {
      method: 'GET',
      cache: 'no-store',
      keepalive: true,
    })
    if (!response.ok) {
      return null
    }
    const data = (await response.json()) as CounterResponse
    return parseCounterValue(data)
  } catch {
    return null
  }
}

let homePageViewPromise: Promise<number | null> | null = null

export function recordHomePageView(): Promise<number | null> {
  if (!homePageViewPromise) {
    const { pageViewsKey } = siteConfig.counters
    homePageViewPromise = import.meta.env.DEV
      ? getCounter(pageViewsKey)
      : hitCounter(pageViewsKey)
  }
  return homePageViewPromise
}

export function getDownloadCount(): Promise<number | null> {
  return getCounter(siteConfig.counters.downloadsKey)
}

export function incrementDownloadCount(): Promise<number | null> {
  const { downloadsKey } = siteConfig.counters
  return import.meta.env.DEV ? getCounter(downloadsKey) : hitCounter(downloadsKey)
}

export function formatCounter(value: number | null): string {
  return value === null ? '—' : value.toLocaleString()
}
