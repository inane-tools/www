import { AppPage, appLinks, appMeta } from "~/components/sections/app-page"
import type { Route } from "./+types/board"

export const links: Route.LinksFunction = () => appLinks("board")
export function meta() {
  return appMeta("board")
}
export default function Board() {
  return <AppPage project="board" />
}
