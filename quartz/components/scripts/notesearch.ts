// Search for the galaxy page. Covers everything a reader might remember about a note: its title,
// the people or lab behind it, its topics, its kind and its full text. Matches word beginnings
// and plurals, and falls back to close spellings only when a word is found nowhere.

export type SearchDoc = {
  title: string
  credit: string
  tags: string[]
  /** Section and note type, so "signal" or "benchmark" work as search words. */
  kind: string
  text: string
  /** Number of linked notes. Breaks ties. */
  links: number
}
/** Text in pieces; the second value says whether the piece matched. */
export type Marked = [string, boolean][]
export type SearchResult = {
  hits: number[]
  /** The words in the notes that the query matched, for highlighting. */
  words: Set<string>
  /** True when some word was matched by a close spelling. */
  guessed: boolean
}

const WORD = /[\p{L}\p{N}]+/gu
const FILLER = new Set(
  "a an and are as at by for from how in is it of on or that the to what when which who why with".split(
    " ",
  ),
)
const FIELDS = [
  ["title", 12],
  ["credit", 9],
  ["tags", 5],
  ["kind", 4],
] as const

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
const wordsOf = (s: string): string[] => fold(s).match(WORD) ?? []
const plain = (s: string) => wordsOf(s).join(" ")
const stem = (w: string) =>
  w.length > 4 ? w.replace(/(?:ies|y)$/, "i").replace(/(?:ing|ed|es|s|e)$/, "") : w

/** Whether two words are within `max` single-letter edits (a swap of neighbors counts as one). */
function near(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false
  let before: number[] = []
  let row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1]
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (same ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        next[j] = Math.min(next[j], before[j - 2] + 1)
    }
    before = row
    row = next
  }
  return row[b.length] <= max
}

export function createSearch(docs: SearchDoc[]) {
  const index = docs.map((d) => {
    const fields = {
      title: d.title,
      credit: d.credit,
      tags: d.tags.join(" "),
      kind: d.kind,
    }
    const text = new Map<string, number>()
    for (const w of wordsOf(d.text)) text.set(w, (text.get(w) ?? 0) + 1)
    return {
      title: new Set(wordsOf(fields.title)),
      credit: new Set(wordsOf(fields.credit)),
      tags: new Set(wordsOf(fields.tags)),
      kind: new Set(wordsOf(fields.kind)),
      text,
      plainTitle: plain(fields.title),
      plainAll: [fields.title, fields.credit, fields.tags, d.text].map(plain).join(" | "),
    }
  })
  const vocabulary = new Set<string>()
  for (const d of index) {
    for (const [field] of FIELDS) d[field].forEach((w) => vocabulary.add(w))
    for (const w of d.text.keys()) vocabulary.add(w)
  }

  /** Every known word a search word stands for, with how good a match it is. */
  function expand(term: string): { words: Map<string, number>; guessed: boolean } {
    const words = new Map<string, number>()
    const root = stem(term)
    for (const w of vocabulary) {
      if (w === term) words.set(w, 1)
      else if (term.length > 1 && w.startsWith(term)) words.set(w, 0.75)
      else if (stem(w) === root) words.set(w, 0.7)
    }
    if (words.size || term.length < 4) return { words, guessed: false }
    const max = term.length >= 8 ? 2 : 1
    for (const w of vocabulary) if (near(term, w, max)) words.set(w, 0.5)
    return { words, guessed: words.size > 0 }
  }

  function search(query: string): SearchResult {
    const phrases = [...query.matchAll(/"([^"]+)"/g)].map((m) => plain(m[1])).filter(Boolean)
    const all = wordsOf(query)
    const useful = all.filter((w) => !FILLER.has(w))
    const terms = [...new Set(useful.length ? useful : all)]
    const expanded = terms.map(expand)
    const whole = all.join(" ")

    const scored = index.map((d, i) => {
      let score = 0
      let found = 0
      for (const { words } of expanded) {
        let best = 0
        for (const [w, quality] of words) {
          for (const [field, weight] of FIELDS)
            if (d[field].has(w)) best = Math.max(best, weight * quality)
          const count = d.text.get(w)
          if (count) best = Math.max(best, Math.min(4, 1 + Math.log2(count)) * quality)
        }
        if (best) found++
        score += best
      }
      if (d.plainTitle === whole) score += 40
      else if (d.plainTitle.startsWith(whole)) score += 20
      if (all.length > 1 && d.plainAll.includes(whole)) score += 8
      if (!phrases.every((p) => d.plainAll.includes(p))) found = 0
      return { i, found, score: score + Math.min(1, docs[i].links * 0.04) }
    })
    // Notes with every word; if there are none, the ones that come closest.
    const most = Math.max(0, ...scored.map((s) => s.found))
    return {
      hits: scored
        .filter((s) => most > 0 && s.found === most)
        .sort((a, b) => b.score - a.score)
        .map((s) => s.i),
      words: new Set(expanded.flatMap((e) => [...e.words.keys()])),
      guessed: expanded.some((e) => e.guessed),
    }
  }

  return { search }
}

export function mark(text: string, words: Set<string>): Marked {
  const out: Marked = []
  let at = 0
  for (const m of text.matchAll(WORD)) {
    if (!words.has(fold(m[0]))) continue
    if (m.index > at) out.push([text.slice(at, m.index), false])
    out.push([m[0], true])
    at = m.index + m[0].length
  }
  if (at < text.length) out.push([text.slice(at), false])
  return out
}

/** The stretch of a note that best shows why it matched, or its opening if the text did not. */
export function excerpt(text: string, words: Set<string>, length = 24): Marked {
  const tokens = text.split(/\s+/).filter(Boolean)
  const match = tokens.map((t) => wordsOf(t).find((w) => words.has(w)) ?? "")
  let start = 0
  let best = 0
  match.forEach((w, i) => {
    if (!w) return
    const found = new Set(match.slice(i, i + length - 5).filter(Boolean)).size
    if (found > best) {
      best = found
      start = Math.max(0, i - 5)
    }
  })
  const end = start + length
  const piece = tokens.slice(start, end).join(" ")
  return mark((start > 0 ? "… " : "") + piece + (end < tokens.length ? " …" : ""), words)
}
