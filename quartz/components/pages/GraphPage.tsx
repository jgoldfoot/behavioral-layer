import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"
// @ts-ignore
import script from "../scripts/graphpage.inline"
import styles from "../styles/graphPage.scss"

// The /graph destination page: the corpus as a map (2D, theme-aware) or a galaxy
// (3D, dark-only), one toggle apart. Shareable URL; esc or the close button
// returns to the page you came from; ?from=<slug> draws the you-are-here ring.
export default (() => {
  const GraphPage: QuartzComponent = (_props: QuartzComponentProps) => {
    return (
      <div id="bl-graph-page">
        <div class="bl-graph-head">
          <h1 class="sr-only">Map of the site</h1>
          <div class="bl-graph-seg" role="tablist" aria-label="Graph view">
            <button data-view="map" role="tab">
              Map
            </button>
            <button data-view="galaxy" role="tab">
              Galaxy
            </button>
          </div>
          <span class="bl-graph-count" id="bl-graph-count"></span>
          <div class="bl-graph-spacer"></div>
          <input
            id="bl-graph-q"
            type="text"
            placeholder="Find a note"
            aria-label="Find a note in the map"
          />
          <button id="bl-graph-close" title="Or press Esc">
            Back
          </button>
        </div>
        <div
          class="bl-graph-legend"
          id="bl-graph-legend"
          role="group"
          aria-label="Filter by section"
        ></div>
        <div class="bl-graph-canvas-wrap">
          <canvas id="bl-graph-canvas" aria-label="Map of every note on the site"></canvas>
        </div>
        <div class="bl-graph-help">
          The larger the dot, the more notes link to it. A ring marks the note you came from. In
          Galaxy, click a star to fly to it, click it again to open it, and click empty space to fly
          back out.
        </div>
      </div>
    )
  }

  GraphPage.css = styles
  GraphPage.afterDOMLoaded = script
  return GraphPage
}) satisfies QuartzComponentConstructor
