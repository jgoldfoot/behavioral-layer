import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"

const NotFound: QuartzComponent = (_props: QuartzComponentProps) => (
  <article class="popover-hint">
    <div class="page-head">
      <h1 class="headline">There is no page here.</h1>
      <p class="proof">
        The address may have changed. Search the site, or go to the{" "}
        <a class="link" href="/">
          homepage
        </a>
        .
      </p>
    </div>
  </article>
)

export default (() => NotFound) satisfies QuartzComponentConstructor
