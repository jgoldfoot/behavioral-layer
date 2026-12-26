// Shared graph renderers for The Behavioral Layer.
//
// Two views over the same corpus data, both vanilla canvas (zero dependencies):
//   createMap2D    -- the legible working map (sections as color, hover fades,
//                     collision-culled labels with halo)
//   createGalaxy3D -- the galaxy (perspective projection, additive glow, starfield,
//                     sections drawn together as constellations). The default on /graph.
//
// Design rules encoded here: emerald belongs to behavior/ (the thesis core) and to
// "current"; hover state fades rather than pops; labels are placed, not sprayed.

import type { ContentDetails } from "../../plugins/emitters/contentIndex"

export type BLNode = {
  id: string // simplified slug, "" = home
  t: string
  s: string // section key
  deg: number
  credit: string
  tags: string[]
  kind: string
  text: string
}
export type BLData = {
  nodes: BLNode[]
  edges: [number, number][]
  adj: Set<number>[]
  byId: Record<string, number>
}
export type BLHandle = {
  destroy(): void
  resize(): void
  /** Light these notes and fade the rest; null lights everything. */
  setMatches(m: Set<number> | null): void
  setCurrent(slug: string | null): void
  /** Center a note and light its links, or pass null to pull back to the whole galaxy. */
  select?(id: string | null): void
  /** Light a note without moving, for pointing at it from outside the canvas. */
  point?(id: string | null): void
  /** Move the camera while a control is held: -1 to 1 on each axis, all 0 to stop. */
  drive?(turn: number, tilt: number, zoom: number): void
  /** Zoom from 0 (far) to 1 (near). */
  setZoom?(level: number): void
  setShow?(show: Show): void
  /** Frame everything again. */
  reset?(): void
}
export type Show = { spin: boolean; lines: boolean; names: "sections" | "main" | "all" }
/** Edges of the canvas covered by the page's own controls and panels. */
export type Inset = { left: number; right: number; top: number; bottom: number }
const CLEAR: Inset = { left: 0, right: 0, top: 0, bottom: 0 }

export const BL_SECTIONS = [
  "behavior",
  "evaluate",
  "build",
  "models",
  "research",
  "signal",
  "briefings",
  "meta",
] as const
export const BL_SECTION_LABELS: Record<string, string> = {
  behavior: "Behavior",
  evaluate: "Evaluate",
  build: "Build",
  models: "Models",
  research: "Research",
  signal: "Signal",
  briefings: "Briefings",
  meta: "Site",
}
// Muted categorical palette; emerald stays with behavior (and "current").
const PAL_LIGHT: Record<string, string> = {
  behavior: "#059669",
  evaluate: "#4a7dbd",
  build: "#8a6fc0",
  models: "#c05f5f",
  research: "#c98b3d",
  signal: "#3aa6a0",
  briefings: "#8a94a3",
  meta: "#9ca3af",
}
const PAL_DARK: Record<string, string> = {
  behavior: "#34d399",
  evaluate: "#7aa7dd",
  build: "#a996dd",
  models: "#d99090",
  research: "#ddb06a",
  signal: "#63c6c0",
  briefings: "#a7b0bd",
  meta: "#7c8694",
}

// Where each section gathers. Behavior is what the site is about, so it holds the middle, and the
// others sit around it beside the sections they link to most. y is height, so the disc has depth.
const RING = ["signal", "research", "models", "evaluate", "build", "briefings"]
const HOME: Record<string, { x: number; y: number; z: number }> = {
  behavior: { x: 0, y: 0, z: 0 },
  meta: { x: 0, y: -110, z: 0 },
}
RING.forEach((name, i) => {
  const angle = (i / RING.length) * Math.PI * 2
  const reach = name === "signal" ? 270 : 225
  HOME[name] = {
    x: Math.cos(angle) * reach,
    y: i % 2 ? 40 : -30,
    z: Math.sin(angle) * reach,
  }
})
/** A section's name goes over the middle of its notes, just above the highest of them. */
function titleSpot(points: { x: number; y: number }[]) {
  const ys = points.map((p) => p.y).sort((a, b) => a - b)
  return {
    x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
    y: ys[Math.floor(ys.length * 0.08)],
  }
}

const reduced = () =>
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches

function sectionOf(id: string): string {
  if (id === "" || id === "about") return "meta"
  const seg = id.split("/")[0]
  return (BL_SECTIONS as readonly string[]).includes(seg) ? seg : "meta"
}

// Pages that list or draw the notes rather than being one.
const UNMAPPED = new Set(["404", "graph", "library"])

export async function loadGraphData(): Promise<BLData> {
  const raw = Object.entries<ContentDetails>(await fetchData)
  const simplify = (slug: string) =>
    slug === "index" ? "" : slug.endsWith("/index") ? slug.slice(0, -"index".length) : slug
  const nodes: BLNode[] = []
  const byId: Record<string, number> = {}
  for (const [slug, d] of raw) {
    if (UNMAPPED.has(slug)) continue
    const id = simplify(slug)
    byId[id] = nodes.length
    const s = sectionOf(id)
    nodes.push({
      id,
      t: d.title ?? id,
      s,
      deg: 0,
      credit: d.credit ?? "",
      tags: d.tags ?? [],
      kind: `${BL_SECTION_LABELS[s]} ${d.type ?? ""}`,
      text: d.content ?? "",
    })
  }
  const seen = new Set<string>()
  const edges: [number, number][] = []
  for (const [slug, d] of raw) {
    if (UNMAPPED.has(slug)) continue
    const a = byId[simplify(slug)]
    for (const l of d.links ?? []) {
      const b = byId[l]
      if (b === undefined || b === a) continue
      const key = a < b ? `${a}|${b}` : `${b}|${a}`
      if (seen.has(key)) continue
      seen.add(key)
      edges.push(a < b ? [a, b] : [b, a])
    }
  }
  const adj = nodes.map(() => new Set<number>())
  for (const [a, b] of edges) {
    nodes[a].deg++
    nodes[b].deg++
    adj[a].add(b)
    adj[b].add(a)
  }
  return { nodes, edges, adj, byId }
}

function loadPos(key: string): Record<string, number[]> {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? "{}")
  } catch {
    return {}
  }
}
function savePos(key: string, nodes: BLNode[], sim: any[]) {
  const out: Record<string, number[]> = {}
  nodes.forEach((n, i) => (out[n.id] = [sim[i].x, sim[i].y, sim[i].z ?? 0]))
  try {
    sessionStorage.setItem(key, JSON.stringify(out))
  } catch {
    /* full/unavailable: cache is best-effort */
  }
}
function h2r(h: string): [number, number, number] {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
}
function bfs2(adj: Set<number>[], i: number): Set<number> {
  const s = new Set([i])
  adj[i].forEach((a) => {
    s.add(a)
    adj[a].forEach((b) => s.add(b))
  })
  return s
}

const sectionMembers = (data: BLData) =>
  BL_SECTIONS.filter((s) => s !== "meta")
    .map((s) => ({ s, ids: data.nodes.flatMap((n, i) => (n.s === s ? [i] : [])) }))
    .filter(({ ids }) => ids.length > 0)

type CommonOpts = {
  getW(): number
  getH(): number
  onNavigate?: (id: string) => void
  current?: string | null
  getInset?: () => Inset
  /** Called with 0 (far) to 1 (near) whenever the zoom changes. */
  onZoom?: (level: number) => void
}

/** Zoom limits as a 0 to 1 scale that feels even, since zooming multiplies. */
const levelOf = (v: number, far: number, near: number) => Math.log(v / far) / Math.log(near / far)
const zoomOf = (level: number, far: number, near: number) => far * Math.pow(near / far, level)
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const LABEL_FONT = "'Schibsted Grotesk', -apple-system, sans-serif"

// ------------------------------------------------------------------ 2D map ---
export function createMap2D(
  canvas: HTMLCanvasElement,
  data: BLData,
  o: CommonOpts & { dark(): boolean; onSelect?: (id: string | null) => void },
): BLHandle {
  const ctx = canvas.getContext("2d")!
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  let W = o.getW(),
    H = o.getH()
  const EASE = reduced() ? 1 : 0.16
  const cache = loadPos("bl-pos5")
  const sim: any[] = data.nodes.map((n, i) => {
    const c = cache[n.id]
    return {
      x: c ? c[0] : HOME[n.s].x + ((i * 53) % 80) - 40,
      y: c ? c[1] : HOME[n.s].z * 0.8 + ((i * 37) % 60) - 30,
      vx: 0,
      vy: 0,
      a: 1,
      lo: 0,
    }
  })
  const eh = new Float32Array(data.edges.length)
  let alpha = Object.keys(cache).length ? 0.15 : 1
  let T = { x: 0, y: 0, k: 1 }
  let hover = -1,
    hset: Set<number> | null = null,
    matches: Set<number> | null = null,
    show: Show = { spin: false, lines: true, names: "main" },
    want = [0, 0, 0],
    vel = [0, 0, 0],
    zoomed = -1,
    CX = W / 2,
    CY = H / 2,
    curIdx = o.current != null ? (data.byId[o.current] ?? -1) : -1
  let sel = -1,
    sset: Set<number> | null = null,
    glide: { x: number; y: number; k: number } | null = null
  let dragN = -1,
    panning = false,
    lx = 0,
    ly = 0,
    raf = 0,
    dead = false

  function nr(i: number) {
    return 4 + Math.min(10, data.nodes[i].deg * 0.5)
  }
  const dim = (i: number) => matches !== null && !matches.has(i)
  const members = sectionMembers(data)
  const FAR = 0.4
  const NEAR = 5
  /** The part of the canvas no panel covers. */
  const view = () => {
    const e = o.getInset?.() ?? CLEAR
    const w = W - e.left - e.right
    const h = H - e.top - e.bottom
    return { w, h, x: e.left + w / 2, y: e.top + h / 2 }
  }
  /** Zoom about a point given in canvas pixels. */
  function zoomAt(k: number, px: number, py: number) {
    const k2 = clamp(k, FAR, NEAR)
    const wx = px - CX
    const wy = py - CY
    T.x = wx - ((wx - T.x) * k2) / T.k
    T.y = wy - ((wy - T.y) * k2) / T.k
    T.k = k2
  }
  function fit() {
    const xs = sim.map((n) => n.x)
    const ys = sim.map((n) => n.y)
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const { w, h } = view()
    const k = clamp(Math.min(w / (x1 - x0 + 70), h / (y1 - y0 + 70)), FAR, 2)
    return { x: (-(x0 + x1) / 2) * k, y: (-(y0 + y1) / 2) * k, k }
  }
  function step() {
    if (alpha <= 0.02 && dragN < 0) return
    const f = Math.max(alpha, 0.05)
    for (const [ai, bi] of data.edges) {
      const a = sim[ai],
        b = sim[bi]
      const dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.sqrt(dx * dx + dy * dy) || 1
      const pull = data.nodes[ai].s === data.nodes[bi].s ? 0.014 : 0.0025
      const sf = (pull * (d - 60) * f) / d
      a.vx += dx * sf
      a.vy += dy * sf
      b.vx -= dx * sf
      b.vy -= dy * sf
    }
    for (let i = 0; i < sim.length; i++)
      for (let j = i + 1; j < sim.length; j++) {
        const a = sim[i],
          b = sim[j]
        let dx = b.x - a.x,
          dy = b.y - a.y,
          d2 = dx * dx + dy * dy
        if (d2 < 64) d2 = 64
        if (d2 > 36000) continue
        const rf = (1500 * f) / d2,
          dd = Math.sqrt(d2)
        dx /= dd
        dy /= dd
        a.vx -= dx * rf
        a.vy -= dy * rf
        b.vx += dx * rf
        b.vy += dy * rf
      }
    for (let i = 0; i < sim.length; i++) {
      const n = sim[i]
      n.vx += (HOME[data.nodes[i].s].x - n.x) * 0.03 * f
      n.vy += (HOME[data.nodes[i].s].z * 0.8 - n.y) * 0.03 * f
      if (i === dragN) {
        n.vx = 0
        n.vy = 0
        continue
      }
      n.vx *= 0.8
      n.vy *= 0.8
      const sp = Math.sqrt(n.vx * n.vx + n.vy * n.vy)
      if (sp > 4) {
        n.vx *= 4 / sp
        n.vy *= 4 / sp
      }
      n.x += n.vx
      n.y += n.vy
    }
    alpha *= 0.996
  }
  if (!Object.keys(cache).length) for (let t = 0; t < 300; t++) step()
  if (reduced()) {
    for (let t = 0; t < 200; t++) step()
    alpha = 0
  }

  function palette() {
    return o.dark()
      ? {
          P: PAL_DARK,
          ink: "#eff6f0",
          mut: "#b9cdc3",
          line: "#2b5147",
          bg: "#0d2823",
          em: "#45dfa4",
        }
      : {
          P: PAL_LIGHT,
          ink: "#0c2a23",
          mut: "#35524a",
          line: "#bcd0c5",
          bg: "#eff5f0",
          em: "#0a7650",
        }
  }

  function draw() {
    const focus = hover >= 0 ? hover : sel
    const fset = hover >= 0 ? hset : sset
    const v = view()
    CX += (v.x - CX) * EASE
    CY += (v.y - CY) * EASE
    vel = vel.map((x, i) => x + (want[i] - x) * 0.2)
    if (Math.max(...vel.map(Math.abs)) > 0.004) {
      glide = null
      T.x -= vel[0] * 9
      T.y -= vel[1] * 9
      if (vel[2]) zoomAt(T.k * Math.exp(vel[2] * 0.025), CX, CY)
    }
    if (T.k !== zoomed) o.onZoom?.(levelOf((zoomed = T.k), FAR, NEAR))
    if (glide) {
      T.x += (glide.x - T.x) * EASE
      T.y += (glide.y - T.y) * EASE
      T.k += (glide.k - T.k) * EASE
      if (Math.abs(glide.x - T.x) + Math.abs(glide.y - T.y) < 0.5) glide = null
    }
    const { P, ink, mut, line, bg, em } = palette()
    for (let i = 0; i < sim.length; i++) {
      // The notes linked to the one in focus stay lit, whether or not the search found them.
      const t = focus >= 0 ? (fset!.has(i) ? 1 : 0.14) : dim(i) ? 0.12 : 1
      sim[i].a += (t - sim[i].a) * EASE
    }
    for (let i = 0; i < data.edges.length; i++) {
      const t = focus >= 0 && (data.edges[i][0] === focus || data.edges[i][1] === focus) ? 1 : 0
      eh[i] += (t - eh[i]) * EASE
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)
    ctx.translate(CX + T.x, CY + T.y)
    ctx.scale(T.k, T.k)
    for (let i = 0; i < data.edges.length; i++) {
      if (!show.lines && eh[i] < 0.05) continue
      const a = sim[data.edges[i][0]],
        b = sim[data.edges[i][1]]
      const minA = Math.min(a.a, b.a)
      let al = Math.max(0.04, 0.06 + 0.32 * ((minA - 0.12) / 0.88))
      al = al + (0.85 - al) * eh[i]
      ctx.globalAlpha = al
      ctx.strokeStyle = eh[i] > 0.5 ? mut : line
      ctx.lineWidth = 1 + 0.4 * eh[i]
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
    }
    for (let i = 0; i < sim.length; i++) {
      const n = sim[i]
      ctx.globalAlpha = n.a
      ctx.fillStyle = P[data.nodes[i].s]
      ctx.beginPath()
      ctx.arc(n.x, n.y, nr(i), 0, 7)
      ctx.fill()
      if (i === curIdx || i === sel) {
        ctx.strokeStyle = i === sel ? ink : em
        ctx.lineWidth = 2
        ctx.globalAlpha = Math.max(n.a, 0.6)
        ctx.beginPath()
        ctx.arc(n.x, n.y, nr(i) + 3.5, 0, 7)
        ctx.stroke()
      }
    }
    // labels: priority + greedy collision culling + halo
    const cand: number[] = []
    for (let i = 0; i < sim.length; i++) {
      const n = data.nodes[i]
      ;(sim[i] as any).pri = -1
      const inSet = focus >= 0 && fset!.has(i)
      if (dim(i) && !inSet) continue
      const isM = matches !== null
      if (i === focus) sim[i].pri = 100
      else if (isM && focus < 0) sim[i].pri = 60 + Math.min(20, n.deg)
      else if (i === curIdx && (focus < 0 || inSet)) sim[i].pri = 80
      else if (inSet) sim[i].pri = 40 + Math.min(30, n.deg)
      else if (focus < 0 && !n.id.endsWith("/") && show.names === "all")
        sim[i].pri = 1 + Math.min(30, n.deg)
      else if (
        focus < 0 &&
        !n.id.endsWith("/") &&
        show.names === "main" &&
        (n.deg >= 9 || T.k > 1.8)
      )
        sim[i].pri = 1 + Math.min(30, n.deg)
      if (sim[i].pri >= 0) cand.push(i)
    }
    cand.sort((a, b) => sim[b].pri - sim[a].pri)
    const boxes: number[][] = []
    const placed = new Set<number>()
    let nbr = 0
    const titles: { s: string; x: number; y: number }[] = []
    const vx0 = (v.x - v.w / 2 - CX - T.x) / T.k + 4,
      vy0 = (v.y - v.h / 2 - CY - T.y) / T.k + 4,
      vx1 = (v.x + v.w / 2 - CX - T.x) / T.k - 4,
      vy1 = (v.y + v.h / 2 - CY - T.y) / T.k - 4
    // Names keep one size on screen at any zoom.
    const px = 1 / T.k
    ctx.textAlign = "center"
    ctx.lineJoin = "round"
    // Section names first while looking around, and last when one note has the attention.
    const nameSections = () => {
      ctx.font = `700 ${17 * px}px ${LABEL_FONT}`
      for (const { s, ids } of members) {
        const at = titleSpot(ids.map((i) => sim[i]))
        const w2 = ctx.measureText(BL_SECTION_LABELS[s]).width / 2 + 5 * px
        const y = at.y - 20 * px
        const box = [at.x - w2, y - 17 * px, at.x + w2, y + 7 * px]
        if (boxes.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]))
          continue
        boxes.push(box)
        titles.push({ s, x: at.x, y })
      }
    }
    if (focus < 0) nameSections()
    for (const i of cand) {
      const isN = focus >= 0 && sim[i].pri < 80
      if (isN && nbr >= 12) continue
      const [nx, ny] = [sim[i].x, sim[i].y]
      if (nx < vx0 || nx > vx1 || ny < vy0 || ny > vy1) continue
      const full = data.nodes[i].t
      const lbl = full.length > 30 ? full.slice(0, 29) + "…" : full
      ctx.font = `${i === focus ? "600 " : ""}${13 * px}px ${LABEL_FONT}`
      const w2 = ctx.measureText(lbl).width / 2 + 4 * px
      const lx2 = Math.min(Math.max(sim[i].x, vx0 + w2), vx1 - w2)
      let ly2 = sim[i].y - nr(i) - 7 * px
      if (ly2 - 13 * px < vy0) ly2 = sim[i].y + nr(i) + 17 * px
      const box = [lx2 - w2, ly2 - 13 * px, lx2 + w2, ly2 + 5 * px]
      let clash = false
      for (const B of boxes)
        if (box[0] < B[2] && box[2] > B[0] && box[1] < B[3] && box[3] > B[1]) {
          clash = true
          break
        }
      if (clash) continue
      boxes.push(box)
      placed.add(i)
      sim[i].lx = lx2
      sim[i].ly = ly2
      sim[i].lb = lbl
      if (isN) nbr++
    }
    if (focus >= 0) nameSections()
    for (let i = 0; i < sim.length; i++) {
      const n = sim[i]
      n.lo += ((placed.has(i) ? 1 : 0) - n.lo) * EASE
      if (n.lo <= 0.03 || n.lx === undefined) continue
      const isM = matches !== null && matches.has(i)
      ctx.font = `${i === focus ? "600 " : ""}${13 * px}px ${LABEL_FONT}`
      ctx.globalAlpha = n.lo
      ctx.lineWidth = 3.5 * px
      ctx.strokeStyle = bg
      ctx.strokeText(n.lb, n.lx, n.ly)
      ctx.fillStyle = i === focus || isM ? ink : mut
      ctx.fillText(n.lb, n.lx, n.ly)
    }
    ctx.font = `700 ${17 * px}px ${LABEL_FONT}`
    ctx.lineWidth = 4 * px
    for (const { s, x, y } of titles) {
      ctx.globalAlpha = focus >= 0 ? 0.55 : 1
      ctx.strokeStyle = bg
      ctx.strokeText(BL_SECTION_LABELS[s], x, y)
      ctx.fillStyle = P[s]
      ctx.fillText(BL_SECTION_LABELS[s], x, y)
    }
    ctx.globalAlpha = 1
  }
  function loop() {
    if (dead) return
    step()
    draw()
    raf = requestAnimationFrame(loop)
  }

  function toWorld(mx: number, my: number) {
    return [(mx - CX - T.x) / T.k, (my - CY - T.y) / T.k]
  }
  function hit(mx: number, my: number) {
    const w = toWorld(mx, my)
    let best = -1,
      bd = 196
    for (let i = sim.length - 1; i >= 0; i--) {
      const dx = sim[i].x - w[0],
        dy = sim[i].y - w[1],
        d2 = dx * dx + dy * dy
      const rr = Math.max(10, nr(i) + 4)
      if (d2 <= rr * rr && d2 < bd) {
        bd = d2
        best = i
      }
    }
    return best
  }
  function pos(ev: MouseEvent) {
    const r = canvas.getBoundingClientRect()
    return [ev.clientX - r.left, ev.clientY - r.top]
  }
  let downAt = 0,
    moved = false
  // Pointer events, so one finger pans the map and two fingers zoom it.
  const fingers = new Map<number, number[]>()
  let pinch = 0
  const spread = () => {
    const [a, b] = [...fingers.values()]
    return Math.hypot(a[0] - b[0], a[1] - b[1])
  }
  const onDown = (ev: PointerEvent) => {
    const p = pos(ev)
    fingers.set(ev.pointerId, p)
    if (fingers.size === 2) {
      pinch = spread()
      dragN = -1
      panning = false
      moved = true
      return
    }
    downAt = performance.now()
    moved = false
    const h = hit(p[0], p[1])
    if (h >= 0) {
      dragN = h
      alpha = Math.max(alpha, 0.45)
    } else {
      panning = true
      lx = p[0]
      ly = p[1]
    }
  }
  const onUp = (ev: PointerEvent) => {
    fingers.delete(ev.pointerId)
    if (!moved && performance.now() - downAt < 450) {
      const p = pos(ev)
      const h = hit(p[0], p[1])
      if (o.onSelect) {
        if (h >= 0 || sel >= 0) o.onSelect(h >= 0 ? data.nodes[h].id : null)
      } else if (h >= 0) o.onNavigate?.(data.nodes[h].id)
    }
    if (ev.pointerType !== "mouse") hover = -1
    dragN = -1
    panning = false
  }
  const onWinUp = (ev: PointerEvent) => {
    fingers.delete(ev.pointerId)
    dragN = -1
    panning = false
  }
  const onMove = (ev: PointerEvent) => {
    const p = pos(ev)
    if (fingers.has(ev.pointerId)) {
      const was = fingers.get(ev.pointerId)!
      if (fingers.size === 2) {
        fingers.set(ev.pointerId, p)
        const now = spread()
        const [a, b] = [...fingers.values()]
        if (now > 0) zoomAt((T.k * now) / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        pinch = now
        return
      }
      // A tap is allowed to wobble.
      if (!moved && Math.hypot(p[0] - was[0], p[1] - was[1]) < 5) return
    }
    if (dragN >= 0) {
      moved = true
      const w = toWorld(p[0], p[1])
      sim[dragN].x = w[0]
      sim[dragN].y = w[1]
      alpha = Math.max(alpha, 0.45)
      return
    }
    if (panning) {
      moved = true
      glide = null
      T.x += p[0] - lx
      T.y += p[1] - ly
      lx = p[0]
      ly = p[1]
      return
    }
    const h = hit(p[0], p[1])
    hover = h
    if (h >= 0) {
      hset = new Set([h])
      data.adj[h].forEach((x) => hset!.add(x))
    }
    canvas.style.cursor = h >= 0 ? "pointer" : "grab"
  }
  const onLeave = () => (hover = -1)
  const onWheel = (ev: WheelEvent) => {
    ev.preventDefault()
    const p = pos(ev)
    glide = null
    zoomAt(T.k * Math.exp(-ev.deltaY * 0.0012), p[0], p[1])
  }
  canvas.addEventListener("pointerdown", onDown)
  canvas.addEventListener("pointerup", onUp)
  window.addEventListener("pointerup", onWinUp)
  window.addEventListener("pointercancel", onWinUp)
  canvas.style.touchAction = "none"
  canvas.addEventListener("pointermove", onMove)
  canvas.addEventListener("pointerleave", onLeave)
  canvas.addEventListener("wheel", onWheel, { passive: false })

  function resize() {
    W = Math.max(160, o.getW())
    H = Math.max(160, o.getH())
    canvas.width = W * dpr
    canvas.height = H * dpr
    canvas.style.width = W + "px"
    canvas.style.height = H + "px"
    if (raf) draw()
  }
  resize()
  CX = view().x
  CY = view().y
  T = fit()
  raf = requestAnimationFrame(loop)

  return {
    destroy() {
      dead = true
      cancelAnimationFrame(raf)
      savePos("bl-pos5", data.nodes, sim)
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointerup", onWinUp)
      window.removeEventListener("pointercancel", onWinUp)
      canvas.style.touchAction = ""
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerleave", onLeave)
      canvas.removeEventListener("wheel", onWheel)
    },
    resize,
    setMatches(m) {
      matches = m
    },
    drive(turn, tilt, zoom) {
      want = [turn, tilt, zoom]
    },
    setZoom(level) {
      glide = null
      zoomAt(zoomOf(level, FAR, NEAR), CX, CY)
    },
    setShow(s) {
      show = s
    },
    reset() {
      glide = fit()
    },
    setCurrent(slug) {
      curIdx = slug != null ? (data.byId[slug] ?? -1) : -1
    },
    select(id) {
      sel = id != null ? (data.byId[id] ?? -1) : -1
      sset = sel >= 0 ? new Set([sel, ...data.adj[sel]]) : null
      if (sel < 0) return
      // Move only if the panel or an edge covers the note.
      const v = view()
      const x = T.x + sim[sel].x * T.k
      const y = T.y + sim[sel].y * T.k
      if (Math.abs(x) > v.w / 2 - 60 || Math.abs(y) > v.h / 2 - 60)
        glide = { x: T.x - x, y: T.y - y, k: T.k }
    },
    point(id) {
      hover = id != null ? (data.byId[id] ?? -1) : -1
      hset = hover >= 0 ? new Set([hover, ...data.adj[hover]]) : null
    },
  }
}

// -------------------------------------------------------------- 3D galaxy ---
export function createGalaxy3D(
  canvas: HTMLCanvasElement,
  data: BLData,
  o: CommonOpts & {
    neighborhood?: boolean
    /** Clicking a star selects it instead of opening it; empty space deselects (null). */
    onSelect?: (id: string | null) => void
    stars?: number
  },
): BLHandle {
  const ctx = canvas.getContext("2d")!
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  let W = o.getW(),
    H = o.getH()
  const F = 470
  const BG = "#071713",
    INK = "#eff6f0",
    MUT = "#d3e2da"
  const FAR = 1500
  const NEAR = 110
  const EASE = reduced() ? 1 : 0.15
  const cache = loadPos("bl-pos6")
  const sim: any[] = data.nodes.map((n, i) => {
    const c = cache[n.id]
    return {
      x: c ? c[0] : HOME[n.s].x + (((i * 37) % 90) - 45),
      y: c ? c[1] : HOME[n.s].y + (((i * 23) % 70) - 35),
      z: c ? c[2] : HOME[n.s].z + (((i * 61) % 90) - 45),
      vx: 0,
      vy: 0,
      vz: 0,
      e: 1,
      va: o.neighborhood ? 0 : 1,
      lo: 0,
    }
  })
  const hubFlag = data.nodes.map((n) => n.id.endsWith("/") || n.id === "")
  let alpha = Object.keys(cache).length ? 0.1 : 1
  let yaw = 0.6,
    pitch = 0.4,
    dist = 760,
    tgt = { x: 0, y: 0, z: 0 }
  let hover = -1,
    hset: Set<number> | null = null,
    sel = -1,
    sset: Set<number> | null = null,
    matches: Set<number> | null = null,
    show: Show = { spin: !reduced(), lines: true, names: "main" },
    want = [0, 0, 0],
    vel = [0, 0, 0],
    zoomed = -1,
    prev = performance.now(),
    curIdx = o.current != null ? (data.byId[o.current] ?? -1) : -1
  let vis: Set<number> | null = null
  let anim: any = null,
    userD = false,
    lastTouch = performance.now(),
    dragging = false,
    pointed = -1,
    cx = W / 2,
    cy0 = H / 2,
    lx = 0,
    ly = 0,
    md: any = null,
    raf = 0,
    dead = false

  const nr = (i: number) => 3 + Math.min(9, data.nodes[i].deg * 0.45)
  function refreshVis() {
    vis = o.neighborhood && curIdx >= 0 ? bfs2(data.adj, curIdx) : null
  }
  refreshVis()
  if (o.neighborhood && curIdx >= 0) {
    tgt = { x: sim[curIdx].x, y: sim[curIdx].y, z: sim[curIdx].z }
  }

  function step() {
    if (alpha <= 0.02) return
    const f = Math.max(alpha, 0.05)
    for (const [ai, bi] of data.edges) {
      const a = sim[ai],
        b = sim[bi]
      const dx = b.x - a.x,
        dy = b.y - a.y,
        dz = b.z - a.z,
        d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1
      // Links inside a section pull harder than links across, so sections hold together.
      const pull = data.nodes[ai].s === data.nodes[bi].s ? 0.014 : 0.0025
      const sf = (pull * (d - 58) * f) / d
      a.vx += dx * sf
      a.vy += dy * sf
      a.vz += dz * sf
      b.vx -= dx * sf
      b.vy -= dy * sf
      b.vz -= dz * sf
    }
    for (let i = 0; i < sim.length; i++)
      for (let j = i + 1; j < sim.length; j++) {
        const a = sim[i],
          b = sim[j]
        let dx = b.x - a.x,
          dy = b.y - a.y,
          dz = b.z - a.z,
          d2 = dx * dx + dy * dy + dz * dz
        if (d2 < 100) d2 = 100
        if (d2 > 40000) continue
        const rf = (1500 * f) / d2,
          dd = Math.sqrt(d2)
        dx /= dd
        dy /= dd
        dz /= dd
        a.vx -= dx * rf
        a.vy -= dy * rf
        a.vz -= dz * rf
        b.vx += dx * rf
        b.vy += dy * rf
        b.vz += dz * rf
      }
    // Each star is drawn to its section's place, which is what makes the constellations.
    for (let i = 0; i < sim.length; i++) {
      const a = sim[i],
        h = HOME[data.nodes[i].s]
      a.vx += (h.x - a.x) * 0.03 * f
      a.vy += (h.y - a.y) * 0.024 * f
      a.vz += (h.z - a.z) * 0.03 * f
      a.vx *= 0.8
      a.vy *= 0.8
      a.vz *= 0.8
      const sp = Math.sqrt(a.vx * a.vx + a.vy * a.vy + a.vz * a.vz)
      if (sp > 4) {
        a.vx *= 4 / sp
        a.vy *= 4 / sp
        a.vz *= 4 / sp
      }
      a.x += a.vx
      a.y += a.vy
      a.z += a.vz
    }
    alpha *= 0.995
  }
  if (!Object.keys(cache).length) for (let t = 0; t < 780; t++) step()
  if (reduced()) alpha = 0

  const NSTARS = o.stars ?? 240
  const stars: any[] = []
  for (let st = 0; st < NSTARS; st++) {
    const u = (st * 0.618034) % 1,
      v = ((st * 0.754877) % 1) * 2 - 1
    const th = u * Math.PI * 2,
      ph = Math.acos(v),
      R = 2000 + ((st * 97) % 900)
    stars.push({
      x: R * Math.sin(ph) * Math.cos(th),
      y: R * Math.cos(ph) * 0.6,
      z: R * Math.sin(ph) * Math.sin(th),
      r: 0.4 + ((st * 13) % 9) / 11,
      a: 0.16 + ((st * 7) % 45) / 100,
      ph: (st % 628) / 100,
      sp: 0.4 + ((st * 11) % 10) / 10,
    })
  }

  function proj(x: number, y: number, z: number) {
    x -= tgt.x
    y -= tgt.y
    z -= tgt.z
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch)
    const xr = x * cy + z * sy,
      zr = -x * sy + z * cy
    const yr = y * cp - zr * sp,
      z2 = y * sp + zr * cp
    const depth = z2 + dist
    if (depth < 70) return null
    const s = F / depth
    return [cx + xr * s, cy0 + yr * s, s, depth]
  }
  const fog = (d: number) => Math.max(0.1, Math.min(1, (dist + 500 - d) / 600))
  const eio = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)
  /** The part of the canvas no panel covers. */
  const view = () => {
    const e = o.getInset?.() ?? CLEAR
    const w = W - e.left - e.right
    const h = H - e.top - e.bottom
    return { w, h, x: e.left + w / 2, y: e.top + h / 2 }
  }
  /** The middle of the galaxy, which it turns around. */
  function middle() {
    const of = (axis: "x" | "y" | "z") => {
      const v = sim.map((n) => n[axis]).sort((a, b) => a - b)
      return (v[Math.floor(v.length * 0.03)] + v[Math.floor(v.length * 0.97)]) / 2
    }
    return { x: of("x"), y: of("y"), z: of("z") }
  }
  /** A wide view looks along the disc; a tall one looks down on it, so both are filled. */
  const angle = () => {
    const { w, h } = view()
    return w < h ? 1 : 0.62
  }
  /** The distance from which the whole galaxy fills the view, whichever way it is turned. */
  function home() {
    const { w, h } = view()
    const m = middle()
    const reach = sim.map((n) => Math.hypot(n.x - m.x, n.z - m.z)).sort((a, b) => a - b)
    const R = reach[Math.floor(reach.length * 0.97)]
    const tall = R * Math.abs(Math.sin(pitch)) + 45
    const across = (R * F) / Math.max(80, w / 2 - 30)
    const down = (tall * F) / Math.max(80, h / 2 - 30) + R * Math.cos(pitch) * 0.45
    return clamp(Math.max(across, down), 260, FAR)
  }
  function frameNeed(ci: number, yV: number, pV: number) {
    const c = sim[ci],
      { w, h } = view(),
      mx = Math.max(70, w / 2 - 80),
      my = Math.max(60, h / 2 - 60)
    let need = 230
    const ids = [ci, ...data.adj[ci]]
    const cy = Math.cos(yV),
      sy = Math.sin(yV),
      cp = Math.cos(pV),
      sp = Math.sin(pV)
    for (const k of ids) {
      const n = sim[k]
      const x = n.x - c.x,
        y = n.y - c.y,
        z = n.z - c.z
      const xr = x * cy + z * sy,
        zr = -x * sy + z * cy
      const yr = y * cp - zr * sp,
        z2 = y * sp + zr * cp
      need = Math.max(need, (Math.abs(xr) * F) / mx - z2, (Math.abs(yr) * F) / my - z2)
    }
    return Math.min(1400, Math.max(240, need * 1.15 + 45))
  }
  function startAnim(to: any) {
    if (reduced()) {
      tgt = { x: to.tx, y: to.ty, z: to.tz }
      dist = to.d
      yaw = to.y
      pitch = to.p
      anim = null
      return
    }
    anim = {
      t0: performance.now(),
      dur: 650,
      f: { tx: tgt.x, ty: tgt.y, tz: tgt.z, d: dist, y: yaw, p: pitch },
      to,
    }
  }
  // Slide to a star without turning, and without zooming further than its links need, so the
  // rest of the galaxy stays where the reader last saw it.
  function focusOn(i: number) {
    sel = i
    sset = new Set([i, ...data.adj[i]])
    startAnim({
      tx: sim[i].x,
      ty: sim[i].y,
      tz: sim[i].z,
      // Near enough to follow the links, far enough to still see where in the galaxy this is.
      d: Math.min(dist, clamp(frameNeed(i, yaw, pitch), home() * 0.5, home() * 0.72)),
      y: yaw,
      p: pitch,
    })
  }
  function clearFocus() {
    if (sel < 0) return
    sel = -1
    sset = null
    const m = middle()
    startAnim({ tx: m.x, ty: m.y, tz: m.z, d: home(), y: yaw, p: pitch })
  }

  const dim = (i: number) => matches !== null && !matches.has(i)

  // One soft sprite per section, drawn at any size: cheaper and smoother than a gradient per star.
  const tint: Record<string, [number, number, number]> = {}
  const glow: Record<string, HTMLCanvasElement> = {}
  for (const s of BL_SECTIONS) {
    const c = (tint[s] = h2r(PAL_DARK[s])).join()
    const sprite = (glow[s] = document.createElement("canvas"))
    sprite.width = sprite.height = 128
    const g = sprite.getContext("2d")!
    const G = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    G.addColorStop(0, `rgba(${c},0.42)`)
    G.addColorStop(0.3, `rgba(${c},0.14)`)
    G.addColorStop(1, `rgba(${c},0)`)
    g.fillStyle = G
    g.fillRect(0, 0, 128, 128)
  }
  const mix = (a: string, b: string) =>
    `rgb(${tint[a].map((v, i) => Math.round((v + tint[b][i]) / 2)).join()})`
  const lineColor = data.edges.map(([a, b]) => mix(data.nodes[a].s, data.nodes[b].s))
  const members = sectionMembers(data)
  const titleGlow: Record<string, number> = {}

  function draw(now: number) {
    const dt = clamp((now - prev) / 16.7, 0, 3)
    prev = now
    vel = vel.map((x, i) => x + (want[i] - x) * 0.2)
    if (Math.max(...vel.map(Math.abs)) > 0.004) {
      lastTouch = performance.now()
      anim = null
      yaw += vel[0] * 0.024 * dt
      pitch = clamp(pitch + vel[1] * 0.018 * dt, -1.35, 1.35)
      dist = clamp(dist * Math.exp(-vel[2] * 0.018 * dt), NEAR, FAR)
    }
    if (dist !== zoomed) o.onZoom?.(levelOf((zoomed = dist), FAR, NEAR))
    if (anim) {
      const k = Math.min(1, (performance.now() - anim.t0) / anim.dur),
        e = eio(k)
      tgt.x = anim.f.tx + (anim.to.tx - anim.f.tx) * e
      tgt.y = anim.f.ty + (anim.to.ty - anim.f.ty) * e
      tgt.z = anim.f.tz + (anim.to.tz - anim.f.tz) * e
      dist = anim.f.d + (anim.to.d - anim.f.d) * e
      yaw = anim.f.y + (anim.to.y - anim.f.y) * e
      pitch = anim.f.p + (anim.to.p - anim.f.p) * e
      if (k >= 1) anim = null
    } else {
      if (o.neighborhood && curIdx >= 0) {
        tgt.x += (sim[curIdx].x - tgt.x) * (reduced() ? 1 : 0.08)
        tgt.y += (sim[curIdx].y - tgt.y) * (reduced() ? 1 : 0.08)
        tgt.z += (sim[curIdx].z - tgt.z) * (reduced() ? 1 : 0.08)
        if (!userD) dist += (frameNeed(curIdx, yaw, pitch) - dist) * (reduced() ? 1 : 0.06)
      }
      if (sel >= 0) {
        // Stay with the star while the galaxy settles.
        tgt.x += (sim[sel].x - tgt.x) * 0.08
        tgt.y += (sim[sel].y - tgt.y) * 0.08
        tgt.z += (sim[sel].z - tgt.z) * 0.08
      }
      // Hold still while a note is open: nobody wants to read beside a moving picture.
      if (show.spin && !dragging && sel < 0 && !matches && performance.now() - lastTouch > 3500)
        yaw += 0.0011 * dt
    }
    const v = view()
    cx += (v.x - cx) * EASE
    // The near side of the disc spreads downward, so the whole of it sits a little high.
    cy0 += (v.y - (sel < 0 ? v.h * 0.06 : 0) - cy0) * EASE
    const fIdx = sel >= 0 ? sel : hover
    const fSet = sel >= 0 ? sset : hset
    const lit = pointed >= 0 ? pointed : sel >= 0 ? hover : -1
    for (let i = 0; i < sim.length; i++) {
      const n = sim[i]
      // The notes linked to the one in focus stay lit, whether or not the search found them.
      const near = fIdx >= 0 && (i === lit || fSet!.has(i))
      const t = near ? 1 : fIdx >= 0 ? (dim(i) ? 0.2 : 0.3) : dim(i) ? 0.08 : 1
      n.e += (t - n.e) * EASE
      const visT = vis ? (vis.has(i) ? 1 : 0) : 1
      n.va += (visT - n.va) * EASE
      const p = n.va > 0.02 ? proj(n.x, n.y, n.z) : null
      n.sx = p ? p[0] : -9e3
      n.sy = p ? p[1] : -9e3
      n.ss = p ? p[2] : 0
      n.sd = p ? p[3] : 9e9
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = BG
    ctx.fillRect(0, 0, W, H)
    for (const s2 of stars) {
      const pp = proj(s2.x, s2.y, s2.z)
      if (!pp) continue
      const tw = reduced() ? 1 : 0.75 + 0.25 * Math.sin(now * 0.001 * s2.sp + s2.ph)
      ctx.globalAlpha = s2.a * tw
      ctx.fillStyle = "#d5e5dc"
      ctx.beginPath()
      ctx.arc(pp[0], pp[1], s2.r, 0, 7)
      ctx.fill()
    }
    ctx.globalCompositeOperation = "lighter"
    // A faint haze behind each section, so it reads as one constellation from far away.
    if (!o.neighborhood)
      for (const { s, ids } of members) {
        const c = [0, 0, 0]
        let lightness = 0
        for (const i of ids) {
          c[0] += sim[i].x / ids.length
          c[1] += sim[i].y / ids.length
          c[2] += sim[i].z / ids.length
          lightness += sim[i].e / ids.length
        }
        const at = proj(c[0], c[1], c[2])
        if (!at) continue
        const size = (90 + 14 * Math.sqrt(ids.length)) * at[2]
        ctx.globalAlpha = 0.16 * lightness
        ctx.drawImage(glow[s], at[0] - size, at[1] - size, size * 2, size * 2)
      }
    for (let i = 0; i < data.edges.length; i++) {
      const a = sim[data.edges[i][0]],
        b = sim[data.edges[i][1]]
      if (a.ss <= 0 || b.ss <= 0) continue
      const va = Math.min(a.va, b.va)
      if (va <= 0.05) continue
      const em = fIdx >= 0 && (data.edges[i][0] === fIdx || data.edges[i][1] === fIdx)
      if (!show.lines && !em) continue
      const al = 0.17 * fog((a.sd + b.sd) / 2) * Math.min(a.e, b.e) * va + (em ? 0.6 : 0)
      ctx.globalAlpha = Math.min(0.85, al)
      ctx.strokeStyle = lineColor[i]
      ctx.lineWidth = em ? 1.5 : 0.9
      ctx.beginPath()
      ctx.moveTo(a.sx, a.sy)
      ctx.lineTo(b.sx, b.sy)
      ctx.stroke()
    }
    ctx.globalCompositeOperation = "source-over"
    const order = sim.map((_, ix) => ix).sort((a, b) => sim[b].sd - sim[a].sd)
    for (const i of order) {
      const n = sim[i]
      if (n.va <= 0.03 || n.ss <= 0) continue
      const r = nr(i) * n.ss * 1.5,
        fg = fog(n.sd),
        s = data.nodes[i].s,
        core = tint[s].map((c) => Math.round(c + (255 - c) * 0.12)).join()
      ctx.globalAlpha = fg * n.e * n.va
      ctx.drawImage(glow[s], n.sx - r * 2, n.sy - r * 2, r * 4, r * 4)
      ctx.globalAlpha = Math.min(1, fg * n.e * n.va * 1.5)
      ctx.fillStyle = `rgb(${core})`
      ctx.beginPath()
      ctx.arc(n.sx, n.sy, Math.max(1.2, r * 0.52), 0, 7)
      ctx.fill()
      if (r > 6) {
        ctx.strokeStyle = BG
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }
    if (curIdx >= 0 && sim[curIdx].ss > 0) {
      const n = sim[curIdx]
      ctx.globalAlpha = Math.max(0.55, n.e)
      ctx.strokeStyle = "#45dfa4"
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.arc(n.sx, n.sy, nr(curIdx) * n.ss * 1.5 + 5, 0, 7)
      ctx.stroke()
    }
    for (const [i, color] of [
      [sel, "#ffffff"],
      [lit, "#45dfa4"],
    ] as [number, string][]) {
      if (i < 0 || sim[i].ss <= 0) continue
      ctx.globalAlpha = 1
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(sim[i].sx, sim[i].sy, Math.max(9, nr(i) * sim[i].ss * 1.5 + 5), 0, 7)
      ctx.stroke()
    }
    // labels
    const cand: number[] = []
    for (let i = 0; i < sim.length; i++) {
      const n = data.nodes[i]
      sim[i].pri = -1
      const inSet = fIdx >= 0 && fSet!.has(i)
      if (sim[i].va <= 0.5 || sim[i].ss <= 0 || (dim(i) && !inSet && i !== lit)) continue
      if (i === fIdx) sim[i].pri = 100
      else if (i === lit) sim[i].pri = 95
      else if (matches && fIdx < 0) sim[i].pri = 60 + Math.min(20, n.deg)
      else if (i === curIdx && (fIdx < 0 || inSet)) sim[i].pri = 80
      else if (inSet || (o.neighborhood && curIdx >= 0 && data.adj[curIdx].has(i) && fIdx < 0))
        sim[i].pri = 40 + Math.min(30, n.deg)
      else if (hubFlag[i]) sim[i].pri = -1
      else if (fIdx < 0 && show.names === "all") sim[i].pri = 1 + Math.min(30, n.deg)
      else if (fIdx < 0 && show.names === "main" && n.deg >= 12)
        sim[i].pri = 1 + Math.min(30, n.deg)
      if (sim[i].pri >= 0) cand.push(i)
    }
    cand.sort((a, b) => sim[b].pri - sim[a].pri)
    const boxes: number[][] = []
    const placed = new Set<number>()
    let nbr = 0
    ctx.textAlign = "center"
    ctx.lineJoin = "round"
    const nbrCap = o.neighborhood ? 8 : v.w * v.h < 160000 ? 4 : 12
    const fontOf = (i: number) =>
      o.neighborhood
        ? `11px ${LABEL_FONT}`
        : `${i === fIdx || i === lit ? "600 14px" : "13px"} ${LABEL_FONT}`
    // Section names first while looking around, and last when one note has the attention. They
    // stay up either way: they are how you know where you are.
    const titles: Record<string, { x: number; y: number }> = {}
    const nameSections = () => {
      if (o.neighborhood) return
      ctx.font = `700 17px ${LABEL_FONT}`
      for (const { s, ids } of members) {
        const seen = ids.filter((i) => sim[i].ss > 0).map((i) => ({ x: sim[i].sx, y: sim[i].sy }))
        if (!seen.length) continue
        const at = titleSpot(seen)
        const w2 = ctx.measureText(BL_SECTION_LABELS[s]).width / 2 + 6
        const y = at.y - 24
        if (Math.abs(at.x - v.x) > v.w / 2 - w2 || Math.abs(y - v.y) > v.h / 2 - 14) continue
        const box = [at.x - w2, y - 18, at.x + w2, y + 8]
        if (boxes.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]))
          continue
        boxes.push(box)
        titles[s] = { x: at.x, y }
      }
    }
    if (fIdx < 0) nameSections()
    for (const i of cand) {
      const isN = fIdx >= 0 && sim[i].pri >= 40 && sim[i].pri < 80
      if (isN && nbr >= nbrCap) continue
      // A name belongs beside its star, so neither shows once the star is behind a panel.
      const n = sim[i]
      if (Math.abs(n.sx - v.x) > v.w / 2 - 8 || Math.abs(n.sy - v.y) > v.h / 2 - 8) continue
      const full = data.nodes[i].t
      const lbl = full.length > 34 ? full.slice(0, 33) + "…" : full
      ctx.font = fontOf(i)
      const w2 = ctx.measureText(lbl).width / 2 + 4
      const lx2 = clamp(n.sx, v.x - v.w / 2 + w2 + 6, v.x + v.w / 2 - w2 - 6)
      let ly2 = sim[i].sy - nr(i) * sim[i].ss * 1.5 - 8
      if (ly2 < v.y - v.h / 2 + 16) ly2 = sim[i].sy + nr(i) * sim[i].ss * 1.5 + 14
      const box = [lx2 - w2, ly2 - 12, lx2 + w2, ly2 + 5]
      let clash = false
      for (const B of boxes)
        if (box[0] < B[2] && box[2] > B[0] && box[1] < B[3] && box[3] > B[1]) {
          clash = true
          break
        }
      if (clash) continue
      boxes.push(box)
      placed.add(i)
      sim[i].lx = lx2
      sim[i].ly = ly2
      sim[i].lb = lbl
      if (isN) nbr++
    }
    if (fIdx >= 0) nameSections()
    for (let i = 0; i < sim.length; i++) {
      const n = sim[i]
      n.lo += ((placed.has(i) ? 1 : 0) - n.lo) * EASE
      if (n.lo <= 0.03 || n.lx === undefined) continue
      ctx.font = fontOf(i)
      ctx.globalAlpha = n.lo * Math.max(n.va, 0.3)
      ctx.lineWidth = 3.5
      ctx.strokeStyle = BG
      ctx.strokeText(n.lb, n.lx, n.ly)
      ctx.fillStyle = i === fIdx || i === lit ? INK : MUT
      ctx.fillText(n.lb, n.lx, n.ly)
      // Under the star being pointed at: where it is filed and how connected it is.
      if (!o.neighborhood && i === (lit >= 0 ? lit : sel < 0 ? hover : -1)) {
        const { s, deg } = data.nodes[i]
        const about = `${BL_SECTION_LABELS[s]}, ${deg} ${deg === 1 ? "link" : "links"}`
        const y = n.sy + Math.max(9, nr(i) * n.ss * 1.5) + 20
        ctx.font = `13px ${LABEL_FONT}`
        ctx.strokeText(about, n.lx, y)
        ctx.fillStyle = PAL_DARK[s]
        ctx.fillText(about, n.lx, y)
      }
    }
    ctx.font = `700 17px ${LABEL_FONT}`
    ctx.lineWidth = 4
    for (const { s, ids } of members) {
      const lightness = ids.reduce((sum, i) => sum + sim[i].e, 0) / ids.length
      const want = titles[s] ? Math.max(0.6, lightness) : 0
      titleGlow[s] = (titleGlow[s] ?? 0) + (want - (titleGlow[s] ?? 0)) * EASE
      const at = titles[s]
      if (!at || titleGlow[s] < 0.03) continue
      ctx.globalAlpha = titleGlow[s]
      ctx.strokeStyle = BG
      ctx.strokeText(BL_SECTION_LABELS[s], at.x, at.y)
      ctx.fillStyle = PAL_DARK[s]
      ctx.fillText(BL_SECTION_LABELS[s], at.x, at.y)
    }
    ctx.globalAlpha = 1
  }
  function loop(now: number) {
    if (dead) return
    step()
    draw(now || 0)
    raf = requestAnimationFrame(loop)
  }

  function pos(ev: MouseEvent) {
    const r = canvas.getBoundingClientRect()
    return [ev.clientX - r.left, ev.clientY - r.top]
  }
  function hit(p: number[]) {
    let best = -1,
      bd = 196
    for (let i = 0; i < sim.length; i++) {
      const n = sim[i]
      if (n.va <= 0.5 || n.ss <= 0) continue
      const dx = n.sx - p[0],
        dy = n.sy - p[1],
        d2 = dx * dx + dy * dy
      const rr = Math.max(10, nr(i) * n.ss * 1.5 + 6)
      if (d2 < rr * rr && d2 < bd) {
        bd = d2
        best = i
      }
    }
    return best
  }
  // Pointer events, so one finger turns the galaxy and two fingers zoom it.
  const fingers = new Map<number, number[]>()
  let pinch = 0
  const spread = () => {
    const [a, b] = [...fingers.values()]
    return Math.hypot(a[0] - b[0], a[1] - b[1])
  }
  const zoom = (by: number) => {
    lastTouch = performance.now()
    anim = null
    userD = true
    dist = clamp(dist * by, NEAR, FAR)
  }
  const onDown = (ev: PointerEvent) => {
    const p = pos(ev)
    fingers.set(ev.pointerId, p)
    if (fingers.size === 2) {
      pinch = spread()
      md = null
      return
    }
    dragging = true
    lx = p[0]
    ly = p[1]
    md = { x: p[0], y: p[1], t: performance.now(), mv: false }
    lastTouch = performance.now()
  }
  const onUp = (ev: PointerEvent) => {
    fingers.delete(ev.pointerId)
    if (md && !md.mv && performance.now() - md.t < 450) {
      const h = hit(pos(ev))
      if (o.onSelect) {
        if (h >= 0 || sel >= 0) o.onSelect(h >= 0 ? data.nodes[h].id : null)
      } else if (h >= 0 && h !== curIdx) {
        o.onNavigate?.(data.nodes[h].id)
      }
    }
    md = null
    if (ev.pointerType !== "mouse") hover = -1
  }
  const onWinUp = (ev: PointerEvent) => {
    fingers.delete(ev.pointerId)
    dragging = false
  }
  const onMove = (ev: PointerEvent) => {
    const p = pos(ev)
    lastTouch = performance.now()
    if (fingers.has(ev.pointerId)) fingers.set(ev.pointerId, p)
    if (fingers.size === 2) {
      const now = spread()
      if (now > 0) zoom(pinch / now)
      pinch = now
      return
    }
    if (dragging) {
      if (md && (Math.abs(p[0] - md.x) > 5 || Math.abs(p[1] - md.y) > 5)) md.mv = true
      if (md && md.mv) anim = null
      yaw += (p[0] - lx) * 0.005
      pitch = Math.min(1.25, Math.max(-1.25, pitch + (p[1] - ly) * 0.004))
      lx = p[0]
      ly = p[1]
      return
    }
    hover = hit(p)
    if (hover >= 0) {
      hset = new Set([hover])
      data.adj[hover].forEach((x) => hset!.add(x))
    }
    canvas.style.cursor = hover >= 0 ? "pointer" : "grab"
  }
  const onLeave = () => (hover = -1)
  const onWheel = (ev: WheelEvent) => {
    ev.preventDefault()
    zoom(Math.exp(ev.deltaY * 0.0012))
  }
  canvas.addEventListener("pointerdown", onDown)
  canvas.style.touchAction = "none"
  canvas.addEventListener("pointerup", onUp)
  window.addEventListener("pointerup", onWinUp)
  window.addEventListener("pointercancel", onWinUp)
  canvas.addEventListener("pointermove", onMove)
  canvas.addEventListener("pointerleave", onLeave)
  canvas.addEventListener("wheel", onWheel, { passive: false })

  function resize() {
    W = Math.max(160, o.getW())
    H = Math.max(160, o.getH())
    canvas.width = W * dpr
    canvas.height = H * dpr
    canvas.style.width = W + "px"
    canvas.style.height = H + "px"
    if (!o.neighborhood && !userD && sel < 0) dist = home()
    if (raf) draw(performance.now())
  }
  resize()
  cx = view().x
  cy0 = view().y - view().h * 0.06
  if (!o.neighborhood) {
    pitch = angle()
    tgt = middle()
    dist = home()
  }
  raf = requestAnimationFrame(loop)

  return {
    destroy() {
      dead = true
      cancelAnimationFrame(raf)
      savePos("bl-pos6", data.nodes, sim)
      canvas.removeEventListener("pointerdown", onDown)
      canvas.style.touchAction = ""
      canvas.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointerup", onWinUp)
      window.removeEventListener("pointercancel", onWinUp)
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerleave", onLeave)
      canvas.removeEventListener("wheel", onWheel)
    },
    resize,
    setMatches(m) {
      matches = m
    },
    drive(turn, tilt, zoom) {
      want = [turn, tilt, zoom]
      userD ||= zoom !== 0
    },
    setZoom(level) {
      lastTouch = performance.now()
      anim = null
      userD = true
      dist = zoomOf(level, FAR, NEAR)
    },
    setShow(s) {
      if (s.spin && !show.spin) lastTouch = 0
      show = s
    },
    reset() {
      userD = false
      const near = Math.round((yaw - 0.6) / (2 * Math.PI)) * 2 * Math.PI
      if (sel >= 0) return focusOn(sel)
      const m = middle()
      startAnim({ tx: m.x, ty: m.y, tz: m.z, d: home(), y: 0.6 + near, p: angle() })
    },
    select(id) {
      const i = id != null ? (data.byId[id] ?? -1) : -1
      if (i >= 0) focusOn(i)
      else clearFocus()
    },
    point(id) {
      pointed = id != null ? (data.byId[id] ?? -1) : -1
    },
    setCurrent(slug) {
      curIdx = slug != null ? (data.byId[slug] ?? -1) : -1
      userD = false
      alpha = Math.max(alpha, 0.25)
      refreshVis()
    },
  }
}
