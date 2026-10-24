import { AppPage, appMeta } from "~/components/sections/app-page"
import { site } from "~/data/site"
import type { Route } from "./+types/cherry"

export const links: Route.LinksFunction = () => [
  { rel: "canonical", href: `${site.url}/cherry` },
]
export function meta() {
  return appMeta("cherry")
}
export default function Cherry() {
  return <AppPage project="cherry" />
}
