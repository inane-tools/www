import { Link } from "react-router"
import { BiRightArrowAlt, BiSolidError } from "react-icons/bi"
import { useFrame } from "~/components/layout/site-nav"
import { favicons, pageMeta } from "~/lib/seo"
import type { Route } from "./+types/not-found"

// Any URL that isn't a page. Prerendered to /404 and served by Cloudflare as
// 404.html with a 404 status (see wrangler.toml and scripts/copy-404.mjs), so
// search engines see a real not-found instead of a copy of the home page.
export function meta() {
  return pageMeta({
    title: "not found · inane",
    description: "What were you looking for?",
    path: "/404",
    image: "/og/home.jpg",
    imageAlt: "The inane blossom over a field of pink dots",
    index: false,
  })
}

export const links: Route.LinksFunction = () => favicons()

export default function NotFound() {
  useFrame(null, true)
  return (
    <>
      <div className="home-screens not-found">
        <section className="screen" aria-labelledby="not-found-title">
          <div className="screen-content">
            <BiSolidError className="not-found-icon" aria-hidden="true" />
            <h1 id="not-found-title">It is not too late to turn back.</h1>
            <Link to="/" className="not-found-back">
              Turn back
              <BiRightArrowAlt aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </>
  )
}
