import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

// Every page is one full-width column: the top bar, the page, the footer. Wayfinding lives in the
// top bar, the homepage library, and the "Read next" band under each note, not in side panels.
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [Component.SiteHeader()],
  afterBody: [],
  footer: Component.StewardFooter(),
}

// Notes, essays, and the homepage (quartz/components/pages/Content.tsx decides which).
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [Component.PageHead()],
  left: [],
  right: [],
}

// Section and topic lists.
export const defaultListPageLayout: PageLayout = {
  beforeBody: [Component.PageHead()],
  left: [],
  right: [],
}
