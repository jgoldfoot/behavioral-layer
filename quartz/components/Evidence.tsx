import { Cases, Change, Figure, Rows, smart } from "../util/publication"

// The evidence figure, drawn from the note's own numbers. Thin marks are cases, one each; solid
// bars are shares, measured from the page's left edge. No script, and every number is real text.

// Two SVG patterns tile the marks, so a thousand of them cost a few elements.
function Field({ figure, narrow }: { figure: Cases; narrow?: boolean }) {
  const { total, percent, hit, miss } = figure
  const [w, h, mw, mh, shape] = narrow ? [12, 14, 5, 9, 1.95] : [12, 31, 4.6, 23, 17.57]
  const rows = Math.max(1, Math.round(Math.sqrt(total / shape)))
  const cols = Math.ceil(total / rows)
  const id = narrow ? "narrow" : "wide"
  // Marks fill top to bottom, then left to right: whole columns plus one partial column.
  const region = (from: number, to: number, cls: string) => {
    const out = []
    for (let i = from; i < to; ) {
      const col = Math.floor(i / rows)
      const row = i % rows
      const whole = row === 0 ? Math.floor((to - i) / rows) : 0
      const n = whole > 0 ? whole * rows : Math.min(rows - row, to - i)
      out.push(
        <rect
          x={col * w}
          y={row * h}
          width={whole > 0 ? whole * w : w}
          height={whole > 0 ? rows * h : n * h}
          fill={`url(#field-${cls}-${id})`}
        />,
      )
      i += n
    }
    return out
  }
  const marked = Math.round((total * percent) / 100)
  return (
    <svg
      class={`field-${id}`}
      viewBox={`0 0 ${cols * w} ${rows * h}`}
      role="img"
      aria-label={`${total} marks, one for each case. About ${percent}% are ${hit.toLowerCase()}. The rest are ${miss.toLowerCase()}.`}
    >
      <defs>
        {["hit", "miss"].map((cls) => (
          <pattern id={`field-${cls}-${id}`} width={w} height={h} patternUnits="userSpaceOnUse">
            <rect class={cls} x={(w - mw) / 2} y={(h - mh) / 2} width={mw} height={mh} />
          </pattern>
        ))}
      </defs>
      {region(0, marked, "hit")}
      {region(marked, total, "miss")}
    </svg>
  )
}

function CasesFigure({ figure }: { figure: Cases }) {
  return (
    <figure class="evidence">
      <div class="field">
        <Field figure={figure} />
        <Field figure={figure} narrow />
      </div>
      <figcaption class="tiers">
        {figure.steps.map(({ value, text }, i) => (
          <div class="tier">
            <div class="slot">
              {i === 0 ? (
                <span class="key">
                  <span class="key-hit">{figure.hit}</span>
                  <span class="key-miss">{figure.miss}</span>
                </span>
              ) : value === 0 ? (
                <span class="none" />
              ) : value <= 40 ? (
                <svg viewBox={`0 0 ${value * 12} 23`} aria-hidden="true">
                  {Array.from({ length: value }, (_, n) => (
                    <rect x={n * 12} width="4.6" height="23" />
                  ))}
                </svg>
              ) : null}
            </div>
            <b>{value.toLocaleString("en-US")}</b>
            <p>{smart(text)}</p>
          </div>
        ))}
      </figcaption>
    </figure>
  )
}

const amount = (value: number, { unit }: Rows | Change) =>
  value.toLocaleString("en-US", { maximumFractionDigits: 2 }) + (unit === "%" ? "%" : "")

/** What the full width stands for: the known total, or, for small numbers, just past the largest. */
function scaleOf(figure: Rows | Change) {
  const { unit, total } = figure
  const values =
    figure.kind === "change"
      ? figure.rows.flatMap((r) => [r.from, r.to])
      : figure.rows.map((r) => r.value)
  const most = Math.max(...values)
  const whole = total ?? (unit === "%" && most >= 20 ? 100 : undefined)
  return {
    share: (value: number) => value / (whole ?? (most * 1.25 || 1)),
    note: `Drawn to scale ${
      whole
        ? `against ${unit === "%" ? "100%" : `${whole.toLocaleString("en-US")} ${unit}`}`
        : "from zero"
    }.`,
  }
}

function RowsFigure({ figure }: { figure: Rows }) {
  const { share, note } = scaleOf(figure)
  return (
    <figure class={`evidence plot ${figure.kind}`}>
      <ul style={`--n: ${figure.rows.length}`}>
        {figure.rows.map((row) => (
          <li style={`--v: ${share(row.value).toFixed(4)}`}>
            <div class="says">
              <b>
                {amount(row.value, figure)}
                {figure.total && <span> of {figure.total.toLocaleString("en-US")}</span>}
              </b>
              <p>{smart(row.text)}</p>
            </div>
            <div class="track">
              <i class="bar" />
            </div>
          </li>
        ))}
      </ul>
      <figcaption>{note}</figcaption>
    </figure>
  )
}

function ChangeFigure({ figure }: { figure: Change }) {
  const { share, note } = scaleOf(figure)
  return (
    <figure class="evidence plot change">
      <p class="key">
        <span class="key-was">{figure.before}</span>
        <span class="key-now">{figure.after}</span>
      </p>
      <ul>
        {figure.rows.map((row) => (
          <li style={`--from: ${share(row.from).toFixed(4)}; --to: ${share(row.to).toFixed(4)}`}>
            <div class="says">
              <b>
                <span>{amount(row.from, figure)} to</span> {amount(row.to, figure)}
              </b>
              <p>{smart(row.text)}</p>
            </div>
            <div class={row.to > row.from ? "track" : "track fell"}>
              <i class="moved" />
              <i class="was" />
              <i class="now" />
            </div>
          </li>
        ))}
      </ul>
      <figcaption>{note}</figcaption>
    </figure>
  )
}

export function Evidence({ figure }: { figure: Figure }) {
  if (figure.kind === "change") return <ChangeFigure figure={figure} />
  if (figure.kind === "compare" || figure.kind === "trend") return <RowsFigure figure={figure} />
  return <CasesFigure figure={figure as Cases} />
}
