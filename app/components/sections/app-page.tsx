import { SiteFrame } from "~/components/layout/site-nav"
import { Link } from "react-router"
import { BiArrowBack, BiErrorCircle, BiLinkExternal } from "react-icons/bi"
import {
  ProjectDownloads,
  ProjectFAQ,
} from "~/components/sections/project-controls"
import { useRelease } from "~/components/releases"
import { site, type Feature } from "~/data/site"
import type { AppId } from "~/lib/releases"
import { baseGraph, canonical, jsonLd, pageMeta } from "~/lib/seo"

// Search and share text for each app page: short "Page · inane.tools" titles, and
// descriptions near 155 characters, so Google shows them whole.
const seo = {
  cherry: {
    title: "Cherry · YouTube Music player",
    description:
      "Cherry is a free, open-source YouTube Music desktop client for Windows, macOS and Linux: playlist folders, lyrics, music videos, themes, Discord and Last.fm.",
    imageAlt:
      "Cherry, a YouTube Music desktop client for Windows, macOS and Linux, next to a screenshot of its home screen",
  },
  board: {
    title: "Board · Boards & journaling app",
    description:
      "Board is a free, open-source Windows app for freeform boards and journals: notes, tasks, images, GIFs, videos, links and nested boards on an infinite canvas.",
    imageAlt:
      "Board, an experimental boards and journaling app for Windows, next to a screenshot of a board",
  },
}

export function appMeta(project: AppId) {
  return pageMeta({
    ...seo[project],
    path: `/${project}`,
    image: `/og/${project}.jpg`,
  })
}

export function appLinks(project: AppId) {
  return [canonical(`/${project}`)]
}

export function AppPage({ project }: { project: AppId }) {
  const app = site[project]
  const url = `${site.url}/${project}`
  const structuredData = jsonLd([
    ...baseGraph(),
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: seo[project].title,
      description: seo[project].description,
      isPartOf: { "@id": `${site.url}/#website` },
      primaryImageOfPage: `${site.url}/og/${project}.jpg`,
      breadcrumb: { "@id": `${url}#breadcrumb` },
      inLanguage: "en",
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: site.domain, item: `${site.url}/` },
        { "@type": "ListItem", position: 2, name: app.name, item: url },
      ],
    },
  ])
  const features: Feature[] = app.features
  const showcase = features.filter((feature) => feature.image)
  const rest = features.filter((feature) => !feature.image)
  return (
    <SiteFrame active={project}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      <div className="app-page page-view page-view-product">
        <AppBar project={project} />
        {project === "cherry" && (
          <section
            className="app-section app-disclaimer"
            aria-labelledby="disclaimer-title"
          >
            <h2 id="disclaimer-title">
              <BiErrorCircle aria-hidden="true" />
              Disclaimer
            </h2>
            <p>{site.cherry.disclaimer}</p>
          </section>
        )}
        <div className="app-intro">
          {app.about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <section className="app-section" aria-labelledby="features-title">
          <h2 id="features-title">Features</h2>
          {showcase.length > 0 && (
            <div className="feature-showcase">
              {showcase.map((feature) => (
                <article key={feature.title} className="feature-row">
                  <img
                    src={feature.image!.src}
                    alt={feature.image!.alt}
                    width={1200}
                    height={750}
                    loading="lazy"
                    decoding="async"
                  />
                  <div>
                    <h3>{feature.title}</h3>
                    <p>{feature.body}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
          {rest.length > 0 && (
            <dl className="feature-list">
              {rest.map((feature) => (
                <div key={feature.title}>
                  <dt>{feature.title}</dt>
                  <dd>{feature.body}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        <div className="app-section app-faq">
          <ProjectFAQ project={project} heading="h2" />
        </div>

      </div>
    </SiteFrame>
  )
}

/**
 * The app page's top bar, condensed and sticky: back to the app's view on the
 * home page, the app's name and release, and its downloads.
 */
function AppBar({ project }: { project: AppId }) {
  const app = site[project]
  const release = useRelease(project)
  const version = release.version
    .replace(/^v/, "")
    .split(".")
    .slice(0, 2)
    .join(".")
  return (
    <header className="app-bar">
      <Link
        to={`/#${project}`}
        viewTransition
        className="app-bar-back"
        aria-label={`Back to ${app.name} on the home page`}
        title="Back"
      >
        <BiArrowBack aria-hidden="true" />
      </Link>
      <img src={`/icons/${project}.webp`} alt="" width={40} height={40} />
      <div className="app-bar-title">
        <h1>
          {app.name} {version}{" "}
          <span className="release-codename">{release.codename}</span>
        </h1>
        <a href={release.url} target="_blank" rel="noreferrer">
          {release.version} release notes <BiLinkExternal aria-hidden="true" />
        </a>
      </div>
      <div className="app-bar-actions">
        <ProjectDownloads project={project} />
      </div>
    </header>
  )
}
