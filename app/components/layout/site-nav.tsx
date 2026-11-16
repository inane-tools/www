import { useEffect, useState, type ReactNode } from "react"
import { Link, useLocation } from "react-router"
import { FaBluesky, FaYoutube } from "react-icons/fa6"

import { GitHubIcon } from "~/components/icons/github-icon"
import { XIcon } from "~/components/icons/x-icon"
import { LumenBackdrop } from "~/components/layout/lumen-backdrop"
import { useRelease } from "~/components/releases"
import { site } from "~/data/site"

export type View = "welcome" | "cherry" | "fuji" | "board"
const VIEWS: View[] = ["welcome", "cherry", "fuji", "board"]
const LABELS: Record<View, string> = {
  welcome: "Welcome",
  cherry: "Cherry",
  fuji: "Fuji",
  board: "Board",
}

/**
 * The home page view comes from the URL hash (/#cherry), so views can be
 * linked and Back/Forward move between them. The prerendered page is the
 * welcome view; the hash is read after hydration.
 */
export function useHomeView(): View {
  const { hash } = useLocation()
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])
  // #about is a section of the welcome page, not a view of its own.
  const view = hash.slice(1) as View
  return mounted && VIEWS.includes(view) ? view : "welcome"
}

const href = (view: View) => (view === "welcome" ? "/" : `/#${view}`)

/**
 * Page switches animate like a scroll: going to a page lower in the list moves the
 * content up, going higher moves it down. The direction is read by the view
 * transition CSS in app.css.
 */
export function setNavDirection(from: View, to: View) {
  document.documentElement.dataset.navDir =
    VIEWS.indexOf(to) < VIEWS.indexOf(from) ? "up" : "down"
}

/**
 * Page frame: the nav is a rail down the left edge on wide screens and a dock
 * along the bottom on narrow ones (the same links, restyled in app.css), over
 * the Lumen backdrop. `corner` pages pin short content to the bottom-right with a
 * corner fade; the others dim the backdrop so longer text stays readable.
 */
export function SiteFrame({
  active,
  children,
  corner = false,
}: {
  /** The current page, or null on pages outside the nav (the 404). */
  active: View | null
  children: ReactNode
  corner?: boolean
}) {
  return (
    <div id="top" className="site-frame">
      <LumenBackdrop />
      <div
        className={corner ? "site-scrim site-scrim-corner" : "site-scrim"}
        aria-hidden="true"
      />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <aside className="site-sidebar" aria-label="Site">
        <SidebarPanels active={active} />
      </aside>
      <div className="site-main">
        <main id="main">{children}</main>
      </div>
    </div>
  )
}

function SidebarPanels({ active }: { active: View | null }) {
  return (
    <>
      <nav className="sidebar-panel sidebar-nav" aria-label="Main navigation">
        {VIEWS.map((view) => (
          <NavRow key={view} view={view} current={active} />
        ))}
      </nav>
    </>
  )
}

function NavRow({ view, current }: { view: View; current: View | null }) {
  const active = view === current
  return (
    <Link
      to={href(view)}
      preventScrollReset
      viewTransition
      className="sidebar-row"
      aria-current={active ? "page" : undefined}
      onClick={(event) => {
        // Already here: no navigation and no page animation.
        if (active) event.preventDefault()
        else if (current) setNavDirection(current, view)
      }}
    >
      <span className="sidebar-art">
        <NavArt view={view} />
      </span>
      <span className="sidebar-row-text">
        <span className="sidebar-row-title">{LABELS[view]}</span>
        {(view === "cherry" || view === "board") && <ReleaseLine app={view} />}
        {view === "fuji" && <span className="sidebar-row-meta">Upcoming</span>}
      </span>
    </Link>
  )
}

function NavArt({ view }: { view: View }) {
  if (view === "welcome")
    return <img src="/inane-mark.webp" alt="" width={32} height={30} />
  return <img src={`/icons/${view}.webp`} alt="" width={32} height={32} />
}

function ReleaseLine({ app }: { app: "cherry" | "board" }) {
  const release = useRelease(app)
  return (
    <span className="sidebar-row-meta">
      {release.version} {release.codename}
    </span>
  )
}

/** GitHub, X and Bluesky as plain icon links. */
export function SocialLinks() {
  return (
    <nav className="social-links" aria-label="Social links">
      <a
        href={site.maker.href}
        target="_blank"
        rel="noreferrer"
        aria-label="inane on GitHub"
        className="social-link"
      >
        <GitHubIcon className="size-5" aria-hidden="true" />
      </a>
      <a
        href={site.maker.x}
        target="_blank"
        rel="noreferrer"
        aria-label="inane on X"
        className="social-link"
      >
        <XIcon className="size-[18px]" aria-hidden="true" />
      </a>
      <a
        href={site.maker.bluesky}
        target="_blank"
        rel="noreferrer"
        aria-label="inane.tools on Bluesky"
        className="social-link"
      >
        <FaBluesky className="size-5" aria-hidden="true" />
      </a>
      <a
        href={site.maker.youtube}
        target="_blank"
        rel="noreferrer"
        aria-label="inane.tools on YouTube"
        className="social-link"
      >
        <FaYoutube className="size-5" aria-hidden="true" />
      </a>
    </nav>
  )
}
