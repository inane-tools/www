import { Link } from "react-router"
import { BiLinkExternal } from "react-icons/bi"
import { CherryScreenshot } from "~/components/sections/cherry-screenshot"
import {
  ProjectDownloads,
  ProjectLearnMore,
} from "~/components/sections/project-controls"
import { useRelease } from "~/components/releases"
import { site } from "~/data/site"

type Project = "cherry" | "board"

/**
 * An app's screenshot with its name, description and downloads underneath, sized
 * so it all fits in the first screen. Used by the home views (with "Learn more")
 * and at the top of each app's own page. Both apps' screenshots share Cherry's
 * window shape, so the two heroes are the same size.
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
  const release = useRelease(project)
  const app = site[project]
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
              {learnMore ? (
                <Link to={`/${project}`}>
                  <ReleaseTitle project={project} />
                </Link>
              ) : (
                <ReleaseTitle project={project} />
              )}
            </h1>
            <p className="product-description">{app.description}</p>
          </div>
        </div>
        <div className="product-actions">
          <ProjectDownloads project={project} />
          {learnMore && <ProjectLearnMore project={project} />}
        </div>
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
      </div>
    </section>
  )
}

function ReleaseTitle({ project }: { project: Project }) {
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

function AppScreenshot({ project }: { project: Project }) {
  if (project === "cherry")
    return <CherryScreenshot className="product-preview" />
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
