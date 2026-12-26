import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { Evidence } from "./Evidence"
import { QuartzPluginData } from "../plugins/vfile"
import { resolveRelative } from "../util/path"
import {
  addedOn,
  coversOf,
  creditOf,
  figureOf,
  headlineLines,
  isNote,
  longDate,
  sectionName,
  sectionOf,
  smart,
  titleOf,
} from "../util/publication"

export function Headline({ title, as: Tag = "h1" }: { title: string; as?: "h1" | "h2" }) {
  return (
    <Tag class={title.length > 84 ? "headline long" : "headline"}>
      {headlineLines(title).map((line) => (
        <span>{line} </span>
      ))}
    </Tag>
  )
}

const topicTitle = (slug: string) => {
  const topic = slug.replace(/^tags\//, "").replace(/-/g, " ")
  return topic === "index" ? "Topics" : topic.charAt(0).toUpperCase() + topic.slice(1)
}

/** Retired notes stay up, and say so first (EDITORIAL 5.2). */
function Retired({ page, all }: { page: QuartzPluginData; all: QuartzPluginData[] }) {
  const { status, superseded_by } = (page.frontmatter ?? {}) as Record<string, unknown>
  if (status !== "deprecated" && status !== "superseded") return null
  const target = String(superseded_by ?? "").match(/\[\[([^\]|#]+)/)?.[1]
  const next = target && all.find((f) => f.slug === target || f.slug?.endsWith(`/${target}`))
  return (
    <strong>
      {next ? (
        <>
          Superseded by{" "}
          <a class="link" href={resolveRelative(page.slug!, next.slug!)}>
            {smart(next.frontmatter?.title ?? "")}
          </a>
          , and kept for the record.{" "}
        </>
      ) : (
        `This note is ${status} and kept for the record. `
      )}
    </strong>
  )
}

// The headline, then how the note was checked, as a sentence. This replaces the chip strip: the
// same CI-enforced frontmatter (source, date, credit), readable without decoding a label.
export default (() => {
  const PageHead: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
    const slug = fileData.slug ?? ""
    if (slug === "index" || slug === "graph" || slug === "404") return null
    if (slug.startsWith("tags/")) {
      return (
        <div class="page-head">
          <Headline title={topicTitle(slug)} />
        </div>
      )
    }
    const fm = (fileData.frontmatter ?? {}) as Record<string, unknown>
    const figure = figureOf(fileData)
    const checked = longDate(fm.last_verified)
    const credit = creditOf(fileData)
    const covers = coversOf(fileData)
    const section = sectionOf(fileData)
    const kind = String(fm.type)
    return (
      <>
        <div class="page-head">
          <Headline title={titleOf(fileData)} />
          {isNote(fileData) && (
            <p class="proof">
              <Retired page={fileData} all={allFiles} />
              {covers ? (
                <>
                  {covers.text}. Published {longDate(addedOn(fileData))}.
                </>
              ) : fm.url ? (
                <>
                  Checked against{" "}
                  <a
                    class="link"
                    href={String(fm.url)}
                    target="_blank"
                    rel="noopener"
                    title={
                      String(fm.source_tier) === "1"
                        ? "The primary artifact itself: the paper, model card, changelog, or repository. This describes where the note comes from, not whether the source was peer reviewed."
                        : undefined
                    }
                  >
                    {String(fm.source_tier) === "1" ? "the original source" : "its source"}
                  </a>{" "}
                  on {checked}. Credit: {credit}.
                </>
              ) : (
                <>
                  Original synthesis.{credit && ` Credit: ${credit}.`} Last checked {checked}.
                </>
              )}{" "}
              <span class="nowrap">
                Filed in{" "}
                <a class="link" href={`/${section}/`}>
                  {sectionName(section)}
                </a>
              </span>
              {covers ? "." : ` as ${kind === "news" ? kind : `a ${kind}`}.`}
            </p>
          )}
        </div>
        {figure && <Evidence figure={figure} />}
      </>
    )
  }
  return PageHead
}) satisfies QuartzComponentConstructor
