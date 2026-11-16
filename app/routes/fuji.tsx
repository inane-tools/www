import { AppPage, appLinks, appMeta } from "~/components/sections/app-page"
import type { Route } from "./+types/fuji"

export const links: Route.LinksFunction = () => appLinks("fuji")
export function meta() {
  return appMeta("fuji")
}
export default function Fuji() {
  return <AppPage project="fuji" />
}
