import { useFrame } from "~/components/layout/site-nav"
import { Link } from "react-router"
import { BiArrowBack, BiErrorCircle, BiLinkExternal } from "react-icons/bi"
import {
  ProjectDownloads,
  ProjectFAQ,
} from "~/components/sections/project-controls"
import { useRelease } from "~/components/releases"
import { site, type Feature, type Project } from "~/data/site"
import type { AppId } from "~/lib/releases"
import { baseGraph, canonical, favicons, jsonLd, pageMeta } from "~/lib/seo"

// Search and share text for each app page: short lowercase "app · tagline" titles, and
// descriptions near 155 characters, so Google shows them whole.
const seo = {
  cherry: {
    title: "cherry · your music, my way",
    description:
      "Your music, my way. Cherry is a free, open-source YouTube Music desktop client for Windows, macOS and Linux, with a full-window player, lyrics and themes.",
    imageAlt:
      "Cherry, a YouTube Music desktop client for Windows, macOS and Linux, next to a screenshot of its home screen",
  },
  fuji: {
    title: "fuji · apple photos for the rest of us",
    description:
      "Apple Photos for the rest of us. Fuji is a free, open-source iCloud Photos client for Windows and Linux, written in Rust: browse, search, view and upload.",
    imageAlt:
      "Fuji, an iCloud Photos client for the rest of us, next to a screenshot of its photo library",
  },
}

export function appMeta(project: Project) {
  return pageMeta({
    ...seo[project],
    path: `/${project}`,
    image: `/og/${project}.jpg`,
  })
}

export function appLinks(project: Project) {
  return [...favicons(project), canonical(`/${project}`)]
}

export function AppPage({ project }: { project: Project }) {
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
      mainEntity: { "@id": `${url}#app` },
      inLanguage: "en",
    },
    // The app itself: free, open source, and where it runs. The version is the
    // one the page was built with.
    {
      "@type": "SoftwareApplication",
      "@id": `${url}#app`,
      name: app.name,
      description: app.description,
      url,
      image: `${site.url}/og/${project}.jpg`,
      screenshot: `${site.url}/og/${project}.jpg`,
      applicationCategory: "MultimediaApplication",
      operatingSystem: app.platforms.join(", "),
      softwareVersion: app.version.replace(/^v/, ""),
      license: "https://opensource.org/licenses/MIT",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      downloadUrl: app.releases,
      sameAs: app.repo,
      author: { "@id": `${site.url}/#organization` },
      publisher: { "@id": `${site.url}/#organization` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: site.name,
          item: `${site.url}/`,
        },
        { "@type": "ListItem", position: 2, name: app.name, item: url },
      ],
    },
  ])
  const features: Feature[] = app.features
  const showcase = features.filter((feature) => feature.image)
  const rest = features.filter((feature) => !feature.image)
  useFrame(project)
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      <div className="app-page page-view page-view-product">
        <AppBar project={project} />
        {/* The content sits on sheets lifted off the paper: the intro (with a
            faded screenshot behind the tagline), the disclaimer, the
            features, the questions. */}
        <div className="app-sheet app-sheet-intro">
          <MastheadShot project={project} />
          <div className="app-masthead">
            <img src={`/icons/${project}.webp`} alt="" width={88} height={88} />
            <p>{app.tagline}</p>
          </div>
          <div className="app-intro">
            {app.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>

        {"disclaimer" in app && (
          <section
            className="app-sheet app-disclaimer"
            aria-labelledby="disclaimer-title"
          >
            <h2 id="disclaimer-title">
              <BiErrorCircle aria-hidden="true" />
              Disclaimer
            </h2>
            <p>{app.disclaimer}</p>
          </section>
        )}

        <div className="app-sheet">
          <section className="app-section" aria-labelledby="features-title">
            <h2 id="features-title">Features</h2>
            {showcase.length > 0 && (
              <div className="feature-showcase">
                {showcase.map((feature) => (
                  <article key={feature.title} className="feature-row">
                    <div className="feature-image">
                      <FeatureImage image={feature.image!} />
                    </div>
                    <div className="feature-text">
                      <FeatureTags tags={feature.tags} />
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
                    <dt>
                      {feature.title}
                      <FeatureTags tags={feature.tags} />
                    </dt>
                    <dd>{feature.body}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        </div>

        <div className="app-sheet">
          <div className="app-section app-faq">
            <ProjectFAQ project={project} heading="h2" />
          </div>
        </div>
      </div>
    </>
  )
}

/** The app's own screenshots, light and dark, for the intro sheet. */
const SHOTS: Record<Project, { light: string; dark: string }> = {
  cherry: { light: "/screenshot-light.webp", dark: "/screenshot-compact.webp" },
  fuji: site.fuji.screenshots,
}

/** The app's screenshot in the intro sheet's top-right corner, fading out
 * towards the tagline and the text below. Decorative: the features show it
 * properly. */
function MastheadShot({ project }: { project: Project }) {
  const shots = SHOTS[project]
  return (
    <div className="app-masthead-shot" aria-hidden="true">
      <img className="themed-light" src={shots.light} alt="" decoding="async" />
      <img className="themed-dark" src={shots.dark} alt="" decoding="async" />
    </div>
  )
}

/** A feature's tags ("New in 2.4", "Experimental"), side by side. */
function FeatureTags({ tags }: { tags?: string[] }) {
  if (!tags?.length) return null
  return (
    <span className="feature-tags">
      {tags.map((tag) => (
        <span
          key={tag}
          className="feature-tag"
          data-kind={tag === "Experimental" ? "experimental" : undefined}
        >
          {tag}
        </span>
      ))}
    </span>
  )
}

/** A feature's screenshot; with a dark version, CSS shows the one for the theme. */
function FeatureImage({ image }: { image: NonNullable<Feature["image"]> }) {
  const props = {
    alt: image.alt,
    width: image.width ?? 1200,
    height: image.height ?? 750,
    loading: "lazy",
    decoding: "async",
  } as const
  if (!image.dark) return <img src={image.src} {...props} />
  return (
    <>
      <img className="themed-light" src={image.src} {...props} />
      <img className="themed-dark" src={image.dark} {...props} />
    </>
  )
}

/**
 * The app page's top bar, condensed and sticky: back to the app's view on the
 * home page, the app's name and release, and its downloads. It is a div (with
 * the banner role a header would have) so it can carry data-nosnippet, which
 * Google honours only on div, span and section: otherwise the back link's label
 * and the button names lead the page text and turn up in search snippets.
 */
function AppBar({ project }: { project: Project }) {
  return (
    <div className="app-bar" role="banner" data-nosnippet="">
      <Link
        to={`/#${project}`}
        viewTransition
        className="app-bar-back"
        aria-label={`Back to ${site[project].name} on the home page`}
        title="Back"
      >
        <BiArrowBack aria-hidden="true" />
      </Link>
      <img src={`/icons/${project}.webp`} alt="" width={40} height={40} />
      <ReleaseBar project={project} />
    </div>
  )
}

function ReleaseBar({ project }: { project: AppId }) {
  const app = site[project]
  const release = useRelease(project)
  const version = release.version
    .replace(/^v/, "")
    .split(".")
    .slice(0, 2)
    .join(".")
  return (
    <>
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
    </>
  )
}
