import {
  useEffect,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react"
import { useLocation, useNavigate } from "react-router"
import {
  SocialLinks,
  scrollToView,
  useFrame,
  type View,
} from "~/components/layout/site-nav"
import { AppHero } from "~/components/sections/app-hero"
import { APPS, site, type Project } from "~/data/site"
import { baseGraph, canonical, favicons, jsonLd, pageMeta } from "~/lib/seo"
import { layoutTop, scrollToSection } from "~/lib/smooth-scroll"
import type { Route } from "./+types/home"

const TITLE = "inane · home of cherry & fuji"
const DESCRIPTION =
  "The home of Cherry, a YouTube Music desktop client, and Fuji, an iCloud Photos client for Windows and Linux. Software and design by one person."

export function meta() {
  return pageMeta({
    title: TITLE,
    description: DESCRIPTION,
    path: "/",
    image: "/og/home.jpg",
    imageAlt: "The inane blossom over a field of pink dots",
  })
}

export const links: Route.LinksFunction = () => [
  ...favicons(),
  canonical("/"),
]

const structuredData = jsonLd([
  ...baseGraph(),
  {
    "@type": "WebPage",
    "@id": `${site.url}/#webpage`,
    url: `${site.url}/`,
    name: TITLE,
    description: DESCRIPTION,
    isPartOf: { "@id": `${site.url}/#website` },
    about: { "@id": `${site.url}/#organization` },
    primaryImageOfPage: `${site.url}/og/home.jpg`,
    inLanguage: "en",
  },
])

export default function Home() {
  const { hash } = useLocation()
  const navigate = useNavigate()
  const view = useSectionInView(hash)
  // Spin to lose used to be a section here; old links go to its page.
  useEffect(() => {
    if (hash === "#spin-to-lose") navigate("/spin-to-lose", { replace: true })
  }, [hash, navigate])
  // Arriving with a hash (/#fuji from an app page's back button, a shared
  // link, /#about) lands on that section; otherwise the page starts at the top.
  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (target) scrollToSection(target, "instant")
    else window.scrollTo({ top: 0, behavior: "instant" })
  }, [hash])
  // The backdrop plays undimmed behind every section.
  useFrame(view, true)
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      {/* Welcome, then every other section as a card that slides in from
          the right and stacks on it (app.css). */}
      <div
        className="home-screens screen-stack page-view page-view-welcome"
        style={{ "--cards": 1 + APPS.length } as CSSProperties}
      >
        <WelcomeScreens />
        {APPS.map((project, i) => (
          <AppScreen key={project} project={project} index={1 + i} />
        ))}
      </div>
    </>
  )
}

/** The sections after Welcome, top to bottom: About, then the apps. Spin to
 * lose has its own page. */
const SECTIONS = ["about", ...APPS] as const
type HomeView = "welcome" | (typeof SECTIONS)[number]

/**
 * Which nav item the home scroll is on: the last section whose top has passed
 * the middle of the window.
 */
function useSectionInView(hash: string): HomeView {
  // Start on the section the URL points at, so arriving at /#cherry from the
  // Cherry page doesn't flick the nav to Welcome before the scroll lands.
  const [view, setView] = useState<HomeView>(() => {
    const id = hash.slice(1)
    return (SECTIONS as readonly string[]).includes(id)
      ? (id as HomeView)
      : "welcome"
  })
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      let current: HomeView = "welcome"
      for (const id of SECTIONS) {
        const section = document.getElementById(id)
        // As laid out: a card's box is elsewhere while it slides in.
        if (section && layoutTop(section) - scrollY <= innerHeight / 2)
          current = id
      }
      setView(current)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    // A frame later, so a hash's jump to its section has landed first.
    schedule()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [])
  return view
}

/**
 * Welcome fills the first screen with its text in the bottom-right corner;
 * About, the first card, slides in over it from the right. The apps follow.
 */
function WelcomeScreens() {
  return (
    <>
      <section
        id="welcome"
        className="screen screen-welcome"
        data-scroll-section
        aria-labelledby="welcome-title"
      >
        <div className="screen-content">
          <Sticker
            src="/inane-mark.webp"
            width={64}
            height={59}
            pale
            lazy={false}
          />
        </div>
        <Marquee id="welcome-title" text={TAGLINE} />
      </section>
      <section
        id="about"
        className="screen screen-card screen-about"
        style={{ "--i": 0 } as CSSProperties}
        data-scroll-section
        aria-labelledby="intro-title"
      >
        <Stickers />
        <div className="screen-content">
          <h2 id="intro-title">Who, What, Why?</h2>
          <p>
            inane is an independent software and design outfit run by one
            person, building and designing apps and tools to fit particular
            needs and preferences.
          </p>
          <p>
            It started with <SectionLink to="cherry">Cherry</SectionLink>: I
            didn’t like how YouTube Music looked or felt to use, and I couldn’t
            find an alternative I liked, so I made my own.{" "}
            <SectionLink to="fuji">Fuji</SectionLink> followed, for iCloud
            Photos on Windows and Linux.
          </p>
          <SocialLinks />
        </div>
      </section>
    </>
  )
}

const TAGLINE = "fully automated selfish and hedonistic software development"

/**
 * The blossom, the apps' icons and Cherry's dark and light screenshots, stuck on the About card's top left corner
 * as if by hand: each sized, placed and tilted on its own. The blossom's
 * white edge is drawn into it; the icons' match it, made by
 * `npm run stickers` (sizes there follow w here) (in em, so the
 * cluster scales as one; see .stickers in app.css). x is from the left;
 * pale art gets a stronger foil (app.css).
 */
const STICKERS = [
  { src: "/stickers/cherry-dark.webp", w: 14, h: 9.34, x: 3, y: 1.4, r: -5 },
  { src: "/stickers/cherry-light.webp", w: 14, h: 9.34, x: 13.4, y: 6.6, r: 4 },
  { src: "/stickers/fuji.webp", w: 6.8, h: 6.8, x: 8.6, y: 10.6, r: -6 },
  { src: "/stickers/cherry.webp", w: 7.4, h: 7.4, x: 14.6, y: 0, r: 8 },
  { src: "/stickers/mikan.webp", w: 7, h: 7, x: 24.6, y: 3.2, r: 12 },
  { src: "/inane-mark.webp", w: 8.2, h: 7.6, x: 0, y: 0, r: -9, pale: true },
] as const

/**
 * Decorative: the blossom, Cherry, Fuji and Mikan as stickers. Hovered, one
 * turns holographic: a rainbow foil cut to its shape, its sheen and glare
 * following the pointer while the sticker tilts toward it (app.css).
 */
function Stickers() {
  return (
    <div className="stickers" aria-hidden="true">
      {STICKERS.map(({ src, w, h, x, y, r, ...art }) => (
        <Sticker
          key={src}
          src={src}
          width={Math.round(w * 16)}
          height={Math.round(h * 16)}
          pale={"pale" in art}
          style={
            {
              "--w": w,
              "--x": x,
              "--y": y,
              "--r": `${r}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

/** Follows the pointer over a sticker: the foil's sheen and the tilt. */
function moveSticker(event: PointerEvent<HTMLSpanElement>) {
  const el = event.currentTarget
  const box = el.getBoundingClientRect()
  const x = (event.clientX - box.left) / box.width
  const y = (event.clientY - box.top) / box.height
  el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`)
  el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`)
  el.style.setProperty("--tilt-x", `${((0.5 - y) * 22).toFixed(2)}deg`)
  el.style.setProperty("--tilt-y", `${((x - 0.5) * 22).toFixed(2)}deg`)
}
function leaveSticker(event: PointerEvent<HTMLSpanElement>) {
  for (const name of ["--mx", "--my", "--tilt-x", "--tilt-y"])
    event.currentTarget.style.removeProperty(name)
}

/** One sticker: its art, and the holographic foil shown on hover (app.css). */
function Sticker({
  src,
  width,
  height,
  pale,
  lazy = true,
  style,
}: {
  src: string
  width: number
  height: number
  pale?: boolean
  lazy?: boolean
  style?: CSSProperties
}) {
  return (
    <span
      className="sticker"
      data-pale={pale ? "" : undefined}
      onPointerMove={moveSticker}
      onPointerLeave={leaveSticker}
      style={{ "--art": `url(${src})`, ...style } as CSSProperties}
    >
      <img
        src={src}
        alt=""
        width={width}
        height={height}
        loading={lazy ? "lazy" : undefined}
        draggable={false}
      />
      <span className="sticker-foil" />
    </span>
  )
}

/**
 * The Welcome heading as a marquee across the whole window: the line twice in
 * a row, slid left by one copy's width on a loop, so it never ends. Screen
 * readers get the line once; the moving copies are hidden from them. Still,
 * and wrapped, under reduced motion (app.css).
 */
function Marquee({ id, text }: { id: string; text: string }) {
  return (
    <h1 id={id} className="marquee">
      <span className="sr-only">{text}</span>
      <span className="marquee-track" aria-hidden="true">
        <span>{text}</span>
        <span>{text}</span>
      </span>
    </h1>
  )
}

/** An in-text link to an app's section further down the page. */
function SectionLink({ to, children }: { to: View; children: ReactNode }) {
  return (
    <a
      href={`#${to}`}
      onClick={(event) => {
        event.preventDefault()
        scrollToView(to)
      }}
    >
      {children}
    </a>
  )
}

/** An app's screen: its screenshot and info, centred on a card. `index` is
 * its place among the cards (About is 0). */
function AppScreen({ project, index }: { project: Project; index: number }) {
  return (
    <div
      id={project}
      className="screen screen-app screen-card"
      style={{ "--i": index } as CSSProperties}
      data-accent={project}
      data-scroll-section
    >
      <AppHero project={project} learnMore titleId={`${project}-title`} />
    </div>
  )
}
