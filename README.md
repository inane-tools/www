# inane website

The site for **inane**, a one-person software outfit, featuring **Cherry**,
**Fuji** (upcoming) and **Board**. A home page with Welcome, Cherry, Fuji and Board views plus a page per app, built with React + React Router (SPA
mode) + Tailwind v4 + shadcn/ui. Neutral light/dark surfaces and self-hosted Gabarito
follow the design reference in `../dotmd/ui-design-guidelines.md`.

## Quick start

```bash
npm install
npm run dev       # dev server
npm run images    # regenerate optimized .webp images
npm run build     # static build → build/client
npm start         # preview the static build
```

`build/client` is deployed to Cloudflare as Workers static assets. See
**[DEPLOY.md](DEPLOY.md)** for a step-by-step guide (GitHub Actions or manual).
The SPA fallback for clean URLs is handled by `not_found_handling` in
`wrangler.toml`.

## Editing the content

App content lives in `app/data/site.ts`: the site identity, links,
nav and the app content (versions, downloads, features, FAQ and disclaimer).

Versions, codenames and installer URLs are loaded automatically from each app's
latest stable GitHub release. See “Release updates” below.

Every page uses `SiteFrame` (`app/components/layout/site-nav.tsx`): a Cherry-style
column of icons with no background along the left edge: the blossom mark (home) at
the top, Cherry, Fuji and Board at the bottom. A small caret points at the current page,
and each item's label slides out beside it on hover or keyboard focus. Switching
pages plays a faux scroll (a view transition: the old page slides out and the new
one in, upward or downward by nav order). Every page sits on the Lumen backdrop.
Below 768px the same rail becomes a dock along the bottom: the blossom on the left,
Cherry, Fuji and Board on the right, a caret under the current page and a wash fading up
behind it.

For iOS Safari the viewport uses `viewport-fit=cover`, and the rail, dock and
content add `env(safe-area-inset-*)` so they stay clear of the notch, rounded
corners and home indicator. The backdrop is sized to the large viewport (`lvh`)
so it doesn't resize as Safari's toolbars collapse, and the rail's hover labels
only appear with a real pointer (on iPad, `:hover` sticks after a tap).

The home page (`app/routes/home.tsx`) shows one view at a time, chosen by the URL
hash: `/` is Welcome, and `/#cherry`, `/#fuji` and `/#board` switch to the apps, so views can
be linked and Back/Forward move between them. The prerendered page is Welcome.
Welcome is two screens with their text in the bottom-right corner: the welcome
text, then About (with GitHub, X, Bluesky and YouTube icons) one screen below. An
"About" cue at the bottom of the first screen scrolls down and fades once About comes
into view; `/#about` opens on that section. The full product pages stay at `/cherry`,
`/fuji` and `/board`, with their app marked in the sidebar.

`app/components/sections/app-hero.tsx` is the screenshot-plus-info hero of the home
app views; every app's screenshot uses
Cherry's window shape (Board's is centred with a thin strip on each side; Fuji's fills the width with its bottom cropped), so the
heroes are the same size. Fuji isn't released yet (`upcoming` in `site.ts`): it shows
an "Upcoming" tag instead of a version, no downloads and no GitHub links (its
repository isn't public yet; add `repo` to it in `site.ts` once it is), and
fetches no release. `project-controls.tsx` holds the download buttons
(the main download, Other, then GitHub) and the FAQ. Screenshots link to their full-size images.
App details and bundled fallback downloads live in `app/data/site.ts`; the
home page's short introductory copy lives in `home.tsx`.

Assets in `public/`:

- `inane.svg`: the old wordmark (no longer shown; kept for links to it)
- `inane-mark.svg`: the flat blossom mark; the favicons are built from it
- `inane-mark.webp`: the glass blossom shown on the page (sidebar and dock,
  Welcome); 192 px, trimmed from the designer's PNG, about 10 KB
- `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`: favicons built from the mark
  by `npm run icons`; `inane-favicon.svg` is the same mark at the old favicon URL
- `backdrop/dark.html`, `backdrop/light.html`: the home page's Lumen backdrop
- `og/home.jpg`, `og/cherry.jpg`, `og/fuji.jpg`, `og/board.jpg`: share cards (1200×630), built by
  `npm run og` from a backdrop frame (`scripts/assets/backdrop-still.png`) and the
  glass blossom (`scripts/assets/inane-mark-glass.png`)
- `logo.png` (512 px, the search logo), `icon-192.png`, `icon-512.png` and
  `site.webmanifest`: also built by `npm run og`
- `og-inane.jpg`: the old share card, unused, kept for links already shared
- `screenshot.webp` / `screenshot-compact.webp`: Cherry dark screenshot (stable URLs)
- `screenshot-light.webp`: Cherry light screenshot
- `icons/cherry.webp`: Cherry icon

## Images

`npm run images` (uses `sharp`) generates the `.webp` versions the site serves
from a matching source (`screenshot*.png`, `icons/cherry.png`) and removes the
source. Drop a new source in `public/` and re-run it.

## Home backdrop

The home page sits on a dithered cherry blossom loop in the logo pink, made with
[Lumen](https://github.com/matthewhamilton3141/lumen). `scripts/build-backdrop.mjs`
decodes the clip with ffmpeg, lights each cell by how pink it is (so blossoms glow
and the sky stays dark), renders it in Lumen's LED look (round dots, four tones) and
writes one standalone Lumen player per theme into `public/backdrop/`. The last second
crossfades into the first, so the 8-second loop has no visible cut.
`app/components/layout/lumen-backdrop.tsx`, rendered by `SiteFrame` on every page, shows the one matching the theme in a
fixed, non-interactive iframe; the hidden one is lazy and never fetched unless the
theme changes. The players pause off screen and hold their first frame under
reduced motion.

Source footage: [Pink flowers on a tree against a blue sky](https://www.pexels.com/video/pink-flowers-on-a-tree-against-a-blue-sky-16050841/)
by Sach Le van on Pexels (Pexels licence: free to use, no attribution required). The
clip itself is not kept in this repository. To rebuild, download it, and run against a
Lumen checkout with its dependencies installed:

```bash
npm run backdrop -- ../lumen --video 16050841-hd_1920_1080_30fps.mp4 --seconds 8 --pink
```

Without `--video` the script draws a procedural field of soft lights instead.

## Adding shadcn components

```bash
npx shadcn@latest add <component>
```

## Tech notes

- **SPA mode**: `ssr: false` in `react-router.config.ts`. Routing is
  client-side; Cloudflare's `not_found_handling = "single-page-application"`
  provides the static-hosting fallback.
- **Theme**: the site follows the system light/dark setting, including live changes; there is no theme button. Semantic tokens
  in `app/app.css` theme surfaces and controls.
  `app/components/theme.tsx` saves the preference locally, follows system changes
  and applies the theme before first paint.
- **Fonts**: Gabarito Variable, self-hosted via
  `@fontsource-variable/gabarito` (the same font the app uses).

## App pages

Cherry lives at `/cherry` (`app/routes/cherry.tsx`), Fuji at `/fuji` and Board at `/board`. Each
page opens with a condensed sticky bar (a back button to the app's home view, the
name and release, and the downloads; lined up with the rail's top icon; on phones it sits just above the dock,
within thumb reach) and the
app's about text as the lead (after Cherry's and Fuji's disclaimers, a solid amber card),
then plain sections in one column: features, the
FAQ. Features with an
`image` in `site.ts` get a row with a cropped screenshot, alternating sides; the
rest are a short ruled list. Cherry's feature images are 1200 × 750 WebP crops in
`public/features/`, cut from the full app screenshots (dark theme). Fuji's icon,
library screenshots (light and dark, following the site's theme) and feature crops
are imported from its repository by `node scripts/import-fuji.mjs [../fuji]`; a
feature image with a `dark` version swaps with the theme.

`react-router.config.ts` prerenders `/`, `/cherry`, `/fuji`, `/board` and `/404` into static
HTML for the Cloudflare deployment.

## Search and sharing

- **Metadata:** every page's tags come from `pageMeta` in `app/lib/seo.ts`:
  short "Page · inane.tools" titles, descriptions of about 155 characters, robots, canonical,
  Open Graph and the Twitter card. Each page has its own share card in `public/og/`.
- **Structured data:** every page carries the Organization (with `logo.png` and the
  social profiles) and the WebSite. The app pages add a WebPage and a breadcrumb.
  There's deliberately no `SoftwareApplication` markup: Google's software rich
  result needs ratings or reviews, and without them Search Console reports the
  items as invalid.
- **Crawling:** `public/sitemap.xml` lists the three pages with `lastmod` dates
  (update them when a page changes), and `robots.txt` points to it.
- **Not found:** unknown URLs get the prerendered not-found page
  (`app/routes/not-found.tsx`, copied to `build/client/404.html` by
  `scripts/copy-404.mjs`) with a real 404 status and `noindex`, via
  `not_found_handling = "404-page"` in `wrangler.toml`.
- **URLs:** `html_handling = "drop-trailing-slash"` serves `/cherry` directly
  instead of redirecting to `/cherry/`, so the served URLs match the canonical
  URLs and the sitemap.
- **Browser colour:** two `theme-color` tags, one per system theme.

To rebuild the share cards and icons: `npm run og`. To render a new backdrop frame
for them, add `--still <frame>` to the backdrop command (see Home backdrop).

## Release updates

`app/components/releases.tsx` loads both public GitHub `/releases/latest`
endpoints once per page session. `app/lib/releases.ts` validates the release,
reads the codename mapping from `src/lib/app/services/release.ts` at the
release tag and maps the published installer assets to platform downloads. Tags supply the exact version; e.g. Board's title
`1.0 Tottori` displays as `v1.0.0 Tottori`.

Valid responses are cached in the visitor's browser for one hour. Expired
responses are refreshed on the next visit. Network errors or GitHub rate limits
keep the previous valid cache, or the bundled snapshot in `app/data/site.ts`
when no cache is available. Storage restrictions do not prevent updates. A new
release replaces its entire download set, so missing platforms never keep old
installer links. No API token or deployment is needed for normal release updates.
Cherry uses its city mapping and Board its prefecture mapping, with the same
major/minor indexing as the apps. Patch versions keep their minor codename.
The source is parsed as data and never executed. Bundled copies of both mappings
cover unavailable source requests; an unmapped future version can use its release
title. Release titles do not need to repeat a known codename. The mapping and
release are cached together for one hour. Installer filenames should retain
the current Windows setup, macOS arm64/x64 DMG, Flatpak and AppImage conventions.

Run the release parsing, cache and failure tests with:

```bash
node --test tests/releases.test.mjs
```

## Download platform selection

The shared download controls detect Windows, macOS and Linux in the browser,
then put the matching platform first and give it the primary button style (solid
white in dark mode, black in light mode). Other downloads are grouped in an “Other” dropdown. Windows
uses the Windows 11 logo (`app/components/icons/windows-icon.tsx`). Phones and tablets show desktop-download
context; Board's Windows-only availability is shown on macOS and Linux.
Unknown platforms keep neutral buttons. Mac CPU architecture is not guessed:
the macOS menu keeps explicit Apple Silicon and Intel choices.

The download row ends with a link to the app's GitHub source; the home views
follow it with "Learn more", linking to the app page.
Platform checks can be verified with `node --test tests/platform.test.mjs`.

## Theme-aware Cherry screenshots

The original `cherry_dark.png` and `cherry_light.png` files are kept as sources.
`npm run images` converts them to WebP while preserving their transparency and
built-in shadow. Dark output keeps both `/screenshot.webp` and
`/screenshot-compact.webp` so existing GitHub image links continue to work.
The light screenshot is `/screenshot-light.webp`.

`CherryScreenshot` is shared by home and `/cherry`. CSS follows the root theme,
including the saved preference before hydration and live system-theme changes.
Only the matching screenshot and its full-size link are visible. Cherry images
have no CSS border, corner rounding or clipping; Board keeps its own styling.

Theme changes use a short crossfade for the full page, including Cherry's
screenshot. The incoming screenshot is decoded before the new theme is shown.
Browsers without View Transitions fall back to color and image fades. Initial
page loads and reduced-motion preferences apply the theme immediately.
