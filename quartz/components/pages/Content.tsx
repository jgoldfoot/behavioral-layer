import { ComponentChildren } from "preact"
import { Element, ElementContent, Root } from "hast"
import { htmlToJsx } from "../../util/jsx"
import { resolveRelative, simplifySlug } from "../../util/path"
import { isNote, smart } from "../../util/publication"
import { QuartzPluginData } from "../../plugins/vfile"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"
import { Home } from "./Home"
import { Library } from "./Library"

export interface Section {
  heading: Element
  name: string
  nodes: ElementContent[]
}

const isEl = (n: ElementContent | undefined, tag: string): n is Element =>
  n?.type === "element" && n.tagName === tag
const textOf = (n: ElementContent): string =>
  n.type === "text" ? n.value : n.type === "element" ? n.children.map(textOf).join("") : ""

/** The note's Markdown, cut at its h2s so each part can take its place in the layout. */
export function split(tree: Root): { intro: ElementContent[]; sections: Section[] } {
  const intro: ElementContent[] = []
  const sections: Section[] = []
  for (const node of tree.children as ElementContent[]) {
    if (isEl(node, "h2")) {
      sections.push({ heading: node, name: String(node.properties?.id ?? ""), nodes: [] })
    } else {
      ;(sections.at(-1)?.nodes ?? intro).push(node)
    }
  }
  return { intro, sections }
}

const READERS: Record<string, string> = {
  "builder-read": "For the people making agents",
  "exec-read": "For the people deciding to ship them",
}

/** "- [[note|Title]] - why" becomes a title with its reason underneath. */
function asTitles(nodes: ElementContent[]): ElementContent[] {
  return nodes.map((list) => {
    if (!isEl(list, "ul")) return list
    const items = list.children.map((li) => {
      if (!isEl(li, "li")) return li
      const at = li.children.findIndex((c) => isEl(c, "a"))
      if (at === -1) return li
      const rest = li.children.slice(at + 1)
      const first = rest[0]
      if (first?.type === "text") {
        rest[0] = { ...first, value: first.value.replace(/^\s*(?:[-–—:]+|,)\s*/, "") }
      }
      const reason = rest.map(textOf).join("").trim()
        ? [{ type: "element", tagName: "p", properties: {}, children: rest } as Element]
        : []
      return { ...li, children: [li.children[at], ...reason] } as Element
    })
    return { ...list, children: items } as Element
  })
}

export const Rows = ({ sections, fp }: { sections: Section[]; fp: string }) => (
  <>
    {sections.map((s) => (
      <section class="part">
        {render(fp, [s.heading])}
        <div class="text">{render(fp, s.nodes)}</div>
      </section>
    ))}
  </>
)

export const render = (fp: string, nodes: ElementContent[]): ComponentChildren =>
  htmlToJsx(fp as never, { type: "root", children: nodes } as Root) as ComponentChildren

/** The opening paragraph, set large. A digest's "Drafted ..." line stays small above it. */
export function Lede({ nodes, fp }: { nodes: ElementContent[]; fp: string }) {
  const paragraphs = nodes.filter((n) => n.type === "element") as Element[]
  const first = paragraphs[0]
  const aside = isEl(first, "p") && first.children.length === 1 && isEl(first.children[0], "em")
  const lede = aside ? paragraphs[1] : first
  if (!isEl(lede, "p")) return <div class="lead-in text">{render(fp, nodes)}</div>
  const rest = nodes.slice(nodes.indexOf(lede) + 1)
  return (
    <div class="lead-in">
      {aside && <div class="aside">{render(fp, [first])}</div>}
      <div class={textOf(lede).length > 260 ? "lede long" : "lede"}>{render(fp, [lede])}</div>
      {rest.some((n) => n.type === "element") && <div class="text">{render(fp, rest)}</div>}
    </div>
  )
}

export default (() => {
  const Content: QuartzComponent = (props: QuartzComponentProps) => {
    const { fileData, tree, allFiles } = props
    if (fileData.slug === "index") return <Home {...props} />
    if (fileData.slug === "library") return <Library {...props} />

    const fp = fileData.filePath!
    const { intro, sections } = split(tree as Root)
    const take = (name: string) => sections.find((s) => s.name === name)
    const source = take("source")
    const related = take("related")
    const reads = ["builder-read", "exec-read"].map(take).filter((s) => s !== undefined)
    const body = sections.filter((s) => s !== source && s !== related && !reads.includes(s))
    const firstRead = reads.length ? sections.indexOf(reads[0]) : 0
    const before = body.filter((s) => sections.indexOf(s) < firstRead)
    const after = body.filter((s) => sections.indexOf(s) >= firstRead)

    const slug = simplifySlug(fileData.slug!)
    const linked = (fileData.links ?? []) as string[]
    const mentions = allFiles.filter(
      (f) =>
        isNote(f) &&
        ((f.links ?? []) as string[]).includes(slug) &&
        !linked.includes(simplifySlug(f.slug!)),
    )
    const mention = (f: QuartzPluginData) => (
      <li>
        <a href={resolveRelative(fileData.slug!, f.slug!)} class="internal">
          {smart(f.frontmatter?.title ?? "")}
        </a>
      </li>
    )
    const tags = isNote(fileData) ? (fileData.frontmatter?.tags ?? []) : []

    return (
      <>
        <article class="popover-hint">
          <Lede nodes={intro} fp={fp} />
          {reads.length > 0 ? (
            <>
              <Rows sections={before} fp={fp} />
              <div class="reads">
                {reads.map((s) => (
                  <section>
                    {render(fp, [s.heading])}
                    <p class="who">{READERS[s.name]}</p>
                    <div class="text">{render(fp, s.nodes)}</div>
                  </section>
                ))}
              </div>
              <Rows sections={after} fp={fp} />
            </>
          ) : (
            body.length > 0 && (
              <div class="essay">
                <nav class="rail" aria-label="On this page">
                  <p>On this page</p>
                  <ul>
                    {body.map((s) => (
                      <li>
                        <a href={`#${s.name}`}>{textOf(s.heading)}</a>
                      </li>
                    ))}
                  </ul>
                </nav>
                <div class="text">
                  {render(
                    fp,
                    body.flatMap((s) => [s.heading, ...s.nodes]),
                  )}
                </div>
              </div>
            )
          )}
        </article>
        {isNote(fileData) && (
          <aside class="more">
            <div class="more-source">
              {source && render(fp, [source.heading])}
              {source && <div class="source-text">{render(fp, source.nodes)}</div>}
              {tags.length > 0 && (
                <>
                  <h2>Topics</h2>
                  <ul class="topics">
                    {tags.map((tag) => (
                      <li>
                        <a href={`/tags/${tag}`}>{tag.replace(/-/g, " ")}</a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <a class="link" href={`/graph?from=${encodeURIComponent(slug)}`}>
                Find this note on the map
              </a>
            </div>
            <div class="titles">
              {related && (
                <>
                  <h2 id="related">Read next</h2>
                  {render(fp, asTitles(related.nodes))}
                </>
              )}
              {mentions.length > 0 && (
                <>
                  <h2>Mentioned in</h2>
                  <ul>{mentions.slice(0, 8).map(mention)}</ul>
                  {mentions.length > 8 && (
                    <details>
                      <summary>Show {mentions.length - 8} more</summary>
                      <ul>{mentions.slice(8).map(mention)}</ul>
                    </details>
                  )}
                </>
              )}
            </div>
          </aside>
        )}
      </>
    )
  }
  return Content
}) satisfies QuartzComponentConstructor
