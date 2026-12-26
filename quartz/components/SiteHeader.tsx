import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import DarkmodeConstructor from "./Darkmode"
import SearchConstructor from "./Search"
import { LIBRARY } from "../util/publication"

const Darkmode = DarkmodeConstructor()
const Search = SearchConstructor()

// The top bar: the layer mark (three bars, the middle one lit: the behavioral layer between
// capability and trust), the name, five destinations, search, and the theme switch.
export default (() => {
  const SiteHeader: QuartzComponent = (props: QuartzComponentProps) => {
    const section = (props.fileData.slug ?? "").split("/")[0]
    const inLibrary = section === "library" || (LIBRARY as readonly string[]).includes(section)
    const link = (href: string, label: string, current: boolean) => (
      <a href={href} aria-current={current ? "true" : undefined}>
        {label}
      </a>
    )
    return (
      <div class="site-header">
        <a class="brand" href="/">
          <svg width="24" height="22" viewBox="0 0 24 22" aria-hidden="true">
            <rect width="24" height="5" />
            <rect y="8.5" width="24" height="5" />
            <rect y="17" width="24" height="5" />
          </svg>
          {props.cfg.pageTitle}
        </a>
        <nav aria-label="Site">
          {link("/briefings/", "Briefings", section === "briefings")}
          {link("/signal/", "Signal", section === "signal")}
          {link("/library", "Library", inLibrary)}
          {link("/graph", "Map", section === "graph")}
          {link("/about", "About", section === "about")}
        </nav>
        <Search {...props} />
        {/* The theme script binds to the class; CSS shows the theme you would switch to. */}
        <button class="darkmode" type="button">
          <span class="to-light">Light</span>
          <span class="to-dark">Dark</span>
        </button>
      </div>
    )
  }

  SiteHeader.css = Search.css
  SiteHeader.beforeDOMLoaded = Darkmode.beforeDOMLoaded
  SiteHeader.afterDOMLoaded = Search.afterDOMLoaded
  return SiteHeader
}) satisfies QuartzComponentConstructor
