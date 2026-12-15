import { useFrame } from "~/components/layout/site-nav"
import { DistroSlots } from "~/components/sections/distro-slots"
import { site } from "~/data/site"
import { baseGraph, canonical, favicons, jsonLd, pageMeta } from "~/lib/seo"
import type { Route } from "./+types/spin-to-lose"

const TITLE = "spin to lose · a linux distro slot machine"
const DESCRIPTION =
  "Can't pick a Linux distro? Pull the lever on Spin to lose, a free slot machine of over 80 distros, and let RNG choose your next one, download link included."
const IMAGE = "/og/spin-to-lose.jpg"
const URL = `${site.url}/spin-to-lose`

export function meta() {
  return pageMeta({
    title: TITLE,
    description: DESCRIPTION,
    path: "/spin-to-lose",
    image: IMAGE,
    imageAlt:
      "Spin to lose, a Linux distro slot machine: three reels of distro logos and a lever",
  })
}

export const links: Route.LinksFunction = () => [
  ...favicons("spin-to-lose"),
  canonical("/spin-to-lose"),
]

const structuredData = jsonLd([
  ...baseGraph(),
  {
    "@type": "WebPage",
    "@id": `${URL}#webpage`,
    url: URL,
    name: TITLE,
    description: DESCRIPTION,
    isPartOf: { "@id": `${site.url}/#website` },
    primaryImageOfPage: `${site.url}${IMAGE}`,
    breadcrumb: { "@id": `${URL}#breadcrumb` },
    mainEntity: { "@id": `${URL}#app` },
    inLanguage: "en",
  },
  // The slot machine itself: a free toy that runs in the browser.
  {
    "@type": "WebApplication",
    "@id": `${URL}#app`,
    name: "Spin to lose",
    description:
      "A slot machine that picks your next Linux distro. Pull the lever and download whatever it lands on.",
    url: URL,
    image: `${site.url}${IMAGE}`,
    applicationCategory: "GameApplication",
    operatingSystem: "Any (web browser)",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: { "@id": `${site.url}/#organization` },
    publisher: { "@id": `${site.url}/#organization` },
  },
  {
    "@type": "BreadcrumbList",
    "@id": `${URL}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: site.name,
        item: `${site.url}/`,
      },
      { "@type": "ListItem", position: 2, name: "Spin to lose", item: URL },
    ],
  },
])

/** A toy on its own page: the slot machine floats in the middle of the screen
 * and picks your next Linux distro; the text sits in the corner like the home
 * page's screens. */
export default function SpinToLose() {
  useFrame("spin-to-lose", true)
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      <div className="home-screens page-view page-view-spin-to-lose">
        <section
          className="screen screen-slots"
          aria-labelledby="spin-to-lose-title"
        >
          <div className="slots-stage">
            <DistroSlots />
          </div>
          <div className="screen-content">
            <h1 id="spin-to-lose-title">Let’s get you on Linux</h1>
            <p>
              Decision paralysis sucks, I know. Pull the lever and let RNG do
              it for you.
            </p>
          </div>
        </section>
      </div>
    </>
  )
}
