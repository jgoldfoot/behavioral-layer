import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

// Copyright covers the site's original writing and synthesis; cited sources remain their
// authors'. The year is stamped at build time.
export default (() => {
  const StewardFooter: QuartzComponent = (_props: QuartzComponentProps) => (
    <footer class="site-footer">
      <a href="/about">How this site is made</a>
      <a href="https://github.com/jgoldfoot/behavioral-layer/blob/main/EDITORIAL.md">
        Editorial standard
      </a>
      <a href="/index.xml">RSS</a>
      <span>© {new Date().getFullYear()} Joel Goldfoot</span>
    </footer>
  )
  return StewardFooter
}) satisfies QuartzComponentConstructor
