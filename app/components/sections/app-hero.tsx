import { CherryName } from "~/components/sections/cherry-name"
import { Link } from "react-router"
import { CherryScreenshot } from "~/components/sections/cherry-screenshot"
import {
  ProjectDownloads,
  ProjectLearnMore,
} from "~/components/sections/project-controls"
import { useRelease } from "~/components/releases"
import { site } from "~/data/site"
import type { AppId } from "~/lib/releases"

/**
 * An app's screenshot with its name, description and downloads underneath, sized
 * so it all fits in one screen. Each app's section on the home page.
 * Every app's screenshot shares Cherry's window shape, so the heroes are the same
 * size.
 */
export function AppHero({
  project,
  learnMore = false,
  titleId,
  className = "",
}: {
  project: AppId
  learnMore?: boolean
  titleId: string
  className?: string
}) {
  const app = site[project]
  const title = <ReleaseTitle project={project} />
  return (
    <section
      className={`app-view app-view-${project} product ${className}`}
      aria-labelledby={titleId}
    >
      <AppScreenshot project={project} />
      <div className="product-bottom tile">
        <div className="product-heading">
          <img src={`/icons/${project}.webp`} alt="" width={48} height={48} />
          <div>
            <h2 id={titleId} className="product-release-title">
              {learnMore ? <Link to={`/${project}`}>{title}</Link> : title}
            </h2>
            <p className="product-description">{app.description}</p>
          </div>
        </div>
        <PlatformChips project={project} />
        <div className="product-actions">
          <ProjectDownloads project={project} />
          {learnMore && <ProjectLearnMore project={project} />}
        </div>
      </div>
    </section>
  )
}

function PlatformChips({ project }: { project: AppId }) {
  return (
    <ul className="platform-chips" aria-label="Platforms">
      {site[project].platforms.map((name) => (
        <li key={name} className="platform-chip">
          {name}
        </li>
      ))}
    </ul>
  )
}

function ReleaseTitle({ project }: { project: AppId }) {
  const release = useRelease(project)
  const version = release.version
    .replace(/^v/, "")
    .split(".")
    .slice(0, 2)
    .join(".")
  return (
    <>
      {/* Name and version stay on one line, so Cherry's name changing length
          never moves where the title wraps. */}
      <span className="release-name">
        {project === "cherry" ? <CherryName /> : site[project].name} {version}
      </span>{" "}
      <span className="release-codename">{release.codename}</span>
    </>
  )
}

function AppScreenshot({ project }: { project: AppId }) {
  if (project === "cherry")
    return <CherryScreenshot className="product-preview" />
  return <FujiScreenshot />
}

/**
 * Fuji's library in the site's theme (CSS picks the light or dark capture), as
 * wide as Cherry's window, with the bottom cropped to Cherry's frame.
 */
function FujiScreenshot() {
  return (
    <>
      {(["light", "dark"] as const).map((theme) => (
        <a
          key={theme}
          className={`product-preview fuji-preview themed-${theme}`}
          href={site.fuji.screenshots[theme]}
          target="_blank"
          rel="noreferrer"
          aria-label={`View full Fuji screenshot in ${theme} mode (opens in a new tab)`}
        >
          <img
            src={site.fuji.screenshots[theme]}
            alt={`Fuji in ${theme} mode showing a photo library by month and day`}
            width={2400}
            height={1573}
            decoding="async"
          />
        </a>
      ))}
    </>
  )
}
