#!/usr/bin/env node
/**
 * Post-build sanity checks on emitted HTML (run after `npx quartz build`).
 *
 * Exists because of a real incident: machine-readable publish dates silently
 * fell back to build time in CI (identical article:published_time on every
 * page), and og:image:type emitted a malformed "image/.webp" MIME type. The
 * human-readable dates were fine; the machine-readable ones were fabricated.
 * On a site whose brand is auditable provenance, emitted metadata is part of
 * the contract, so it gets checked like content does.
 *
 * Checks:
 *   (a) article:published_time values are not all identical across notes, and
 *       none is within 10 minutes of now (the build-time fingerprint)
 *   (b) every og:image:type is a well-formed image MIME (no "image/.")
 *   (c) the Google site-verification meta tag is present on the homepage
 *   (d) the homepage has its lead finding, latest briefing, recent Signal, and
 *       all five library sections (it is assembled from frontmatter, so a bad
 *       field could empty a section without failing the build)
 *   (e) the library page links every note in its five sections
 *   (f) the search index credits every note that names a credit, so a search for a
 *       person or a lab finds their notes
 *   (g) no stylesheet animates page scrolling (a reader reported motion sickness:
 *       it slid the page on every click, including page changes)
 *
 * Run: `node scripts/check-emitted.mjs`  ->  exit 0 clean, exit 1 on any error.
 */
import { readdirSync, readFileSync, existsSync } from "node:fs"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = resolve(fileURLToPath(import.meta.url), "..", "..")
const PUBLIC = join(ROOT, "public")

if (!existsSync(PUBLIC)) {
  console.error("check-emitted: public/ does not exist; run `npx quartz build` first.")
  process.exit(1)
}

const htmlFiles = []
;(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) walk(p)
    else if (e.name.endsWith(".html")) htmlFiles.push(p)
  }
})(PUBLIC)

const errors = []
const published = new Map() // iso -> count
const now = Date.now()

for (const f of htmlFiles) {
  const html = readFileSync(f, "utf8")
  const pub = html.match(/article:published_time" content="([^"]+)"/)
  if (pub) {
    published.set(pub[1], (published.get(pub[1]) ?? 0) + 1)
    const t = Date.parse(pub[1])
    if (!Number.isNaN(t) && Math.abs(now - t) < 10 * 60 * 1000) {
      errors.push(`${f}: article:published_time equals build time (${pub[1]})`)
    }
  }
  for (const m of html.matchAll(/og:image:type" content="([^"]+)"/g)) {
    if (!/^image\/[a-z0-9+-]+$/.test(m[1])) {
      errors.push(`${f}: malformed og:image:type "${m[1]}"`)
    }
  }
}

if (published.size === 1 && [...published.values()][0] > 3) {
  errors.push(
    `all ${[...published.values()][0]} notes share one article:published_time (${[...published.keys()][0]}): dates are not coming from frontmatter`,
  )
}

const home = join(PUBLIC, "index.html")
if (existsSync(home) && !readFileSync(home, "utf8").includes("google-site-verification")) {
  errors.push(
    "homepage is missing the google-site-verification meta tag (Search Console will unverify)",
  )
}

if (existsSync(home)) {
  const html = readFileSync(home, "utf8")
  const between = (from, to) => html.split(from)[1]?.split(to)[0] ?? ""
  const links = (s) => (s.match(/<a [^>]*href="/g) ?? []).length
  const parts = [
    ["lead finding", between('<section class="lead"', "</section>"), 2],
    ["latest briefing", between('<section class="briefing"', "</section>"), 4],
    ["recent Signal", between('<section class="changed"', "</section>"), 5],
    ["library", between('<section class="library"', "</section>"), 5],
  ]
  for (const [name, part, min] of parts) {
    if (links(part) < min)
      errors.push(`homepage "${name}" is empty or short (${links(part)} links)`)
  }
}

const indexFile = join(PUBLIC, "static", "contentIndex.json")
const searchIndex = existsSync(indexFile) ? JSON.parse(readFileSync(indexFile, "utf8")) : {}
for (const [slug, note] of Object.entries(searchIndex)) {
  const source = readFileSync(join("content", note.filePath), "utf8")
  if (/^credit:\s*\S/m.test(source.split(/^---$/m)[1] ?? "") && !note.credit)
    errors.push(`search index has no credit for ${slug}, so searching its author finds nothing`)
}
if (!Object.keys(searchIndex).length) errors.push("search index is missing or empty")

const library = join(PUBLIC, "library.html")
const shelved = existsSync(library) ? readFileSync(library, "utf8") : ""
for (const section of ["behavior", "evaluate", "build", "models", "research"]) {
  for (const f of readdirSync(join(PUBLIC, section))) {
    if (!f.endsWith(".html") || f === "index.html") continue
    // Alias pages are redirects, not notes.
    if (readFileSync(join(PUBLIC, section, f), "utf8").includes('http-equiv="refresh"')) continue
    if (!shelved.includes(`${section}/${f.slice(0, -5)}"`))
      errors.push(`library page does not list ${section}/${f}`)
  }
}

for (const f of readdirSync(PUBLIC).filter((f) => f.endsWith(".css"))) {
  if (/scroll-behavior:\s*smooth/.test(readFileSync(join(PUBLIC, f), "utf8")))
    errors.push(`${f}: animated page scrolling is back (scroll-behavior: smooth)`)
}

if (errors.length) {
  console.error(`\nEmitted-HTML check FAILED with ${errors.length} problem(s):\n`)
  for (const e of errors.slice(0, 20)) console.error("  - " + e)
  process.exit(1)
}
console.log(
  `Emitted-HTML check passed: ${htmlFiles.length} page(s), ${published.size} distinct publish date(s), MIME types well-formed, verification tag present.`,
)
