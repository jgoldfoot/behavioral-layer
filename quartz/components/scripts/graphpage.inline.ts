import {
  loadGraphData,
  createMap2D,
  createGalaxy3D,
  BL_SECTIONS,
  BL_SECTION_LABELS,
  BLHandle,
  BLNode,
  Inset,
  Show,
} from "./blgraph"
import { getFullSlug, normalizeRelativeURLs } from "../../util/path"
import { fetchCanonical } from "./util"
import { createSearch, excerpt, mark, Marked } from "./notesearch"

let handle: BLHandle | null = null

/** What the panel shows of a note: its headline and check, its opening, then the rest. */
type Loaded = { proof: Element | null; opening: Element | null; rest: Element[] }
const loaded = new Map<string, Promise<Loaded>>()

async function loadNote(id: string): Promise<Loaded> {
  const url = new URL(`/${id}`, window.location.origin)
  const res = await fetchCanonical(url)
  if (!res.ok) throw new Error(`${url} returned ${res.status}`)
  const html = new DOMParser().parseFromString(await res.text(), "text/html")
  normalizeRelativeURLs(html, url)
  html.querySelectorAll(".rail").forEach((el) => el.remove())
  html.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"))
  // The headline block is a .popover-hint too, and the panel has already drawn that part.
  const article = html.querySelector("article.popover-hint, section.popover-hint")
  const opening = article?.querySelector(".lead-in") ?? null
  return {
    proof: html.querySelector(".proof"),
    opening,
    rest: [...(article?.children ?? [])].filter((el) => el !== opening),
  }
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", text = "") => {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (text) node.textContent = text
  return node
}

const dotFor = (section: string) => {
  const dot = el("span", "dot")
  dot.dataset.s = section
  return dot
}

const marked = (cls: string, pieces: Marked) => {
  const p = el("p", cls)
  p.append(...pieces.map(([text, hit]) => (hit ? el("mark", "", text) : text)))
  return p
}

document.addEventListener("nav", async () => {
  if (getFullSlug(window) !== ("graph" as ReturnType<typeof getFullSlug>)) return
  const root = document.getElementById("bl-graph-page")
  if (!root) return

  const data = await loadGraphData()
  const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
  const stage = byId("bl-stage")
  const canvas = byId<HTMLCanvasElement>("bl-graph-canvas")
  const side = root.querySelector<HTMLElement>(".side")!
  const finder = root.querySelector<HTMLElement>(".find")!
  const dock = byId("bl-dock")
  type Target = Pick<EventTarget, "addEventListener" | "removeEventListener">
  const on = (target: Target, type: string, fn: (e: any) => void) => {
    target.addEventListener(type, fn)
    window.addCleanup(() => target.removeEventListener(type, fn))
  }

  const params = new URLSearchParams(window.location.search)
  const from = params.get("from")
  const dark = () => document.documentElement.getAttribute("saved-theme") !== "light"
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches

  // --- The note panel: opens beside the galaxy, and follows whichever star is selected ---
  const panel = byId("bl-note")
  const body = byId("bl-note-body")
  const backBtn = byId("bl-note-back")
  const pageLink = byId<HTMLAnchorElement>("bl-note-page")
  const narrow = window.matchMedia("(max-width: 900px)")
  const trail: string[] = []
  let selected: string | null = null
  let inset: Inset = { left: 0, right: 0, top: 0, bottom: 0 }
  // What the panels cover, so the view can center in what is left.
  const measure = () => {
    root.style.setProperty("--top", `${stage.getBoundingClientRect().top + window.scrollY}px`)
    const open = selected !== null
    const small = narrow.matches
    inset = {
      left: small || !side.offsetWidth ? 0 : side.offsetLeft + side.offsetWidth + 28,
      right: open && !small ? panel.offsetWidth : 0,
      top: small && !open ? finder.offsetHeight : 0,
      bottom: open && small ? panel.offsetHeight : dock.offsetHeight + 12,
    }
    root.style.setProperty("--covered", `${inset.right}px`)
    // The controls drop the ones a mouse already covers when there is no room for them all.
    const room = stage.clientWidth - inset.left - inset.right
    root.style.setProperty("--middle", `${inset.left + room / 2}px`)
    root.classList.toggle("tight", !small && room < 820)
    root.classList.toggle("tighter", !small && room < 580)
  }
  const node = (id: string) => data.nodes[data.byId[id]]
  const setUrl = () => {
    const parts = new URLSearchParams()
    if (q.value.trim()) parts.set("q", q.value.trim())
    if (selected !== null) parts.set("note", selected)
    const query = parts.size ? `?${parts}` : ""
    window.history.replaceState(window.history.state, "", window.location.pathname + query)
  }

  const linkedNotes = (id: string) => {
    const list = [...data.adj[data.byId[id]]]
      .map((i) => data.nodes[i])
      .sort((a, b) => b.deg - a.deg || a.t.localeCompare(b.t))
    const section = el("section", "bl-linked")
    if (!list.length) return section
    section.append(el("h3", "", "Linked notes"))
    const rows = (nodes: typeof list) => {
      const ul = el("ul")
      for (const n of nodes) {
        const button = el("button")
        button.type = "button"
        button.dataset.note = n.id
        button.append(dotFor(n.s), n.t)
        const li = el("li")
        li.append(button)
        ul.append(li)
      }
      return ul
    }
    section.append(rows(list.slice(0, 6)))
    if (list.length > 6) {
      const more = el("details")
      more.append(el("summary", "", `Show ${list.length - 6} more`), rows(list.slice(6)))
      section.append(more)
    }
    return section
  }

  const show = async (id: string, takeFocus: boolean) => {
    const n = node(id)
    const kicker = el("p", "bl-note-section")
    kicker.append(dotFor(n.s), BL_SECTION_LABELS[n.s])
    const title = el("h2", "headline", n.t)
    title.tabIndex = -1
    pageLink.href = `/${id}`
    body.replaceChildren(kicker, title, linkedNotes(id))
    body.scrollTop = 0
    if (takeFocus) title.focus({ preventScroll: true })
    try {
      if (!loaded.has(id)) loaded.set(id, loadNote(id))
      const note = await loaded.get(id)!
      if (selected !== id) return
      const linked = body.querySelector(".bl-linked")!
      const copy = (e: Element) => document.importNode(e, true)
      if (note.proof) linked.before(copy(note.proof))
      if (note.opening) linked.before(copy(note.opening))
      linked.after(...note.rest.map(copy))
    } catch (e) {
      console.error(e)
      loaded.delete(id)
      if (selected === id) title.after(el("p", "", "This note did not load. Try the full page."))
    }
  }

  const select = (id: string, opts: { back?: boolean; focus?: boolean } = {}) => {
    if (id === selected || data.byId[id] === undefined) return
    if (selected !== null && !opts.back) trail.push(selected)
    selected = id
    root.classList.add("has-note")
    const last = trail.at(-1)
    backBtn.hidden = last === undefined
    if (last !== undefined) backBtn.textContent = `Back to ${node(last).t}`
    handle?.point?.(null)
    measure()
    handle?.select?.(id)
    setUrl()
    markOpen()
    show(id, opts.focus ?? false)
  }
  const deselect = () => {
    if (selected === null) return
    selected = null
    trail.length = 0
    root.classList.remove("has-note")
    handle?.point?.(null)
    measure()
    handle?.select?.(null)
    setUrl()
    markOpen()
  }

  // Inside the panel, a link to another note moves the galaxy instead of leaving it.
  const noteAt = (target: EventTarget | null): string | null => {
    const hit = (target as Element | null)?.closest?.<HTMLElement>("[data-note], a[href]")
    if (!hit) return null
    if (hit.dataset.note !== undefined) return hit.dataset.note
    const url = new URL((hit as HTMLAnchorElement).href)
    if (url.origin !== window.location.origin) return null
    const path = decodeURIComponent(url.pathname.slice(1)).replace(/(^|\/)index$/, "$1")
    return [path, `${path}/`].find((p) => data.byId[p] !== undefined) ?? null
  }
  const onPanelClick = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    const id = noteAt(e.target)
    if (id === null) return
    e.preventDefault()
    e.stopPropagation()
    select(id, { focus: true })
  }
  const onPanelPoint = (e: Event) => handle?.point?.(noteAt(e.target))
  const onPanelLeave = () => handle?.point?.(null)
  on(body, "click", onPanelClick)
  on(body, "pointerover", onPanelPoint)
  on(body, "focusin", onPanelPoint)
  on(body, "pointerleave", onPanelLeave)
  on(body, "focusout", onPanelLeave)
  on(backBtn, "click", () => select(trail.pop()!, { back: true, focus: true }))
  on(byId("bl-note-close"), "click", deselect)

  // --- Search and section picks: both narrow the same list, and light the same stars ---
  const q = byId<HTMLInputElement>("bl-graph-q")
  const clear = byId("bl-find-clear")
  const status = byId("bl-find-status")
  const results = byId("bl-results")
  const legend = byId("bl-graph-legend")
  const picked = new Set<string>()
  const engine = createSearch(
    data.nodes.map((n) => ({
      title: n.t,
      credit: n.credit,
      tags: n.tags,
      kind: n.kind,
      text: n.text,
      links: n.deg,
    })),
  )
  const byLinks = data.nodes.map((_, i) => i).sort((a, b) => data.nodes[b].deg - data.nodes[a].deg)
  let matches: Set<number> | null = null
  let active = -1
  let urlTimer = 0

  const options = () => [...results.querySelectorAll<HTMLElement>("[role=option]")]
  const setActive = (i: number) => {
    const list = options()
    list[active]?.classList.remove("active")
    active = list.length ? Math.max(-1, Math.min(list.length - 1, i)) : -1
    const row = list[active]
    row?.classList.add("active")
    row?.scrollIntoView({ block: "nearest" })
    if (row) q.setAttribute("aria-activedescendant", row.id)
    else q.removeAttribute("aria-activedescendant")
    handle?.point?.(row?.dataset.note ?? null)
  }
  const markOpen = () =>
    options().forEach((o) => o.setAttribute("aria-selected", String(o.dataset.note === selected)))

  const row = (n: BLNode, i: number, words: Set<string>) => {
    const option = el("div", "hit")
    option.id = `bl-hit-${i}`
    option.role = "option"
    option.dataset.note = n.id
    const text = el("div")
    text.append(marked("hit-title", mark(n.t, words)), marked("hit-text", excerpt(n.text, words)))
    const credit = mark(n.credit, words)
    if (credit.some(([, hit]) => hit)) {
      const line = marked("hit-credit", credit)
      line.prepend("Credit: ")
      text.append(line)
    }
    option.append(dotFor(n.s), text)
    return option
  }

  const count = (n: number) => `${n} ${n === 1 ? "note" : "notes"}`
  const refresh = () => {
    const words = q.value.trim()
    const found = words ? engine.search(words) : { hits: byLinks, words: new Set<string>() }
    const inSections = (i: number) => !picked.size || picked.has(data.nodes[i].s)
    const hits = found.hits.filter(inSections)
    const listing = !!words || picked.size > 0
    matches = listing ? new Set(hits) : null
    handle?.setMatches(matches)

    active = -1
    q.removeAttribute("aria-activedescendant")
    handle?.point?.(null)
    results.replaceChildren(
      ...(listing ? hits.map((i, at) => row(data.nodes[i], at, found.words)) : []),
    )
    results.scrollTop = 0
    markOpen()
    root.classList.toggle("is-listing", listing)
    q.setAttribute("aria-expanded", String(listing && hits.length > 0))
    clear.hidden = !listing

    const names = BL_SECTIONS.filter((s) => picked.has(s)).map((s) => BL_SECTION_LABELS[s])
    const where = names.length ? ` in ${names.join(" and ")}` : ""
    if (!listing) status.textContent = "Search by topic, person or phrase, or pick a star."
    else if (!hits.length)
      status.textContent = found.hits.length
        ? `Nothing${where}. ${count(found.hits.length)} elsewhere.`
        : "No note mentions that. Try fewer words, or pick a section."
    else if ("guessed" in found && found.guessed)
      status.textContent = `No exact match. ${count(hits.length)} with a close spelling.`
    else status.textContent = `${count(hits.length)}${where}`

    // The legend counts what the search found in each section.
    const tally: Record<string, number> = {}
    for (const i of found.hits) tally[data.nodes[i].s] = (tally[data.nodes[i].s] ?? 0) + 1
    legend.classList.toggle("picking", picked.size > 0)
    legend.querySelectorAll<HTMLElement>("button").forEach((b) => {
      const s = b.dataset.s!
      b.setAttribute("aria-pressed", String(picked.has(s)))
      b.classList.toggle("none", !tally[s])
      b.querySelector(".n")!.textContent = String(tally[s] ?? 0)
    })
    window.clearTimeout(urlTimer)
    urlTimer = window.setTimeout(setUrl, 300)
  }
  window.addCleanup(() => window.clearTimeout(urlTimer))

  legend.replaceChildren(
    ...BL_SECTIONS.map((s) => {
      const b = el("button")
      b.type = "button"
      b.dataset.s = s
      b.append(dotFor(s), BL_SECTION_LABELS[s], el("span", "n"))
      on(b, "click", () => {
        if (!picked.delete(s)) picked.add(s)
        refresh()
      })
      return b
    }),
  )

  const reset = () => {
    q.value = ""
    picked.clear()
    refresh()
  }
  on(q, "input", refresh)
  on(clear, "click", () => {
    reset()
    q.focus()
  })
  on(q, "keydown", (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      setActive(active + (e.key === "ArrowDown" ? 1 : -1))
    } else if (e.key === "Enter" && !e.isComposing) {
      const pick = options()[Math.max(0, active)]
      if (!pick) return
      select(pick.dataset.note!)
      // Keep typing and arrowing on a computer; put the keyboard away on a phone.
      if (narrow.matches) q.blur()
    } else if (e.key === "Escape" && q.value) {
      e.stopPropagation()
      reset()
    }
  })
  on(results, "click", (e: MouseEvent) => {
    const id = noteAt(e.target)
    if (id !== null) select(id)
  })
  on(results, "pointerover", onPanelPoint)
  on(results, "pointerleave", onPanelLeave)

  // --- Views, display options and camera controls ---
  const saved = (key: string, fallback: string) =>
    localStorage.getItem(`bl-graph-${key}`) ?? fallback
  const save = (key: string, value: string) => localStorage.setItem(`bl-graph-${key}`, value)
  const display: Show = {
    spin: saved("spin", still ? "off" : "on") === "on",
    lines: saved("lines", "on") === "on",
    names: saved("names", "main") as Show["names"],
  }
  const zoom = byId<HTMLInputElement>("bl-zoom")
  const spin = byId("bl-spin")
  const lines = byId("bl-lines")
  const views = [...root.querySelectorAll<HTMLElement>(".seg button")]
  const names = [...root.querySelectorAll<HTMLElement>("[data-names]")]
  const drives = [...root.querySelectorAll<HTMLElement>("[data-drive]")]

  const applyDisplay = () => {
    handle?.setShow?.({ ...display })
    spin.textContent = display.spin ? "Pause" : "Spin"
    lines.textContent = display.lines ? "Hide" : "Show"
    lines.setAttribute("aria-label", `${lines.textContent} the lines between notes`)
    names.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.names === display.names)))
  }

  const setView = (view: string) => {
    root.dataset.view = view
    views.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === view)))
    for (const b of drives) {
      const label = view === "galaxy" ? b.dataset.galaxy! : b.dataset.map!
      b.setAttribute("aria-label", label)
      b.title = label
    }
    spin.hidden = view !== "galaxy"
    handle?.destroy()
    const common = {
      getW: () => stage.clientWidth,
      getH: () => stage.clientHeight,
      getInset: () => inset,
      onSelect: (id: string | null) => (id === null ? deselect() : select(id)),
      onZoom: (level: number) => (zoom.value = String(Math.round(level * 100))),
      current: from,
    }
    handle =
      view === "galaxy"
        ? createGalaxy3D(canvas, data, { ...common, stars: 420 })
        : createMap2D(canvas, data, { ...common, dark })
    handle.setMatches(matches)
    applyDisplay()
    if (selected !== null) handle.select?.(selected)
  }
  for (const b of views)
    on(b, "click", () => {
      save("choice", b.dataset.view!)
      setView(b.dataset.view!)
    })
  for (const b of names)
    on(b, "click", () => {
      display.names = b.dataset.names as Show["names"]
      save("names", display.names)
      applyDisplay()
    })
  on(lines, "click", () => {
    display.lines = !display.lines
    save("lines", display.lines ? "on" : "off")
    applyDisplay()
  })
  on(spin, "click", () => {
    display.spin = !display.spin
    save("spin", display.spin ? "on" : "off")
    applyDisplay()
  })
  on(byId("bl-reset"), "click", () => handle?.reset?.())
  on(zoom, "input", () => handle?.setZoom?.(Number(zoom.value) / 100))

  // Hold a button to keep moving; a quick click still moves a visible step.
  let stopTimer = 0
  const drive = (by: string) => {
    window.clearTimeout(stopTimer)
    const [turn, tilt, near] = by.split(",").map(Number)
    handle?.drive?.(turn, tilt, near)
  }
  const stop = () => {
    window.clearTimeout(stopTimer)
    stopTimer = window.setTimeout(() => handle?.drive?.(0, 0, 0), 160)
  }
  for (const b of drives) {
    on(b, "pointerdown", () => drive(b.dataset.drive!))
    for (const end of ["pointerup", "pointerleave", "pointercancel"]) on(b, end, stop)
    on(b, "contextmenu", (e) => e.preventDefault())
    on(b, "click", (e: MouseEvent) => {
      if (e.detail !== 0) return // a mouse or finger, handled above
      drive(b.dataset.drive!)
      stop()
    })
  }
  const keys: Record<string, string> = {
    ArrowLeft: "-1,0,0",
    ArrowRight: "1,0,0",
    ArrowUp: "0,-1,0",
    ArrowDown: "0,1,0",
    "+": "0,0,1",
    "=": "0,0,1",
    "-": "0,0,-1",
  }
  on(canvas, "keydown", (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key === "0") handle?.reset?.()
    if (!keys[e.key]) return
    e.preventDefault()
    drive(keys[e.key])
  })
  on(canvas, "keyup", stop)
  on(canvas, "blur", stop)

  const full = byId("bl-full")
  full.hidden = !document.fullscreenEnabled
  on(full, "click", () =>
    document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen(),
  )
  const legendToggle = byId("bl-legend-toggle")
  const showLegend = (open: boolean) => {
    root.classList.toggle("show-legend", open)
    legendToggle.setAttribute("aria-expanded", String(open))
  }
  showLegend(false)
  on(legendToggle, "click", () => showLegend(!root.classList.contains("show-legend")))
  on(canvas, "pointerdown", () => showLegend(false))

  on(document, "keydown", (e: KeyboardEvent) => {
    const typing = (e.target as Element | null)?.closest?.("input, textarea, [contenteditable]")
    if (e.key === "Escape") {
      if (root.classList.contains("show-legend")) showLegend(false)
      else deselect()
    } else if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) {
      e.preventDefault()
      q.focus()
      q.select()
    }
  })
  const onResize = () => {
    full.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen"
    measure()
    handle?.resize()
  }
  on(window, "resize", onResize)
  on(document, "fullscreenchange", onResize)

  q.placeholder = `Search ${data.nodes.length} notes`
  q.value = params.get("q") ?? ""
  refresh()
  measure()
  setView(saved("choice", "galaxy") === "map" ? "map" : "galaxy")
  const start = params.get("note") ?? from
  if (start !== null) select(start)
  window.addCleanup(() => {
    handle?.destroy()
    handle = null
  })
})
