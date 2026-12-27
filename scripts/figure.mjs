/**
 * Checks a note's evidence figure against the note (EDITORIAL 7.6). A figure restates the finding
 * where most readers meet it, so no number may be drawn or written in it that the note lacks.
 */
const LIMITS = { compare: [2, 6], trend: [3, 8], change: [1, 4] }

// "12.30%" and "12.3%" are one number, and so are "1,130" and "1130".
const plainNumbers = (text) =>
  String(text)
    .replace(/(\d),(?=\d{3})/g, "$1")
    .replace(/(\d+\.\d*?)0+(?!\d)/g, "$1")
    .replace(/(\d)\.(?=%)/g, "$1")

export function figureProblems(figure, body) {
  const f = figure ?? {}
  const kind = f.kind ?? "cases"
  const note = plainNumbers(body)
  const find = (n, after = "") =>
    new RegExp(`(?<![\\d.])${String(n).replace(".", "\\.")}(?!\\d|\\.\\d)${after}`).test(note)
  const has = (n, unit) => {
    if (n === 0 && /\b(none|no|never|zero|0)\b/i.test(note)) return true
    if (unit !== "%") return find(n)
    return find(n, "(?:%| percent\\b|,? (?:to|and|or|versus|against) [\\d.]+(?:%| percent\\b))")
  }
  const text = (s) => typeof s === "string" && s.trim() !== ""
  const real = (n) => typeof n === "number" && Number.isFinite(n) && n >= 0

  const numbers = [] // [number, unit]
  const words = []
  if (kind === "cases") {
    const steps = Array.isArray(f.steps) ? f.steps : []
    const shaped =
      Number.isInteger(f.total) &&
      f.total > 0 &&
      real(f.percent) &&
      f.percent <= 100 &&
      text(f.hit) &&
      text(f.miss) &&
      steps.length > 0 &&
      steps.every((s) => Number.isInteger(s?.value) && s.value >= 0 && text(s.text))
    if (!shaped) return ["figure needs total, percent, hit, miss, and steps of value + text"]
    numbers.push([f.total], [f.percent, "%"], ...steps.map((s) => [s.value]))
    words.push(f.hit, f.miss, ...steps.map((s) => s.text))
  } else if (LIMITS[kind]) {
    const [least, most] = LIMITS[kind]
    const rows = Array.isArray(f.rows) ? f.rows : []
    if (!text(f.unit)) return [`a ${kind} figure needs a unit: "%" or what is counted`]
    if (rows.length < least || rows.length > most) {
      return [`a ${kind} figure needs ${least} to ${most} rows, and this has ${rows.length}`]
    }
    const pair = kind === "change"
    const values = rows.flatMap((r) => (pair ? [r?.from, r?.to] : [r?.value]))
    if (!values.every(real) || !rows.every((r) => text(r.text))) {
      return [`every row of a ${kind} figure needs ${pair ? "from, to" : "value"} and text`]
    }
    if (pair && (!text(f.before) || !text(f.after))) {
      return ["a change figure needs before and after: the names of the two things compared"]
    }
    if (pair && rows.some((r) => r.from === r.to)) return ["a change figure row does not change"]
    if (f.total !== undefined && (f.unit === "%" || !Number.isInteger(f.total) || f.total <= 0)) {
      return ["figure total is a whole number, for counts only (not for %)"]
    }
    const top = f.unit === "%" ? 100 : (f.total ?? Infinity)
    if (values.some((v) => v > top)) return [`figure has a value over ${top}`]
    numbers.push(...values.map((v) => [v, f.unit]))
    if (f.total !== undefined) numbers.push([f.total])
    words.push(...rows.map((r) => r.text), ...(pair ? [f.before, f.after] : []))
  } else {
    return [`figure kind "${kind}" is not one of cases, compare, change, trend`]
  }

  for (const w of words) {
    for (const [n] of plainNumbers(w).matchAll(/\d+(?:\.\d+)?/g)) numbers.push([n])
  }
  const missing = numbers.filter(([n, unit]) => !has(n, unit))
  return [
    ...new Set(
      missing.map(
        ([n, u]) => `figure number ${n}${u === "%" ? "%" : ""} does not appear in the note`,
      ),
    ),
  ]
}
