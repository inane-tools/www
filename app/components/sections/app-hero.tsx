import { Link } from "react-router"
import { BiLinkExternal } from "react-icons/bi"
import { CherryScreenshot } from "~/components/sections/cherry-screenshot"
import {
  ProjectDownloads,
  ProjectLearnMore,
} from "~/components/sections/project-controls"
import { useRelease } from "~/components/releases"
import { site, type Project } from "~/data/site"
import type { AppId } from "~/lib/releases"

/**
 * An app's screenshot with its name, description and downloads underneath, sized
 * so it all fits in the first screen. Used by the home views (with "Learn more").
 * Every app's screenshot shares Cherry's window shape, so the heroes are the same
 * size. An upcoming app (Fuji) shows an "Upcoming" tag instead of a release, and
 * no downloads.
 */
export function AppHero({
  project,
  learnMore = false,
  titleId,
  className = "",
}: {
  project: Project
  learnMore?: boolean
  titleId: string
  className?: string
}) {
  const app = site[project]
  const title =
    project === "fuji" ? <UpcomingTitle /> : <ReleaseTitle project={project} />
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
            <h1 id={titleId} className="product-release-title">
              {learnMore ? <Link to={`/${project}`}>{title}</Link> : title}
            </h1>
            <p className="product-description">{app.description}</p>
          </div>
        </div>
        <div className="product-actions">
          {project !== "fuji" && <ProjectDownloads project={project} />}
          {learnMore && <ProjectLearnMore project={project} />}
        </div>
        {project === "fuji" ? (
          <p className="release-link">
            {site.fuji.platforms}
            <span aria-hidden="true"> / </span>
            In development
          </p>
        ) : (
          <ReleaseLink project={project} />
        )}
      </div>
    </section>
  )
}

function ReleaseLink({ project }: { project: AppId }) {
  const release = useRelease(project)
  return (
    <a
      className="release-link"
      href={release.url}
      target="_blank"
      rel="noreferrer"
    >
      {project === "cherry" ? "Windows, macOS & Linux" : "Windows · x64"}
      <span aria-hidden="true"> / </span>
      {release.version} release notes <BiLinkExternal aria-hidden="true" />
    </a>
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
      {site[project].name} {version}{" "}
      <span className="release-codename">{release.codename}</span>
    </>
  )
}

/** An unreleased app's name with its "Upcoming" tag. */
export function UpcomingTitle() {
  return (
    <>
      {site.fuji.name} <span className="upcoming-tag">Upcoming</span>
    </>
  )
}

function AppScreenshot({ project }: { project: Project }) {
  if (project === "cherry")
    return <CherryScreenshot className="product-preview" />
  if (project === "fuji") return <FujiScreenshot />
  const src = site.board.screenshot
  return (
    // Board's screenshot is a little narrower than Cherry's window; it sits
    // centred in the same frame, with a thin empty strip on each side.
    <a
      className="product-preview board-preview"
      href={src}
      target="_blank"
      rel="noreferrer"
      aria-label="View full Board screenshot (opens in a new tab)"
    >
      <img
        src={src}
        alt="Board with notes, images and media arranged on a freeform canvas"
        width={1398}
        height={900}
      />
    </a>
  )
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
