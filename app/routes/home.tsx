import { SiteFooter } from "~/components/layout/site-footer"
import { CherryScreenshot } from "~/components/sections/cherry-screenshot"
import { FaBluesky } from "react-icons/fa6"
import type { Release } from "~/lib/releases"
import { useRelease } from "~/components/releases"
import { Link } from "react-router"
import { SiteHeader } from "~/components/layout/site-header"
import { BiLinkExternal } from "react-icons/bi"
import { GitHubIcon } from "~/components/icons/github-icon"
import { XIcon } from "~/components/icons/x-icon"
import {
  ProjectDownloads,
  ProjectHeadingActions,
} from "~/components/sections/project-controls"
import { site } from "~/data/site"
import type { Route } from "./+types/home"

function structuredData(cherryRelease: Release, boardRelease: Release) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${site.url}/#organization`,
        name: site.maker.name,
        url: site.url,
        logo: `${site.url}/inane.svg`,
        sameAs: [site.maker.href, site.maker.x, site.maker.bluesky],
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: site.name,
        description: site.description,
        publisher: { "@id": `${site.url}/#organization` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${site.url}/#cherry`,
        name: site.cherry.name,
        applicationCategory: "MultimediaApplication",
        applicationSubCategory: "Music player",
        operatingSystem: ["Windows", "macOS", "Linux"],
        softwareVersion: cherryRelease.version,
        description: site.cherry.description,
        url: `${site.url}/cherry`,
        image: `${site.url}/screenshot.webp`,
        downloadUrl: cherryRelease.url,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        author: { "@id": `${site.url}/#organization` },
        publisher: { "@id": `${site.url}/#organization` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${site.url}/#board`,
        name: site.board.name,
        softwareVersion: boardRelease.version,
        downloadUrl: boardRelease.url,
        applicationCategory: "ProductivityApplication",
        operatingSystem: "Windows",
        description: site.board.description,
        url: `${site.url}/board`,
        image: `${site.url}${site.board.screenshot}`,
        author: { "@id": `${site.url}/#organization` },
        publisher: { "@id": `${site.url}/#organization` },
      },
    ],
  })
}

export function meta() {
  const title = `${site.domain} | Cherry, a YouTube Music desktop client`
  const description =
    "Cherry, a custom YouTube Music player for Windows, macOS and Linux, and Board, a Windows app for freeform boards and journals. Built by inane.tools."
  const image = `${site.url}${site.ogImage}`
  return [
    { title },
    { name: "description", content: description },
    { name: "author", content: site.maker.name },
    { name: "application-name", content: site.name },
    {
      name: "robots",
      content:
        "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: site.name },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: site.url },
    { property: "og:locale", content: "en_US" },
    { property: "og:image", content: image },
    { property: "og:image:type", content: "image/jpeg" },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: title },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@inanetools" },
    { name: "twitter:creator", content: "@inanetools" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: title },
  ]
}

export const links: Route.LinksFunction = () => [
  { rel: "canonical", href: site.url },
]

export default function Home() {
  const cherryRelease = useRelease("cherry")
  const boardRelease = useRelease("board")
  return (
    <div id="top" className="site-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: structuredData(cherryRelease, boardRelease),
        }}
      />
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <main id="main" className="mosaic home-mosaic">
        <div className="mosaic-aside">
          <SiteHeader card />
          <section className="mosaic-intro tile" aria-labelledby="intro-title">
            <h1 id="intro-title">Who are you?</h1>
            <p>
              inane is an independent software and design outfit run by one
              person. I make tools for particular needs and preferences.
            </p>
            <p>You’ll either love inane.tools or hate it.</p>
          </section>
          <section className="mosaic-intro tile" aria-labelledby="story-title">
            <h2 id="story-title">How did we get here?</h2>
            <p>
              inane.tools started with{" "}
              <Link to="/cherry" className="story-app-link">
                Cherry
              </Link>
              . I didn’t like how YouTube Music looked or felt to use, and I
              couldn’t find an alternative I liked. So I made my own.
            </p>
          </section>

          <section className="mosaic-links" aria-label="Social links">
            <a
              href={site.maker.href}
              target="_blank"
              rel="noreferrer"
              aria-label="inane on GitHub"
              title="GitHub"
            >
              <GitHubIcon className="size-8" aria-hidden="true" />
            </a>
            <a
              href={site.maker.x}
              target="_blank"
              rel="noreferrer"
              aria-label="inane on X"
              title="X"
            >
              <XIcon className="size-8" aria-hidden="true" />
            </a>
            <a
              href={site.maker.bluesky}
              target="_blank"
              rel="noreferrer"
              aria-label="inane.tools on Bluesky"
              title="Bluesky"
            >
              <FaBluesky className="size-8" aria-hidden="true" />
            </a>
          </section>
        </div>
        <div className="mosaic-apps">
          <section
            id="cherry"
            className="mosaic-cherry product"
            aria-labelledby="cherry-title"
          >
            <ProjectPreview project="cherry" />
            <div className="product-bottom tile">
              <div className="product-heading">
                <img src="/icons/cherry.webp" alt="" width={48} height={48} />
                <div>
                  <h2 id="cherry-title" className="product-release-title">
                    <Link to="/cherry">
                      {site.cherry.name} {majorMinor(cherryRelease.version)}{" "}
                      <span className="release-codename">
                        {cherryRelease.codename}
                      </span>
                    </Link>
                  </h2>
                  <p className="release-version">{cherryRelease.version}</p>
                </div>
                <ProjectHeadingActions project="cherry" />
              </div>

              <p>{site.cherry.description}</p>
              <div className="product-actions">
                <ProjectDownloads project="cherry" />
              </div>
              <ReleaseLink project="cherry" />
            </div>
          </section>

          <section
            id="board"
            className="mosaic-board product tile"
            aria-labelledby="board-title"
          >
            <ProjectPreview project="board" />
            <div className="product-bottom tile">
              <div className="product-heading">
                <img src="/icons/board.webp" alt="" width={48} height={48} />
                <div>
                  <h2 id="board-title" className="product-release-title">
                    <Link to="/board">
                      {site.board.name} {majorMinor(boardRelease.version)}{" "}
                      <span className="release-codename">
                        {boardRelease.codename}
                      </span>
                    </Link>
                  </h2>
                  <p className="release-version">{boardRelease.version}</p>
                </div>
                <ProjectHeadingActions project="board" />
              </div>

              <p>{site.board.description}</p>
              <div className="product-actions">
                <ProjectDownloads project="board" />
              </div>
              <ReleaseLink project="board" />
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

function ReleaseLink({ project }: { project: "cherry" | "board" }) {
  const release = useRelease(project)
  return (
    <a
      className="release-link"
      href={release.url}
      target="_blank"
      rel="noreferrer"
    >
      {project === "cherry" ? "Windows, macOS & Linux" : "Windows · x64"}
      <span aria-hidden="true"> / </span>Release notes{" "}
      <BiLinkExternal aria-hidden="true" />
    </a>
  )
}

function ProjectPreview({ project }: { project: "cherry" | "board" }) {
  if (project === "cherry")
    return <CherryScreenshot className="product-preview" />
  const src = site.board.screenshot
  const alt = "Board with notes, images and media arranged on a freeform canvas"
  return (
    <a
      className="product-preview"
      href={src}
      target="_blank"
      rel="noreferrer"
      aria-label={`View full ${site[project].name} screenshot (opens in a new tab)`}
    >
      <img src={src} alt={alt} width={1398} height={900} />
    </a>
  )
}

function majorMinor(version: string) {
  return version.replace(/^v/, "").split(".").slice(0, 2).join(".")
}
