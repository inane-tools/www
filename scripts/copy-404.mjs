// Cloudflare serves 404.html (with a 404 status) for URLs that aren't files when
// not_found_handling is "404-page". React Router prerenders the not-found route to
// build/client/404/index.html; this copies it to build/client/404.html.
import { copyFile, rm } from "node:fs/promises"

await copyFile("build/client/404/index.html", "build/client/404.html")
await rm("build/client/404", { recursive: true })
// Unknown URLs get the real 404 page now; the SPA fallback isn't used.
await rm("build/client/__spa-fallback.html", { force: true })
console.log("build/client/404.html")
