import { AppPage, appLinks, appMeta } from "~/components/sections/app-page"
import type { Route } from "./+types/cherry"

export const links: Route.LinksFunction = () => appLinks("cherry")
export function meta() {
  return appMeta("cherry")
}
export default function Cherry() {
  return <AppPage project="cherry" />
}
