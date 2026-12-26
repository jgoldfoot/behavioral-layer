import { Root } from "hast"
import { resolveRelative } from "../../util/path"
import { LIBRARY, isNote, sectionName, sectionOf, smart, titleOf } from "../../util/publication"
import { QuartzComponentProps } from "../types"
import { Lede, split } from "./Content"

// Every lasting note on one page, A to Z within its section. Signal and Briefings are dated, so
// they keep their own pages.
export function Library({ fileData, allFiles, tree }: QuartzComponentProps) {
  const { intro } = split(tree as Root)
  return (
    <div class="library-page">
      <article class="popover-hint">
        <Lede nodes={intro} fp={fileData.filePath!} />
        <a class="link" href="/tags/">
          Browse by topic
        </a>
      </article>
      <div>
        {LIBRARY.map((section) => {
          const index = allFiles.find((f) => f.slug === `${section}/index`)
          const notes = allFiles
            .filter((f) => isNote(f) && sectionOf(f) === section)
            .sort((a, b) => titleOf(a).localeCompare(titleOf(b)))
          return (
            <section class="shelf" id={section}>
              <div>
                <h2>
                  <a href={`/${section}/`}>{sectionName(section)}</a>
                </h2>
                <p>{String(index?.frontmatter?.tagline ?? "")}</p>
              </div>
              <ul>
                {notes.map((f) => (
                  <li>
                    <a href={resolveRelative(fileData.slug!, f.slug!)}>{smart(titleOf(f))}</a>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
