import { Figure } from "../util/publication"

// The evidence figure: one mark per case, drawn at true scale. Two SVG patterns tile the marks, so
// a thousand of them cost a few elements and need no script.
function Field({ figure, narrow }: { figure: Figure; narrow?: boolean }) {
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

export function Evidence({ figure }: { figure: Figure }) {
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
            <p>{text}</p>
          </div>
        ))}
      </figcaption>
    </figure>
  )
}
