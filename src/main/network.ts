import type { OnlinePlayStatus } from '@shared/types'
import { USER_AGENT } from './util'

// This endpoint answers 401 with JSON when Minecraft services are reachable.
// A captive portal or a firewall that blocks the service usually returns an
// HTML page instead, so the content type is part of the check.
const PROBE_URL = 'https://api.minecraftservices.com/minecraft/profile'
const CACHE_MS = 30_000
const TIMEOUT_MS = 5_000

let cache: { at: number; value: OnlinePlayStatus } | null = null
let inflight: Promise<OnlinePlayStatus> | null = null

function offlineStatus(): OnlinePlayStatus {
  return {
    available: false,
    checkedAt: Date.now(),
    message: 'Minecraft online services are blocked on this network.'
  }
}

async function probe(): Promise<OnlinePlayStatus> {
  try {
    const response = await fetch(PROBE_URL, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS)
    })
    const contentType = (response.headers.get('content-type') ?? '').toLowerCase()
    const available =
      response.status === 401 ||
      response.status === 404 ||
      (response.ok && contentType.includes('json'))
    return {
      available,
      checkedAt: Date.now(),
      message: available
        ? 'Online play is available on this network.'
        : 'Minecraft online services are blocked on this network.'
    }
  } catch {
    return offlineStatus()
  }
}

/**
 * Checks whether Minecraft's online services can be reached. The result is
 * cached briefly so the launcher, Home banner and launch preflight share one
 * probe instead of stalling every action on a slow network.
 */
export async function checkOnlinePlay(force = false): Promise<OnlinePlayStatus> {
  if (!force && cache && Date.now() - cache.at < CACHE_MS) return cache.value
  if (inflight) return inflight
  inflight = probe()
    .then((value) => {
      cache = { at: Date.now(), value }
      return value
    })
    .finally(() => {
      inflight = null
    })
  return inflight
}
