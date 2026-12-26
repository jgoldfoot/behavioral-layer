import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"
import { PageList, SortFn } from "../PageList"
import { Root } from "hast"
import { trieFromAllFiles } from "../../util/ctx"
import { Lede, Rows, split } from "./Content"
import { isNote } from "../../util/publication"

interface FolderContentOptions {
  sort?: SortFn
}

// A section: what it covers, then its notes. The section's own rules (what belongs here, what goes
// elsewhere) are for contributors and curious readers, so they follow the list.
export default ((opts?: Partial<FolderContentOptions>) => {
  const FolderContent: QuartzComponent = (props: QuartzComponentProps) => {
    const { tree, fileData, allFiles } = props
    const trie = (props.ctx.trie ??= trieFromAllFiles(allFiles))
    const folder = trie.findNode(fileData.slug!.split("/"))
    if (!folder) return null

    const pages = folder.children.flatMap((node) =>
      node.data && isNote(node.data) ? node.data : [],
    )
    const section = fileData.slug!.split("/")[0]
    const { intro, sections } = split(tree as Root)
    const fp = fileData.filePath ?? ""

    return (
      <>
        <article class="popover-hint">
          <Lede nodes={intro} fp={fp} />
        </article>
        <section class="listing">
          <PageList
            {...props}
            allFiles={pages}
            sort={opts?.sort}
            label={section === "briefings" ? "covers" : "credit"}
            byDay={section === "signal"}
          />
        </section>
        {sections.length > 0 && (
          <div class="rules">
            <Rows sections={sections} fp={fp} />
          </div>
        )}
      </>
    )
  }
  return FolderContent
}) satisfies QuartzComponentConstructor
