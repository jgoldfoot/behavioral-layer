import { QuartzPluginData } from "../plugins/vfile"
import { unescapeHTML } from "./escape"
import { FullSlug, simplifySlug } from "./path"

// Editorial helpers shared by the homepage, article pages, and lists: what leads, which briefing
// is current, how a credit reads in a narrow column, and how a note is summarized.

export const LIBRARY = ["behavior", "evaluate", "build", "models", "research"] as const

/**
 * One evidence figure per note, in the form its finding takes. Every number in it must appear in
 * the note (scripts/figure.mjs).
 */
interface Scale {
  /** "%", or what is being counted: "simulations". */
  unit: string
  /** For counts out of a known total. */
  total?: number
}
export interface Cases {
  kind?: "cases"
  total: number
  percent: number
  hit: string
  miss: string
  steps: { value: number; text: string }[]
}
export interface Rows extends Scale {
  kind: "compare" | "trend"
  rows: { value: number; text: string }[]
}
export interface Change extends Scale {
  kind: "change"
  before: string
  after: string
  rows: { from: number; to: number; text: string }[]
}
export type Figure = Cases | Rows | Change

interface Lead {
  date: string
  headline?: string
  summary?: string
}

type FM = Record<string, unknown>
const fm = (page: QuartzPluginData): FM => (page.frontmatter ?? {}) as FM

export const sectionOf = (page: QuartzPluginData): string => String(page.slug ?? "").split("/")[0]
export const isNote = (page: QuartzPluginData): boolean => Boolean(fm(page).type)
export const sectionName = (section: string): string =>
  section.charAt(0).toUpperCase() + section.slice(1)

/** Frontmatter is not run through the Markdown typographer, so curl its quotes here. */
export const smart = (s: string): string =>
  s
    .replace(/(^|[\s([])"/g, "$1“")
    .replace(/"/g, "”")
    .replace(/(^|[\s([])'/g, "$1‘")
    .replace(/'/g, "’")

/** "One thing happened. Then another." reads as two lines, not one wrapped run. */
export const headlineLines = (title: string): string[] =>
  smart(title).split(/(?<=[a-z][.?!])\s+(?=[A-Z])/)

export const titleOf = (page: QuartzPluginData): string =>
  leadOf(page)?.headline ?? page.frontmatter?.title ?? ""

const MONTHS =
  "January February March April May June July August September October November December".split(" ")

const parts = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number)
  return { y, m, d }
}

/** Dates are calendar dates, so format the string and never pass through a time zone. */
export function longDate(value: unknown): string | null {
  const iso = value instanceof Date ? value.toISOString() : String(value ?? "")
  if (!/^\d{4}-\d{2}-\d{2}/.test(iso)) return null
  const { y, m, d } = parts(iso)
  return `${MONTHS[m - 1]} ${d}, ${y}`
}

export const addedOn = (page: QuartzPluginData): string =>
  String(fm(page).date_added ?? "").slice(0, 10)

/** `covers: 2026-12-07/2026-12-21` on a digest. */
export function coversOf(
  page: QuartzPluginData,
): { end: string; dates: string; text: string } | null {
  const [from, to] = String(fm(page).covers ?? "").split("/")
  if (!from || !to) return null
  const a = parts(from)
  const b = parts(to)
  const start = `${MONTHS[a.m - 1]} ${a.d}${a.y === b.y ? "" : `, ${a.y}`}`
  const end = `${a.m === b.m && a.y === b.y ? "" : `${MONTHS[b.m - 1]} `}${b.d}, ${b.y}`
  const dates = `${start} to ${end}`
  return { end: to, dates, text: `Covers ${dates}` }
}

const creditText = (page: QuartzPluginData): string => {
  const c = fm(page).credit
  return Array.isArray(c) ? c.map(String).join(", ") : String(c ?? "")
}
export const creditOf = creditText

/** "Li et al. (MIT, Andon Labs)" is "Li et al." in a column; a long list of people is "Chen et al." */
export function creditLabel(page: QuartzPluginData): string {
  const full = creditText(page)
  const people = full.replace(/\s*\([^)]*\)\s*$/, "")
  if (people !== full && /,| and /.test(people)) return `${people.split(/,| and /)[0]} et al.`
  return people
}

/**
 * Whole opening sentences up to a readable length. page.description is trimmed for search engines
 * and stops mid-word. page.text is stored HTML-escaped, and JSX escapes again on render.
 */
export function leadSentences(page: QuartzPluginData, min = 110): string {
  if (page.frontmatter?.description) return smart(page.frontmatter.description)
  const text = unescapeHTML(page.text ?? "")
    .replace(/\s+/g, " ")
    .trim()
  let summary = ""
  for (const s of text.split(/(?<=[a-z0-9)%”"][.!?][”"]?)(?<!\b(?:al|vs|etc|e\.g|i\.e)\.)\s+/)) {
    // A digest opens by saying what it covers, which lists already show beside the title.
    if (!summary && /^(This digest covers|Drafted )/.test(s)) continue
    summary += (summary ? " " : "") + s
    if (summary.length >= min) break
  }
  return summary
}

export const figureOf = (page: QuartzPluginData): Figure | null =>
  (fm(page).figure as Figure | undefined) ?? null
export const leadOf = (page: QuartzPluginData): Lead | null =>
  (fm(page).lead as Lead | undefined) ?? null

const byAdded = (a: QuartzPluginData, b: QuartzPluginData) => addedOn(b).localeCompare(addedOn(a))
const daysBetween = (a: string, b: string) => (Date.parse(a) - Date.parse(b)) / 86_400_000

/**
 * The homepage leads with the most recently chosen `lead`. If newer Signal has gone two weeks
 * without a choice, the newest entry leads, so a missed step can never leave a stale front page.
 */
export function leadNote(all: QuartzPluginData[]): QuartzPluginData | undefined {
  const signal = all.filter((p) => sectionOf(p) === "signal" && isNote(p)).sort(byAdded)
  const chosen = all
    .filter((p) => leadOf(p)?.date)
    .sort((a, b) => leadOf(b)!.date.localeCompare(leadOf(a)!.date))[0]
  if (!chosen) return signal[0]
  const newest = signal[0]
  return newest && daysBetween(addedOn(newest), leadOf(chosen)!.date) > 14 ? newest : chosen
}

/** Digests by the period they cover, newest first; standing pieces after them. */
export function briefings(all: QuartzPluginData[]): QuartzPluginData[] {
  const key = (p: QuartzPluginData) => coversOf(p)?.end ?? ""
  return all
    .filter((p) => sectionOf(p) === "briefings" && isNote(p))
    .sort((a, b) => key(b).localeCompare(key(a)) || byAdded(a, b))
}

/** Newest Signal, with the entries the current briefing discusses first within a day. */
export function latestSignal(
  all: QuartzPluginData[],
  skip: QuartzPluginData | undefined,
  limit: number,
): QuartzPluginData[] {
  const cited = (briefings(all)[0]?.links ?? []) as string[]
  const rank = (p: QuartzPluginData) => {
    const i = cited.indexOf(simplifySlug(p.slug as FullSlug))
    return i === -1 ? cited.length : i
  }
  return all
    .filter((p) => sectionOf(p) === "signal" && isNote(p) && p !== skip)
    .sort((a, b) => byAdded(a, b) || rank(a) - rank(b) || titleOf(a).localeCompare(titleOf(b)))
    .slice(0, limit)
}

/** The notes other notes rely on most, named briefly. */
export function mostCited(all: QuartzPluginData[], section: string, limit: number): string[] {
  const inbound = (p: QuartzPluginData) => {
    const slug = simplifySlug(p.slug as FullSlug)
    return all.filter((f) => ((f.links ?? []) as string[]).includes(slug)).length
  }
  return all
    .filter((p) => sectionOf(p) === section && isNote(p))
    .map((p) => ({ name: smart((p.frontmatter?.title ?? "").split(": ")[0]), n: inbound(p) }))
    .filter((p) => p.name.length <= 42)
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name))
    .slice(0, limit)
    .map((p) => p.name)
}

export function groupByDay(pages: QuartzPluginData[]): [string, QuartzPluginData[]][] {
  const days = new Map<string, QuartzPluginData[]>()
  for (const p of pages) days.set(addedOn(p), [...(days.get(addedOn(p)) ?? []), p])
  return [...days]
}
