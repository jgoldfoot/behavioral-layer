import { resolveRelative } from "../util/path"
import { QuartzPluginData } from "../plugins/vfile"
import { QuartzComponent, QuartzComponentProps } from "./types"
import { GlobalConfiguration } from "../cfg"
import { getDate } from "./Date"
import {
  briefings,
  coversOf,
  creditLabel,
  groupByDay,
  isNote,
  leadSentences,
  longDate,
  addedOn,
  sectionName,
  sectionOf,
  smart,
} from "../util/publication"

export type SortFn = (f1: QuartzPluginData, f2: QuartzPluginData) => number

export function byDateAndAlphabetical(cfg: GlobalConfiguration): SortFn {
  return (f1, f2) => {
    const [d1, d2] = [f1, f2].map((f) => (f.dates ? getDate(cfg, f)!.getTime() : 0))
    const [t1, t2] = [f1, f2].map((f) => f.frontmatter?.title.toLowerCase() ?? "")
    return d2 - d1 || t1.localeCompare(t2)
  }
}

type Props = {
  limit?: number
  sort?: SortFn
  /** What the narrow column says about each entry. */
  label?: "credit" | "section" | "covers"
  /** Group under dates, for sections where when it happened is the point. */
  byDay?: boolean
} & QuartzComponentProps

export const PageList: QuartzComponent = (props: Props) => {
  const { cfg, fileData, allFiles, limit, sort, byDay } = props
  const kind = props.label ?? "section"
  const sorted =
    kind === "covers" ? briefings(allFiles) : [...allFiles].sort(sort ?? byDateAndAlphabetical(cfg))
  const list = sorted.filter((p) => isNote(p)).slice(0, limit)

  const label = (p: QuartzPluginData) =>
    kind === "credit"
      ? creditLabel(p)
      : kind === "covers"
        ? (coversOf(p)?.dates ?? longDate(addedOn(p)))
        : sectionName(sectionOf(p))

  const rows = (pages: QuartzPluginData[]) => (
    <ul class="rows">
      {pages.map((p) => (
        <li>
          <b>{label(p)}</b>
          <a href={resolveRelative(fileData.slug!, p.slug!)}>{smart(p.frontmatter?.title ?? "")}</a>
          <p>{leadSentences(p)}</p>
        </li>
      ))}
    </ul>
  )

  if (!byDay) return rows(list)
  return (
    <>
      {groupByDay(list).map(([day, pages]) => (
        <div class="day">
          <h2>{longDate(day)}</h2>
          {rows(pages)}
        </div>
      ))}
    </>
  )
}
