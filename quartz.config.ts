import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

/**
 * Quartz 4 Configuration
 *
 * See https://quartz.jzhao.xyz/configuration for more information.
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "The Behavioral Layer",
    pageTitleSuffix: " · The Behavioral Layer",
    enableSPA: true,
    enablePopovers: true,
    // No third-party analytics until the owner opts in. See README.
    analytics: null,
    locale: "en-US",
    // Used for the sitemap, RSS feed, and OG images.
    baseUrl: "behaviorlayer.ai",
    ignorePatterns: ["private", "templates", ".obsidian"],
    // Lists show when a note was published. "modified" maps to last_verified, so every
    // re-check used to re-date a note and shuffle it to the top of its section.
    defaultDateType: "published",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      // Schibsted Grotesk (drawn for a news publisher) for headlines and interface, Literata
      // (drawn for long reading on screens) for the writing itself.
      typography: {
        header: { name: "Schibsted Grotesk", weights: [400, 500, 600, 700] },
        body: { name: "Literata", weights: [400, 500], includeItalic: true, opticalSize: "7..72" },
        code: "Fira Code",
      },
      // Deep green ground, one signal green, and an ember used only for "not stopped" in evidence
      // figures. The extra tones (bands, ember) are defined in quartz/styles/custom.scss.
      colors: {
        lightMode: {
          light: "#eff5f0",
          lightgray: "#bcd0c5",
          gray: "#5b736a",
          darkgray: "#35524a",
          dark: "#0c2a23",
          secondary: "#0a7650",
          tertiary: "#075a3d",
          highlight: "rgba(10, 118, 80, 0.09)",
          textHighlight: "#ffe08a",
        },
        darkMode: {
          light: "#0d2823",
          lightgray: "#2b5147",
          gray: "#8fab9f",
          darkgray: "#b9cdc3",
          dark: "#eff6f0",
          secondary: "#45dfa4",
          tertiary: "#8ff0cb",
          highlight: "rgba(69, 223, 164, 0.1)",
          textHighlight: "#6b5a12",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "git", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest", openLinksInNewTab: true }),
      // Cap auto-derived meta descriptions near the SERP display limit.
      Plugin.Description({ maxDescriptionLength: 165 }),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
      // The /graph destination page: full corpus map (2D) + galaxy (3D).
      Plugin.GraphPage(),
      // GEO: the full corpus as one markdown document at /llms-full.txt.
      Plugin.LlmsFullTxt(),
      // Comment out CustomOgImages to speed up build time
      Plugin.CustomOgImages({ colorScheme: "darkMode" }),
    ],
  },
}

export default config
