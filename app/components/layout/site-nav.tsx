import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { Link, useLocation } from "react-router"
import { FaYoutube } from "react-icons/fa6"

import { GitHubIcon } from "~/components/icons/github-icon"
import { XIcon } from "~/components/icons/x-icon"
import { LumenBackdrop } from "~/components/layout/lumen-backdrop"
import { useRelease } from "~/components/releases"
import { site } from "~/data/site"
import type { AppId } from "~/lib/releases"

export type View = "welcome" | "about" | "spin-to-lose" | "cherry" | "fuji"
/**
 * The nav's boxes, top to bottom. Every view but Spin to lose (its own page)
 * is a section of the home scroll, in this order.
 */
const GROUPS: View[][] = [
  ["welcome", "about", "cherry", "fuji"],
  ["spin-to-lose"],
]
export const VIEWS: View[] = GROUPS.flat()
const LABELS: Record<View, string> = {
  welcome: "Intro",
  about: "About",
  "spin-to-lose": "Spin to lose",
  cherry: "Cherry",
  fuji: "Fuji",
}

/** Numbered in the nav: Intro and About. The rest show their icon. */
const NUMBERS: Partial<Record<View, string>> = {
  welcome: "1",
  about: "2",
}

/** Views with a page of their own rather than a section of the home scroll. */
const PAGES: Partial<Record<View, string>> = {
  "spin-to-lose": "/spin-to-lose",
}

const href = (view: View) =>
  PAGES[view] ?? (view === "welcome" ? "/" : `/#${view}`)

/**
 * Scrolls the home page to a view's section (Welcome is the top) and puts its
 * hash in the address bar without a navigation, keeping the router's history
 * state so Back and Forward still work.
 */
export function scrollToView(view: View, behavior: ScrollBehavior = "smooth") {
  const smooth =
    behavior === "smooth" &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  const target = view === "welcome" ? null : document.getElementById(view)
  if (target) target.scrollIntoView({ behavior: smooth ? "smooth" : "auto" })
  else window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" })
  window.history.replaceState(window.history.state, "", href(view))
}

/**
 * Page switches animate like a scroll: going to a page lower in the list moves the
 * content up, going higher moves it down. The direction is read by the view
 * transition CSS in app.css.
 */
export function setNavDirection(from: View, to: View) {
  document.documentElement.dataset.navDir =
    VIEWS.indexOf(to) < VIEWS.indexOf(from) ? "up" : "down"
}

/** What the frame shows for the current page: its nav item and scrim. */
type Frame = { active: View | null; corner: boolean }

/** The frame for a path, before the page says otherwise (and when prerendering). */
function frameFor(pathname: string): Frame {
  if (pathname === "/") return { active: "welcome", corner: true }
  const app = pathname.replace(/^\/|\/$/g, "")
  if (app === "cherry" || app === "fuji") return { active: app, corner: false }
  if (app === "spin-to-lose") return { active: app, corner: true }
  return { active: null, corner: true }
}

/**
 * Marks the frame with data-recolouring while its accent (--brand) eases to a
 * new colour. Controls with their own short colour fades (for hover) would
 * restart them every frame of that and trail behind the page, so app.css turns
 * those fades off until the accent settles.
 */
function useRecolouring() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const frame = ref.current
    if (!frame) return
    const running = new Set<string>()
    const update = (event: TransitionEvent) => {
      if (event.target !== frame || !event.propertyName.startsWith("--brand"))
        return
      if (event.type === "transitionrun") running.add(event.propertyName)
      else running.delete(event.propertyName)
      frame.toggleAttribute("data-recolouring", running.size > 0)
    }
    const events = [
      "transitionrun",
      "transitionend",
      "transitioncancel",
    ] as const
    for (const type of events) frame.addEventListener(type, update)
    return () => {
      for (const type of events) frame.removeEventListener(type, update)
    }
  }, [])
  return ref
}

const FrameContext = createContext<(frame: Frame) => void>(() => {})

/**
 * Tells the frame which nav item is current (null outside the nav, like the
 * 404) and whether the scrim is the corner fade. Set before paint, so a page
 * switch never shows the previous page's state.
 */
export function useFrame(active: View | null, corner = false) {
  const setFrame = useContext(FrameContext)
  useLayoutEffect(
    () => setFrame({ active, corner }),
    [setFrame, active, corner]
  )
}

/**
 * Page frame, in the root layout so it stays put across pages: the backdrop
 * keeps playing, the nav's highlight slides and the page tag ticks over when
 * the page changes. The nav is a box at the top left on wide screens and along
 * the bottom on narrow ones (the same links, restyled in app.css), over the
 * Lumen backdrop. The scrim keeps text readable: `corner` fades the page surface
 * in behind the bottom-right corner (for the Welcome and About text); otherwise
 * the whole backdrop is dimmed. Pages set both with useFrame; on the home page
 * they follow the section in view, crossfading between the two. Only Welcome
 * and About have a backdrop; the apps and Spin to lose sit on the paper.
 */
export function SiteFrame({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const [frame, setFrame] = useState<Frame>(() => frameFor(pathname))
  const frameRef = useRecolouring()
  const { active, corner } = frame
  // Only Welcome and About (and the 404, with the blossom) have a backdrop;
  // the apps and Spin to lose sit on the plain paper.
  const appPage = /^\/(cherry|fuji)\/?$/.test(pathname)
  const backdrop =
    appPage || (active !== null && active !== "welcome" && active !== "about")
      ? null
      : (active ?? "welcome")
  return (
    <FrameContext.Provider value={setFrame}>
      <div
        ref={frameRef}
        id="top"
        className="site-frame"
        data-scrim={corner ? "corner" : "dim"}
        data-view={active}
        data-accent={
          active === "cherry" || active === "fuji" ? active : undefined
        }
      >
        <LumenBackdrop view={backdrop} />
        {/* Recolours the backdrop (section 3's slot machine sets the colour). */}
        <div className="site-tint" aria-hidden="true" />
        <div className="site-scrim site-scrim-corner" aria-hidden="true" />
        <div className="site-scrim site-scrim-dim" aria-hidden="true" />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <aside className="site-sidebar" aria-label="Site">
          <SiteNav active={active} />
        </aside>
        {active && <PageTag active={active} />}
        <div className="site-main">
          <main id="main">{children}</main>
        </div>
      </div>
    </FrameContext.Provider>
  )
}

/**
 * The current page's icon and name, written up the bottom-left corner (the
 * blossom and "inane.tools" for the top of the home page). When the page
 * changes, the old name stays a moment so its letters can tick out while the
 * new ones tick in. Screen readers already get the page from the nav's
 * aria-current, so this is hidden from them.
 */
const hasIcon = (view: View) => view !== "welcome" && !NUMBERS[view]

function PageTag({ active }: { active: View }) {
  const label = active === "welcome" ? "inane.tools" : LABELS[active]
  const [leaving, setLeaving] = useState<{ label: string; id: number } | null>(
    null
  )
  const shown = useRef(label)
  useEffect(() => {
    if (shown.current === label) return
    setLeaving({ label: shown.current, id: Date.now() })
    shown.current = label
    // Gone once its last letter has rolled out.
    const timer = setTimeout(
      () => setLeaving(null),
      TICK_OUT_MS + TICK_STAGGER_MS * 16
    )
    return () => clearTimeout(timer)
  }, [label])

  // The box grows or shrinks to the new name: the ticker's length follows the
  // incoming word (measured, so it stays right once the font loads), and the
  // CSS eases between lengths. The first length is set without easing.
  const incoming = useRef<HTMLSpanElement>(null)
  const [length, setLength] = useState<number | null>(null)
  const [sized, setSized] = useState(false)
  useLayoutEffect(() => {
    const word = incoming.current
    if (!word) return
    const measure = () => setLength(word.getBoundingClientRect().height)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(word)
    return () => observer.disconnect()
  }, [label])
  useEffect(() => {
    if (length === null || sized) return
    const frame = requestAnimationFrame(() => setSized(true))
    return () => cancelAnimationFrame(frame)
  }, [length, sized])

  return (
    <div className="page-tag" aria-hidden="true">
      <span
        className="ticker"
        data-sized={sized || undefined}
        style={length === null ? undefined : { height: length }}
      >
        {leaving && (
          <TickerWord key={`out-${leaving.id}`} text={leaving.label} out />
        )}
        <TickerWord key={label} ref={incoming} text={label} />
      </span>
      {/* Views with an icon in the nav show it here too; the rest, the mark. */}
      <img
        key={hasIcon(active) ? active : "inane"}
        src={hasIcon(active) ? `/icons/${active}.webp` : "/inane-mark.webp"}
        alt=""
        width={32}
        height={32}
      />
    </div>
  )
}

// Ticker timings, matching the CSS animations.
const TICK_OUT_MS = 320
const TICK_STAGGER_MS = 38

function TickerWord({
  text,
  out = false,
  ref,
}: {
  text: string
  out?: boolean
  ref?: React.Ref<HTMLSpanElement>
}) {
  return (
    <span ref={ref} className="ticker-word" data-out={out || undefined}>
      {[...text].map((char, i) => (
        <span
          key={i}
          className="ticker-char"
          style={{ "--i": i } as React.CSSProperties}
        >
          {char}
        </span>
      ))}
    </span>
  )
}

/**
 * Two boxes with a gap between them: the home scroll (Welcome and About as
 * numbers, then the apps), then Spin to lose. One indicator tile marks the
 * current item and slides between items as the page or the home scroll changes.
 */
function SiteNav({ active }: { active: View | null }) {
  const nav = useRef<HTMLElement>(null)
  const [indicator, setIndicator] = useState<{
    x: number
    y: number
    placed: boolean
  } | null>(null)
  useEffect(() => {
    const element = nav.current
    if (!element) return
    const place = () => {
      const row = element.querySelector<HTMLElement>('[aria-current="page"]')
      if (!row) return setIndicator(null)
      setIndicator((previous) => ({
        x: row.offsetLeft + row.offsetWidth / 2,
        y: row.offsetTop + row.offsetHeight / 2,
        // The first placement jumps; later ones slide.
        placed: previous !== null,
      }))
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(element)
    return () => observer.disconnect()
  }, [active])
  return (
    <nav ref={nav} className="site-nav" aria-label="Main navigation">
      {GROUPS.map((group, i) => (
        <div key={i} className="nav-group">
          {group.map((view) => (
            <NavRow key={view} view={view} current={active} />
          ))}
        </div>
      ))}
      <span
        className="nav-indicator"
        aria-hidden="true"
        data-visible={indicator ? "" : undefined}
        data-placed={indicator?.placed ? "" : undefined}
        style={
          indicator
            ? ({
                "--indicator-x": `${indicator.x}px`,
                "--indicator-y": `${indicator.y}px`,
              } as React.CSSProperties)
            : undefined
        }
      />
    </nav>
  )
}

function NavRow({ view, current }: { view: View; current: View | null }) {
  const { pathname } = useLocation()
  const active = view === current
  return (
    <Link
      to={href(view)}
      preventScrollReset
      viewTransition
      className={`nav-item nav-item-${view}`}
      aria-current={active ? "page" : undefined}
      onClick={(event) => {
        // On the home page its sections are one scroll: glide there instead of
        // navigating.
        if (pathname === "/" && !PAGES[view]) {
          event.preventDefault()
          scrollToView(view)
        } else if (current) setNavDirection(current, view)
      }}
    >
      <span className="nav-art">
        <NavArt view={view} />
      </span>
      <span className="nav-label">
        <span className="nav-label-title">{LABELS[view]}</span>
        {(view === "cherry" || view === "fuji") && <ReleaseLine app={view} />}
      </span>
    </Link>
  )
}

function NavArt({ view }: { view: View }) {
  // Intro and About are numbered; the apps and the slot machine have icons.
  const number = NUMBERS[view]
  if (number) return <span className="nav-number">{number}</span>
  return <img src={`/icons/${view}.webp`} alt="" width={32} height={32} />
}

function ReleaseLine({ app }: { app: AppId }) {
  const release = useRelease(app)
  return (
    <span className="nav-label-meta">
      {release.version} {release.codename}
    </span>
  )
}

/** GitHub, X and YouTube as plain icon links. */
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
