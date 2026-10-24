import { AppPage, appMeta } from "~/components/sections/app-page"
import { site } from "~/data/site"
import type { Route } from "./+types/board"

export const links: Route.LinksFunction = () => [
  { rel: "canonical", href: `${site.url}/board` },
]
export function meta() {
  return appMeta("board")
}
export default function Board() {
  return <AppPage project="board" />
}
