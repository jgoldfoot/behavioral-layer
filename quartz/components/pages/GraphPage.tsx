import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"
// @ts-ignore
import script from "../scripts/graphpage.inline"
import styles from "../styles/graphPage.scss"

// The /graph page: every note as a galaxy (3D, always dark) or a map (2D, follows the theme).
// The view fills the page. Search and the legend sit on its left, the camera controls along its
// bottom, and a selected note opens on its right, so the reader never loses their place.
// ?note=<slug> opens a note, ?q=<words> runs a search; both are kept in the address as you go.
const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
    <path d={d} fill="none" stroke="currentColor" stroke-width="2" />
  </svg>
)

export default (() => {
  const GraphPage: QuartzComponent = (_props: QuartzComponentProps) => {
    return (
      <div id="bl-graph-page" data-view="galaxy">
        <h1 class="sr-only">Map of the site</h1>
        <div class="stage" id="bl-stage">
          <canvas
            id="bl-graph-canvas"
            tabIndex={0}
            role="application"
            aria-label="Every note on the site and the links between them. Arrow keys move the view, plus and minus zoom. Use the search box to list and open notes."
          ></canvas>

          <div class="over">
            <div class="side">
              <div class="find" role="search">
                <div class="find-box">
                  <input
                    id="bl-graph-q"
                    type="text"
                    role="combobox"
                    autoComplete="off"
                    spellcheck={false}
                    placeholder="Search the notes"
                    aria-label="Search every note by topic, person or text"
                    aria-controls="bl-results"
                    aria-expanded="false"
                    aria-autocomplete="list"
                  />
                  <button id="bl-find-clear" type="button" hidden>
                    Clear
                  </button>
                </div>
                <p id="bl-find-status" role="status"></p>
              </div>
              <div id="bl-results" role="listbox" aria-label="Matching notes"></div>

              <section class="legend" id="bl-legend" aria-label="Legend">
                <div
                  id="bl-graph-legend"
                  role="group"
                  aria-label="Show only the sections you pick"
                ></div>
                <ul class="key">
                  <li>
                    <svg viewBox="0 0 44 18" width="44" height="18" aria-hidden="true">
                      <circle cx="4" cy="9" r="2" />
                      <circle cx="16" cy="9" r="4" />
                      <circle cx="34" cy="9" r="7" />
                    </svg>
                    <span>Bigger means more links</span>
                  </li>
                  <li>
                    <svg viewBox="0 0 44 18" width="44" height="18" aria-hidden="true">
                      <path d="M4 13 38 5" stroke="currentColor" stroke-width="1.5" />
                      <circle cx="4" cy="13" r="3" />
                      <circle cx="38" cy="5" r="3" />
                    </svg>
                    <span>Lines join linked notes</span>
                    <button id="bl-lines" type="button">
                      Hide
                    </button>
                  </li>
                  <li class="names" role="group" aria-label="Names shown">
                    <span>Names</span>
                    <button type="button" data-names="sections">
                      Sections
                    </button>
                    <button type="button" data-names="main">
                      Main notes
                    </button>
                    <button type="button" data-names="all">
                      All
                    </button>
                  </li>
                </ul>
              </section>
            </div>

            <div class="dock" id="bl-dock" role="toolbar" aria-label="Move the view">
              <div class="set seg" role="group" aria-label="View">
                <button type="button" data-view="galaxy">
                  Galaxy
                </button>
                <button type="button" data-view="map">
                  Map
                </button>
              </div>
              <div class="set turn">
                <button
                  type="button"
                  data-drive="-1,0,0"
                  data-galaxy="Turn left"
                  data-map="Move left"
                >
                  <Icon d="M12.5 4 6.5 10l6 6" />
                </button>
                <button
                  type="button"
                  data-drive="1,0,0"
                  data-galaxy="Turn right"
                  data-map="Move right"
                >
                  <Icon d="m7.5 4 6 6-6 6" />
                </button>
                <button type="button" data-drive="0,-1,0" data-galaxy="Tilt up" data-map="Move up">
                  <Icon d="m4 12.5 6-6 6 6" />
                </button>
                <button
                  type="button"
                  data-drive="0,1,0"
                  data-galaxy="Tilt down"
                  data-map="Move down"
                >
                  <Icon d="m4 7.5 6 6 6-6" />
                </button>
              </div>
              <div class="set zoom">
                <button
                  type="button"
                  data-drive="0,0,-1"
                  data-galaxy="Zoom out"
                  data-map="Zoom out"
                >
                  <Icon d="M4 10h12" />
                </button>
                <input id="bl-zoom" type="range" min="0" max="100" aria-label="Zoom" />
                <button type="button" data-drive="0,0,1" data-galaxy="Zoom in" data-map="Zoom in">
                  <Icon d="M4 10h12M10 4v12" />
                </button>
              </div>
              <div class="set">
                <button type="button" id="bl-spin">
                  Spin
                </button>
                <button type="button" id="bl-reset">
                  Reset
                </button>
                <button type="button" id="bl-full" hidden>
                  Full screen
                </button>
                <button
                  type="button"
                  id="bl-legend-toggle"
                  aria-expanded="false"
                  aria-controls="bl-legend"
                >
                  Legend
                </button>
              </div>
            </div>
          </div>

          <aside id="bl-note" aria-label="Selected note">
            <div class="bl-note-bar">
              <button id="bl-note-back" type="button" hidden></button>
              <a id="bl-note-page" class="link" href="/">
                Full page
              </a>
              <button id="bl-note-close" type="button">
                Close
              </button>
            </div>
            <div id="bl-note-body"></div>
          </aside>
        </div>
      </div>
    )
  }

  GraphPage.css = styles
  GraphPage.afterDOMLoaded = script
  return GraphPage
}) satisfies QuartzComponentConstructor
