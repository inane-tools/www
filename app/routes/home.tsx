import { useEffect, useState, type ReactNode } from "react"
import { useLocation } from "react-router"
import {
  SocialLinks,
  scrollToView,
  useFrame,
  type View,
} from "~/components/layout/site-nav"
import { AppHero } from "~/components/sections/app-hero"
import { DistroSlots } from "~/components/sections/distro-slots"
import { APPS, site, type Project } from "~/data/site"
import { baseGraph, canonical, jsonLd, pageMeta } from "~/lib/seo"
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
  const { hash } = useLocation()
  const view = useSectionInView(hash)
  // Arriving with a hash (/#fuji from an app page's back button, a shared
  // link, /#about) lands on that section; otherwise the page starts at the top.
  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (target) target.scrollIntoView({ behavior: "instant" })
    else window.scrollTo({ top: 0, behavior: "instant" })
  }, [hash])
  useFrame(view, !(APPS as readonly string[]).includes(view))
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      <div className="home-screens page-view page-view-welcome">
        <WelcomeScreens />
        {APPS.map((project) => (
          <AppScreen key={project} project={project} />
        ))}
        <SlotsScreen />
      </div>
    </>
  )
}

/** The sections after Welcome, top to bottom: About, the apps, then 3. */
const SECTIONS = ["about", ...APPS, "spin-to-lose"] as const

/**
 * Which nav item the home scroll is on: the last section whose top has passed
 * the middle of the window.
 */
function useSectionInView(hash: string): View {
  // Start on the section the URL points at, so arriving at /#cherry from the
  // Cherry page doesn't flick the nav to Welcome before the scroll lands.
  const [view, setView] = useState<View>(() => {
    const id = hash.slice(1)
    return (SECTIONS as readonly string[]).includes(id)
      ? (id as View)
      : "welcome"
  })
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      let current: View = "welcome"
      for (const id of SECTIONS) {
        const section = document.getElementById(id)
        if (section && section.getBoundingClientRect().top <= innerHeight / 2)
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
 * About waits one screen below. The apps follow, then section 3's slot
 * machine.
 */
function WelcomeScreens() {
  return (
    <>
      <section
        id="welcome"
        className="screen"
        data-scroll-section
        aria-labelledby="welcome-title"
      >
        <div className="screen-content">
          <img src="/inane-mark.webp" alt="" width={64} height={59} />
          <h1 id="welcome-title">
            fully automated selfish and hedonistic software development
          </h1>
        </div>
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

/** Section 3: a toy. The slot machine floats in the middle of the screen and
 * picks your next Linux distro; the text sits in the corner like the other
 * sections. */
function SlotsScreen() {
  return (
    <section
      id="spin-to-lose"
      className="screen screen-slots"
      data-scroll-section
      aria-labelledby="spin-to-lose-title"
    >
      <div className="slots-stage">
        <DistroSlots />
      </div>
      <div className="screen-content">
        <h2 id="spin-to-lose-title">Let’s get you on Linux</h2>
        <p>
          Decision paralysis sucks, I know. Pull the lever and let RNG do it for
          you.
        </p>
      </div>
    </section>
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

/** An app's screen: its screenshot and info, centred in the window. */
function AppScreen({ project }: { project: Project }) {
  return (
    <div id={project} className="screen screen-app" data-scroll-section>
      <AppHero project={project} learnMore titleId={`${project}-title`} />
    </div>
  )
}
