import { Root } from "hast"
import { resolveRelative } from "../../util/path"
import {
  LIBRARY,
  briefings,
  coversOf,
  creditLabel,
  creditOf,
  figureOf,
  groupByDay,
  headlineLines,
  latestSignal,
  leadNote,
  leadOf,
  leadSentences,
  longDate,
  mostCited,
  sectionName,
  smart,
  titleOf,
} from "../../util/publication"
import { QuartzPluginData } from "../../plugins/vfile"
import { Evidence } from "../Evidence"
import { Headline } from "../PageHead"
import { QuartzComponentProps } from "../types"
import { render, split } from "./Content"

// The front page. Everything on it is chosen from the notes' own frontmatter and links, so it is
// current whenever the site publishes and nobody lays it out by hand. The statement in the middle
// is content/index.md.
export function Home({ fileData, allFiles, tree }: QuartzComponentProps) {
  const href = (page: QuartzPluginData) => resolveRelative(fileData.slug!, page.slug!)
  const lead = leadNote(allFiles)
  const [latest, ...earlier] = briefings(allFiles)
  const { intro } = split(tree as Root)
  const statement = intro.filter((n) => n.type === "element")
  const checked = lead && longDate(lead.frontmatter?.last_verified)
  const figure = lead && figureOf(lead)

  return (
    <div class="home">
      <h1 class="sr-only">The Behavioral Layer</h1>
      {lead && (
        <section class="lead" aria-label="Lead finding">
          <div class="page-head">
            <a href={href(lead)}>
              <Headline title={titleOf(lead)} as="h2" />
            </a>
          </div>
          {figure && <Evidence figure={figure} />}
          <div class="lead-text">
            <p>{leadOf(lead)?.summary ? smart(leadOf(lead)!.summary!) : leadSentences(lead)}</p>
            <div>
              <a class="link" href={href(lead)}>
                Read the finding
              </a>
              <p>
                Source: {creditOf(lead)}. Checked against the original on {checked}.
              </p>
            </div>
          </div>
        </section>
      )}

      <section class="statement popover-hint">
        <div>{render(fileData.filePath!, statement.slice(0, 1))}</div>
        <div>{render(fileData.filePath!, statement.slice(1))}</div>
      </section>

      {latest && (
        <section class="briefing">
          <div>
            <h2 class="label">Latest briefing</h2>
            <h3>
              <a href={href(latest)}>
                {headlineLines(titleOf(latest)).map((line) => (
                  <span>{line} </span>
                ))}
              </a>
            </h3>
            <p class="excerpt">{leadSentences(latest, 160)}</p>
            <a class="link" href={href(latest)}>
              Read the briefing
            </a>
          </div>
          <div>
            <h2 class="label">Earlier</h2>
            <ul class="earlier">
              {earlier.slice(0, 3).map((p) => (
                <li>
                  <a href={href(p)}>{smart(titleOf(p))}</a>
                  <span>{coversOf(p)?.text ?? longDate(p.frontmatter?.date_added)}</span>
                </li>
              ))}
            </ul>
            <a class="link" href="/briefings/">
              See all briefings
            </a>
          </div>
        </section>
      )}

      <section class="changed">
        <h2 class="label">What changed</h2>
        {groupByDay(latestSignal(allFiles, lead, 7)).map(([day, notes]) => (
          <div class="day">
            <h3>{longDate(day)}</h3>
            <ul class="rows">
              {notes.map((p) => (
                <li>
                  <b>{creditLabel(p)}</b>
                  <a href={href(p)}>{smart(p.frontmatter?.title ?? "")}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <a class="link" href="/signal/">
          See all of Signal
        </a>
      </section>

      <section class="library" id="library">
        <h2 class="label">The library</h2>
        {LIBRARY.map((section) => {
          const index = allFiles.find((f) => f.slug === `${section}/index`)
          return (
            <a class="stratum" href={`/${section}/`}>
              <h3>{sectionName(section)}</h3>
              <p>{String(index?.frontmatter?.tagline ?? "")}</p>
              <small>{mostCited(allFiles, section, 5).join(", ")}</small>
            </a>
          )
        })}
        <a class="link" href="/library">
          See every note in the library
        </a>
      </section>
    </div>
  )
}
