import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router"
import { BiChevronDown } from "react-icons/bi"
import {
  SiteFrame,
  SocialLinks,
  setNavDirection,
  useHomeView,
  type View,
} from "~/components/layout/site-nav"
import { AppHero } from "~/components/sections/app-hero"
import { site, type Project } from "~/data/site"
import { baseGraph, canonical, jsonLd, pageMeta } from "~/lib/seo"
import type { Route } from "./+types/home"

const TITLE = "inane.tools · Cherry, Fuji and Board"
const DESCRIPTION =
  "A one-person software and design outfit making Cherry, a YouTube Music desktop client, Fuji, an iCloud Photos client, and Board, for boards and journals."

export function meta() {
  return pageMeta({
    title: TITLE,
    description: DESCRIPTION,
    path: "/",
    image: "/og/home.jpg",
    imageAlt:
      "The inane.tools blossom above the line: fully automated selfish and hedonistic software development",
  })
}

export const links: Route.LinksFunction = () => [canonical("/")]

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
  const view = useHomeView()
  const { hash } = useLocation()
  // A new view starts at the top, like a new page; /#about lands on About.
  useEffect(() => {
    if (view === "welcome" && hash === "#about")
      document.getElementById("about")?.scrollIntoView()
    else window.scrollTo({ top: 0 })
  }, [view, hash])
  return (
    <SiteFrame active={view} corner={view === "welcome"}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      {view === "welcome" && <WelcomeView />}
      {view === "cherry" && <AppView project="cherry" />}
      {view === "fuji" && <AppView project="fuji" />}
      {view === "board" && <AppView project="board" />}
    </SiteFrame>
  )
}

/**
 * Welcome fills the first screen with its text in the bottom-right corner; About
 * waits one screen below, with a cue that points to it and fades once you scroll.
 */
function WelcomeView() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    // Hidden once About starts coming into view (not on raw scroll distance:
    // snapping can leave the page a little below zero at the top).
    const update = () => {
      const about = document.getElementById("about")
      if (about)
        setScrolled(
          about.getBoundingClientRect().top < window.innerHeight - 120
        )
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])
  return (
    <div className="home-screens page-view page-view-welcome">
      <section
        className="screen"
        data-scroll-section
        aria-labelledby="welcome-title"
      >
        <div className="screen-content">
          <img src="/inane-mark.webp" alt="" width={64} height={59} />
          <h1 id="welcome-title">
            fully automated selfish and hedonistic software development
          </h1>
          <p>You’ll either love inane.tools, or hate them.</p>
        </div>
        <a
          href="#about"
          className="scroll-cue"
          aria-label="About"
          data-hidden={scrolled || undefined}
          tabIndex={scrolled ? -1 : undefined}
          onClick={(event) => {
            event.preventDefault()
            document
              .getElementById("about")
              ?.scrollIntoView({ behavior: "smooth" })
          }}
        >
          <BiChevronDown aria-hidden="true" />
        </a>
      </section>
      <section
        id="about"
        className="screen"
        data-scroll-section
        aria-labelledby="intro-title"
      >
        <div className="screen-content">
          <h2 id="intro-title">Who, What, Why?</h2>
          <p>
            inane is an independent software and design outfit run by one
            person, building and designing apps and tools to fit particular
            needs and preferences.
          </p>
          <p>
            It started with{" "}
            <ViewLink from="welcome" to="cherry">
              Cherry
            </ViewLink>
            : I didn’t like how YouTube Music looked or felt to use, and I
            couldn’t find an alternative I liked, so I made my own.{" "}
            <ViewLink from="welcome" to="board">
              Board
            </ViewLink>{" "}
            followed, for freeform boards and journals, and{" "}
            <ViewLink from="welcome" to="fuji">
              Fuji
            </ViewLink>
            , for iCloud Photos on Windows and Linux, is on its way.
          </p>
          <SocialLinks />
        </div>
      </section>
    </div>
  )
}

/** An in-text link to another home view, with the same page transition. */
function ViewLink({
  from,
  to,
  children,
}: {
  from: View
  to: View
  children: React.ReactNode
}) {
  return (
    <Link
      to={`/#${to}`}
      preventScrollReset
      viewTransition
      onClick={() => setNavDirection(from, to)}
    >
      {children}
    </Link>
  )
}

function AppView({ project }: { project: Project }) {
  return (
    <AppHero
      project={project}
      learnMore
      titleId={`${project}-title`}
      className={`page-view page-view-${project}`}
    />
  )
}
