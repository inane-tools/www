import { SiteFooter } from "~/components/layout/site-footer"
import { CherryScreenshot } from "~/components/sections/cherry-screenshot"
import { Link } from "react-router"
import { BiLinkExternal } from "react-icons/bi"
import { SiteHeader } from "~/components/layout/site-header"
import {
  ProjectDownloads,
  ProjectHeadingActions,
  ProjectFeatures,
  ProjectFAQ,
} from "~/components/sections/project-controls"
import { useRelease } from "~/components/releases"
import { site } from "~/data/site"
import type { AppId } from "~/lib/releases"

const presentation = {
  cherry: {
    subtitle: "YouTube Music desktop client",
    tagline: "Your music, my way.",
    screenshot: "/screenshot-compact.webp",
    width: 2996,
    height: 1964,
    alt: "Cherry showing your music library, playlists and playback controls",
    platforms: "Windows, macOS & Linux",
    category: "MultimediaApplication",
  },
  board: {
    subtitle: "Freeform boards & journals",
    tagline: "Room for your ideas.",
    screenshot: site.board.screenshot,
    width: 1398,
    height: 900,
    alt: "Board with notes, images and media arranged on a freeform canvas",
    platforms: "Windows · x64",
    category: "ProductivityApplication",
  },
}

export function appMeta(project: AppId) {
  const title =
    project === "cherry"
      ? "Cherry | YouTube Music desktop client for Windows, macOS & Linux | inane"
      : "Board | Freeform boards & journals for Windows | inane"
  const description = site[project].description
  const image = `${site.url}${site.ogImage}`
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: site.name },
    { property: "og:url", content: `${site.url}/${project}` },
    { property: "og:image", content: image },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
  ]
}

export function AppPage({ project }: { project: AppId }) {
  const app = site[project]
  const view = presentation[project]
  const release = useRelease(project)
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    url: `${site.url}/${project}`,
    applicationCategory: view.category,
    operatingSystem:
      project === "cherry" ? ["Windows", "macOS", "Linux"] : "Windows",
    softwareVersion: release.version,
    description: app.description,
    image: `${site.url}${view.screenshot}`,
    downloadUrl: release.url,
    author: { "@type": "Organization", name: site.maker.name, url: site.url },
  })
  return (
    <div id="top" className="site-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <main id="main" className="mosaic app-mosaic">
        <div className="app-mosaic-aside">
          <SiteHeader card />
          <section
            className="tile app-about-card"
            aria-labelledby="about-title"
          >
            <Link to="/" className="back-link">
              ← All apps
            </Link>
            <h2 id="about-title">About {app.name}</h2>
            {app.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
          <div className="tile app-questions-card">
            <ProjectFAQ project={project} heading="h2" />
          </div>
          {project === "cherry" && (
            <section
              className="tile app-disclaimer-card"
              aria-labelledby="disclaimer-title"
            >
              <h2 id="disclaimer-title">Disclaimer</h2>
              <p>{site.cherry.disclaimer}</p>
            </section>
          )}
        </div>
        <div className="app-mosaic-content">
          <section
            className={`app-gallery app-gallery-${project}`}
            aria-label={`${app.name} screenshot`}
          >
            {project === "cherry" ? (
              <CherryScreenshot className="app-screenshot" />
            ) : (
              <a
                className="app-screenshot"
                href={view.screenshot}
                target="_blank"
                rel="noreferrer"
                aria-label={`View full ${app.name} screenshot (opens in a new tab)`}
              >
                <img
                  src={view.screenshot}
                  alt={view.alt}
                  width={view.width}
                  height={view.height}
                />
              </a>
            )}
          </section>
          <section
            className="product-bottom tile app-download-card"
            aria-labelledby="app-title"
          >
            <div className="product-heading">
              <img
                src={`/icons/${project}.webp`}
                width={44}
                height={44}
                alt=""
              />
              <div>
                <h1 id="app-title" className="product-release-title">
                  {app.name}{" "}
                  {release.version
                    .replace(/^v/, "")
                    .split(".")
                    .slice(0, 2)
                    .join(".")}{" "}
                  <span className="release-codename">{release.codename}</span>
                </h1>
                <p className="release-version">{release.version}</p>
              </div>
              <ProjectHeadingActions project={project} explore={false} />
            </div>
            <p>{app.description}</p>
            <div className="product-actions">
              <ProjectDownloads project={project} />
            </div>
            <a
              className="release-link"
              href={release.url}
              target="_blank"
              rel="noreferrer"
            >
              {view.platforms}
              <span aria-hidden="true"> / </span>Release notes{" "}
              <BiLinkExternal aria-hidden="true" />
            </a>
          </section>
          <div className="app-feature-mosaic">
            <ProjectFeatures project={project} heading="h2" hideHeading />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
