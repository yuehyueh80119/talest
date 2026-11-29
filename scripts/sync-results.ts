/**
 * Syncs TALEST members' Grand Archive tournament results from the official Omnidex API.
 *
 *   node scripts/sync-results.ts             daily run: scan new event IDs + recheck pending events
 *   node scripts/sync-results.ts --backfill  also (re)import every past event listed on each member's
 *                                            Fractal of Insight page, and refresh every stored event
 *   node scripts/sync-results.ts --site-only rebuild the site summary from data/results.json
 *
 * Omnidex has no "events for a player" endpoint, only "event by ID". So:
 *  - backfill reads each member's event IDs from fractalofin.site/player/<id>.html (one page each),
 *  - daily runs walk forward from the highest event ID seen, and keep events that have not
 *    finished yet in a pending list to check again on (or after) their date.
 *
 * Writes data/results.json (every event, the script's own store), data/sync-state.json (scan state)
 * and src/data/generated/site-results.json (the small summary the website bundles).
 * If anything goes wrong the previous files are left untouched.
 */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { roster } from '../src/data/roster.ts'
import type {
  EventTier,
  SiteNotableResult,
  SiteResults,
  SyncedEventResult,
  SyncedPlayer,
  SyncedResults,
  SyncedUpcomingEvent,
} from '../src/types/index.ts'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const RESULTS_PATH = resolve(ROOT, 'data/results.json')
const SITE_PATH = resolve(ROOT, 'src/data/generated/site-results.json')
const STATE_PATH = resolve(ROOT, 'data/sync-state.json')

const API = 'https://api.gatcg.com/omnidex/events'
const FRACTAL = 'https://fractalofin.site/player'
const USER_AGENT = 'team-site-results-sync/1.0'
const DELAY_MS = 350
/** Stop scanning forward after this many event IDs in a row don't exist yet. */
const MAX_MISSES = 40
/** On the very first daily scan, start this far below the highest backfilled event ID. */
const FIRST_SCAN_OVERLAP = 600
/** Give up on events still unfinished this many days after their date. */
const PENDING_GRACE_DAYS = 21

/* ── API shapes (only the fields used here) ── */

interface ApiEvent {
  id: number
  name: string
  category: EventTier
  date: string
  status: string
  setting: 'online' | 'physical'
  teamSize?: number
  singleEliminationCutSize?: number | null
  players?: number[]
  host?: { name?: string; addressCountryCode?: string }
}

interface ApiStanding {
  id?: number
  name?: string
  finalPlacement: number | null
  statsWins: number
  statsLosses: number
  statsTies: number
  statsByes?: number
  statsGamesPlayed?: number
}

interface ApiTeam {
  name: string
  players: { id: number }[]
}

interface ApiEventPlayer {
  id: number
  username: string
  country: string
  /** Global ranking (by CP) as of this event */
  rank?: number
  scores?: { elo?: { value?: number } }
}

interface PendingEvent {
  id: number
  /** ISO date-time the event starts */
  date: string
}

interface SyncState {
  lastScannedId: number | null
  pending: PendingEvent[]
}

/* ── helpers ── */

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms))

let requestCount = 0

/** GET JSON; returns null on 404, retries on 429/5xx, throws otherwise. */
async function fetchJson<T>(url: string): Promise<T | null> {
  for (let attempt = 1; ; attempt++) {
    await sleep(DELAY_MS)
    requestCount++
    const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } })
    if (response.status === 404) return null
    if (response.ok) return (await response.json()) as T
    if ((response.status === 429 || response.status >= 500) && attempt < 4) {
      await sleep(2000 * attempt)
      continue
    }
    throw new Error(`${response.status} ${response.statusText} for ${url}`)
  }
}

async function fetchText(url: string): Promise<string | null> {
  await sleep(DELAY_MS)
  requestCount++
  const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`${response.status} ${response.statusText} for ${url}`)
  return response.text()
}

async function readJson<T>(path: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(path, 'utf8')) as T
  } catch {
    return fallback
  }
}

/** Write via a temp file so a crash never leaves half a file behind. */
async function writeJson(path: string, data: unknown) {
  await mkdir(dirname(path), { recursive: true })
  const temp = `${path}.tmp`
  await writeFile(temp, `${JSON.stringify(data, null, 2)}\n`)
  await rename(temp, path)
}

const isCanceled = (status: string) => status.startsWith('canceled')
const dayOf = (iso: string) => iso.slice(0, 10)
const daysSince = (iso: string) => (Date.now() - new Date(iso).getTime()) / 86_400_000

/* ── site summary ── */

const MAJOR_CATEGORIES = new Set<EventTier>(['regionals', 'ascent', 'nationals', 'worlds'])

/**
 * Categories left out of everything the site shows (totals, win rate, notable finishes, schedule).
 * They are still stored in data/results.json, so removing an entry here brings them back.
 * 'regular' = casual events: / practice events.
 */
const EXCLUDED_CATEGORIES = new Set<EventTier>(['regular'])

/**
 * A finish worth showing on the site (all events still count toward the win/loss totals):
 *  - any win, however small the event
 *  - top 4 of an event with 8+ entrants
 *  - making a top cut that is smaller than the field
 *  - top 10% (at least top 8) of a Regionals-or-bigger event, which roughly matches the finishes
 *    Fractal of Insight marks with ★ (national invite earned); the API doesn't report invites.
 */
function isNotable(result: SyncedEventResult) {
  const { placement, cutSize, entrants, category } = result
  if (placement === null) return false
  if (placement === 1) return true
  if (placement <= 4 && entrants >= 8) return true
  if (cutSize > 0 && cutSize < entrants && placement <= cutSize) return true
  return MAJOR_CATEGORIES.has(category) && placement <= Math.max(8, Math.ceil(entrants * 0.1))
}

function buildSiteResults(results: SyncedResults): SiteResults {
  const players: SiteResults['players'] = {}
  const notable = new Map<number, SiteNotableResult>()

  for (const [key, player] of Object.entries(results.players)) {
    const counted = player.events.filter((e) => !EXCLUDED_CATEGORIES.has(e.category))
    const sum = (pick: (e: SyncedEventResult) => number) => counted.reduce((t, e) => t + pick(e), 0)
    players[key] = {
      omnidexId: player.omnidexId,
      username: player.username,
      events: counted.length,
      wins: sum((e) => e.wins),
      losses: sum((e) => e.losses),
      ties: sum((e) => e.ties),
      // Elo and rank are current values, so take the latest from any event
      elo: player.events.find((e) => e.elo !== null)?.elo ?? null,
      rank: player.events.find((e) => e.rank != null)?.rank ?? null,
    }
    for (const result of counted) {
      if (!isNotable(result)) continue
      const existing = notable.get(result.eventId)
      const entry = { omnidexId: player.omnidexId, placement: result.placement as number }
      if (existing) {
        if (!existing.members.some((m) => m.omnidexId === player.omnidexId)) existing.members.push(entry)
        existing.members.sort((a, b) => a.placement - b.placement)
        existing.placement = existing.members[0].placement
        continue
      }
      notable.set(result.eventId, {
        eventId: result.eventId,
        name: result.name,
        date: result.date,
        category: result.category,
        online: result.online,
        host: result.host,
        entrants: result.entrants,
        cutSize: result.cutSize,
        placement: result.placement as number,
        members: [entry],
      })
    }
  }

  return {
    updatedAt: results.updatedAt,
    players,
    notable: [...notable.values()].sort((a, b) => b.date.localeCompare(a.date) || b.eventId - a.eventId),
    upcoming: results.upcoming.filter((event) => !EXCLUDED_CATEGORIES.has(event.category)),
  }
}

/* ── core ── */

const members = roster.filter((player) => typeof player.omnidexId === 'number')
const memberIds = new Set(members.map((player) => player.omnidexId as number))

function ensurePlayer(results: SyncedResults, info: { id: number; username?: string; country?: string }) {
  const key = String(info.id)
  const existing = results.players[key]
  if (existing) {
    if (info.username) existing.username = info.username
    if (info.country) existing.country = info.country
    return existing
  }
  const handle = members.find((player) => player.omnidexId === info.id)?.handle ?? ''
  const created: SyncedPlayer = {
    omnidexId: info.id,
    username: info.username ?? handle,
    country: info.country ?? '',
    events: [],
  }
  results.players[key] = created
  return created
}

/** Fetches standings (+ teams, + Elo) for a finished event and stores each member's result. */
async function recordFinishedEvent(event: ApiEvent, membersHere: number[], results: SyncedResults) {
  const standingsResponse = await fetchJson<{ standings: ApiStanding[] }>(`${API}/${event.id}/standings`)
  const standings = standingsResponse?.standings ?? []
  const scores = (await fetchJson<ApiEventPlayer[]>(`${API}/${event.id}/players`)) ?? []
  const isTeamEvent = (event.teamSize ?? 1) > 1
  const teams = isTeamEvent ? ((await fetchJson<ApiTeam[]>(`${API}/${event.id}/teams`)) ?? []) : []

  for (const memberId of membersHere) {
    let index: number
    if (isTeamEvent) {
      const team = teams.find((candidate) => candidate.players.some((p) => p.id === memberId))
      index = team ? standings.findIndex((s) => s.name === team.name) : -1
    } else {
      index = standings.findIndex((s) => s.id === memberId)
    }
    const standing = index >= 0 ? standings[index] : undefined
    const score = scores.find((p) => p.id === memberId)
    const player = ensurePlayer(results, { id: memberId, username: score?.username, country: score?.country })

    const result: SyncedEventResult = {
      eventId: event.id,
      name: event.name.trim(),
      date: dayOf(event.date),
      category: event.category,
      online: event.setting === 'online',
      host: event.host?.name?.trim() ?? '',
      country: event.host?.addressCountryCode ?? '',
      // Team events list teams that never played a game; count only teams that did (as Fractal does)
      entrants: isTeamEvent
        ? standings.filter((s) => (s.statsGamesPlayed ?? 0) > 0).length
        : (event.players?.length ?? standings.length),
      cutSize: event.singleEliminationCutSize ?? 0,
      // Individual events always fill finalPlacement; team events often leave it null,
      // so fall back to the Swiss standings position.
      placement: standing ? (standing.finalPlacement ?? index + 1) : null,
      // Omnidex reports byes apart from wins; a bye counts as a match win (as on Fractal)
      wins: (standing?.statsWins ?? 0) + (standing?.statsByes ?? 0),
      losses: standing?.statsLosses ?? 0,
      ties: standing?.statsTies ?? 0,
      byes: standing?.statsByes ?? 0,
      elo: score?.scores?.elo?.value ?? null,
      rank: score?.rank ?? null,
    }
    player.events = player.events.filter((e) => e.eventId !== event.id).concat(result)
  }
}

/**
 * Rank moves as other players play, so refresh it every run from each member's latest
 * event (one request per member). This also fills results stored before ranks were synced.
 */
async function refreshRanks(results: SyncedResults) {
  for (const player of Object.values(results.players)) {
    const latest = player.events[0]
    if (!latest) continue
    const scores = (await fetchJson<ApiEventPlayer[]>(`${API}/${latest.eventId}/players`)) ?? []
    latest.rank = scores.find((p) => p.id === player.omnidexId)?.rank ?? null
  }
}

type Outcome = 'missing' | 'done' | 'pending'

/** Looks at one event ID and records, queues or skips it. */
async function processEvent(id: number, results: SyncedResults, upcoming: Map<number, SyncedUpcomingEvent>): Promise<{ outcome: Outcome; event?: ApiEvent }> {
  const event = await fetchJson<ApiEvent>(`${API}/${id}`)
  if (!event) return { outcome: 'missing' }
  if (isCanceled(event.status)) return { outcome: 'done', event }

  const membersHere = (event.players ?? []).filter((playerId) => memberIds.has(playerId))

  if (event.status === 'complete') {
    if (membersHere.length > 0) await recordFinishedEvent(event, membersHere, results)
    return { outcome: 'done', event }
  }

  // Not finished yet (rsvp / started / completable)
  if (membersHere.length > 0 && daysSince(event.date) < 1) {
    upcoming.set(event.id, {
      eventId: event.id,
      name: event.name.trim(),
      startsAt: event.date,
      category: event.category,
      online: event.setting === 'online',
      host: event.host?.name?.trim() ?? '',
      members: membersHere,
    })
  }
  return { outcome: 'pending', event }
}

/** Event IDs listed on a member's Fractal of Insight page (used once, for history). */
async function eventIdsFromFractal(omnidexId: number): Promise<number[]> {
  const html = await fetchText(`${FRACTAL}/${omnidexId}.html`)
  if (!html) return []
  const ids = new Set<number>()
  for (const match of html.matchAll(/href="\/[A-Z0-9]{2,4}\/(\d+)\.html"/g)) ids.add(Number(match[1]))
  return [...ids].sort((a, b) => a - b)
}

async function main() {
  const backfill = process.argv.includes('--backfill')
  if (process.argv.includes('--site-only')) {
    // Rebuild the site summary from data/results.json without calling any API
    const stored = await readJson<SyncedResults>(RESULTS_PATH, { updatedAt: null, players: {}, upcoming: [] })
    await writeJson(SITE_PATH, buildSiteResults(stored))
    console.log(`Wrote ${SITE_PATH}`)
    return
  }
  if (members.length === 0) {
    console.log('No roster member has an omnidexId yet; nothing to sync.')
    return
  }
  console.log(`Members: ${members.map((m) => `${m.handle}#${m.omnidexId}`).join(', ')}`)

  const results = await readJson<SyncedResults>(RESULTS_PATH, { updatedAt: null, players: {}, upcoming: [] })
  const state = await readJson<SyncState>(STATE_PATH, { lastScannedId: null, pending: [] })
  const upcoming = new Map<number, SyncedUpcomingEvent>()
  const pending = new Map<number, PendingEvent>(state.pending.map((p) => [p.id, p]))
  let highestSeen = state.lastScannedId ?? 0

  // Teammates share many events: look at each event ID at most once per run.
  const outcomes = new Map<number, Outcome>()
  const handle = async (id: number) => {
    const seen = outcomes.get(id)
    if (seen) return seen
    const { outcome, event } = await processEvent(id, results, upcoming)
    outcomes.set(id, outcome)
    if (event) highestSeen = Math.max(highestSeen, id)
    if (outcome === 'pending' && event) pending.set(id, { id, date: event.date })
    else pending.delete(id)
    return outcome
  }

  // Members added since the last run: besides their Fractal history, rescan recent event IDs,
  // because events found by earlier forward scans only recorded the members known back then.
  const newMembers = members.filter((member) => !results.players[String(member.omnidexId)])
  if (newMembers.length > 0) console.log(`New members: ${newMembers.map((m) => m.handle).join(', ')}`)

  // 1. History from Fractal (only with --backfill, or for members never synced before)
  for (const member of members) {
    const known = results.players[String(member.omnidexId)]
    if (!backfill && known) continue
    const fromFractal = await eventIdsFromFractal(member.omnidexId as number)
    // --backfill also refreshes events already stored (some small ones only the forward scan found)
    const stored = (known?.events ?? []).map((e) => e.eventId)
    const ids = [...new Set([...fromFractal, ...stored])].sort((a, b) => a - b)
    const fresh = ids.filter((id) => !outcomes.has(id)).length
    console.log(`Backfill ${member.handle}#${member.omnidexId}: ${ids.length} events from Fractal (${fresh} not fetched yet this run)`)
    for (const id of ids) await handle(id)
    ensurePlayer(results, { id: member.omnidexId as number })
  }

  // 2. Pending events whose date has arrived
  const due = [...pending.values()].filter((p) => daysSince(p.date) >= 0)
  console.log(`Rechecking ${due.length} pending events`)
  for (const item of due) {
    const outcome = await handle(item.id)
    if (outcome === 'pending' && daysSince(item.date) > PENDING_GRACE_DAYS) pending.delete(item.id)
  }
  // Keep upcoming entries for pending events with members that were not re-fetched today
  for (const entry of results.upcoming) {
    if (!upcoming.has(entry.eventId) && pending.has(entry.eventId) && daysSince(entry.startsAt) < 1) {
      upcoming.set(entry.eventId, entry)
    }
  }

  // 3. Walk forward through new event IDs
  let next =
    state.lastScannedId === null || newMembers.length > 0
      ? Math.max(1, highestSeen - FIRST_SCAN_OVERLAP)
      : state.lastScannedId + 1
  let misses = 0
  let scanned = 0
  console.log(`Scanning forward from event ${next}`)
  while (misses < MAX_MISSES) {
    const outcome = await handle(next)
    misses = outcome === 'missing' ? misses + 1 : 0
    next++
    scanned++
  }
  console.log(`Scanned ${scanned} IDs, highest existing event: ${highestSeen}`)

  // 4. Save
  for (const player of Object.values(results.players)) {
    player.events.sort((a, b) => b.date.localeCompare(a.date) || b.eventId - a.eventId)
  }
  await refreshRanks(results)
  results.upcoming = [...upcoming.values()].sort((a, b) => a.startsAt.localeCompare(b.startsAt))
  results.updatedAt = new Date().toISOString()
  await writeJson(RESULTS_PATH, results)
  await writeJson(SITE_PATH, buildSiteResults(results))
  await writeJson(STATE_PATH, {
    lastScannedId: highestSeen,
    pending: [...pending.values()].sort((a, b) => a.id - b.id),
  } satisfies SyncState)

  for (const player of Object.values(results.players)) {
    const totals = player.events.reduce((t, e) => ({ w: t.w + e.wins, l: t.l + e.losses, d: t.d + e.ties }), { w: 0, l: 0, d: 0 })
    console.log(`${player.username}#${player.omnidexId}: ${player.events.length} events, ${totals.w}-${totals.l}-${totals.d}`)
  }
  console.log(`Upcoming with members: ${results.upcoming.length} | pending: ${pending.size} | requests: ${requestCount}`)
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
