# inane website

The site for **inane**, a one-person software outfit, featuring **Cherry** and
**Fuji**. A home page with Welcome, Cherry and Fuji views plus a page per app, built with React + React Router (SPA
mode) + Tailwind v4 + shadcn/ui. Neutral light/dark surfaces and self-hosted Onest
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

Every page uses `SiteFrame` (`app/components/layout/site-nav.tsx`): a square box
floating just off the top-left corner (the page background in light mode,
the grey card surface in dark mode, as the app bar), with Welcome and About at the top as the numbers 1 and
2, then Cherry and Fuji. The current item gets a brand-tinted tile that slides between
items; each item's label slides out beside it on
hover or keyboard focus. A matching box in the bottom-left corner names the
current page in vertical text, ticking over letter by letter when it changes. Below 768px the same box floats along the bottom instead (12px in from the bottom and sides, the numbers and then the apps in a row from the left), and on app pages their bar sits just above it.

The home page is one scroll: Welcome, About, then a screen each for Cherry and Fuji
(screenshot and downloads). The nav follows the scroll, and its links glide to each
section (`/#cherry`, `/#fuji` link straight to them). Mouse wheels page between the
screens (`app/lib/smooth-scroll.ts`); touch screens snap. From an app page
(`/cherry`, `/fuji`), the nav goes back to the home sections with a faux-scroll
view transition. Every page sits on the blossom backdrop.

Each app page's features lead with large screenshots in rows that alternate
sides, with a soft brand glow behind each image and optional tags ("New in …",
"Reworked in …", an amber "Experimental"); features without a screenshot follow as a grid of square boxes.
Cherry's feature images are built by `npm run features`
(`scripts/build-features.mjs`): crops of the 2.4 captures in
`scripts/assets/cherry-2.4/` and `cherry_dark.png`, plus the light/dark split
of `cherry_dark.png` and `cherry_light.png` cut diagonally.

The app pages follow the same square style: their top bar is a box like the nav
(same top, height, border, surface and shadow) with square buttons, and the
disclaimer, feature screenshots and FAQ cards are hairline-bordered squares.

For iOS Safari the viewport uses `viewport-fit=cover`, and the rail, dock and
content add `env(safe-area-inset-*)` so they stay clear of the notch, rounded
corners and home indicator. The backdrop is sized to the large viewport (`lvh`)
so it doesn't resize as Safari's toolbars collapse, and the rail's hover labels
only appear with a real pointer (on iPad, `:hover` sticks after a tap).

The home page (`app/routes/home.tsx`) is one scroll: Welcome and About, each a
screen with its text in the bottom-right corner (About has GitHub, X and YouTube
icons), then a screen each for Cherry and Fuji. `/#about`, `/#cherry` and `/#fuji`
open on those sections. The full product pages stay at `/cherry` and `/fuji`,
with their app marked in the sidebar. Board is no longer on the
site; `public/_redirects` sends old `/board` links to its GitHub repository.

`app/components/sections/app-hero.tsx` is the screenshot-plus-info hero of the home
app views; every app's screenshot uses
Cherry's window shape (Fuji's fills the width with its bottom cropped), so the
heroes are the same size. `project-controls.tsx` holds the download buttons
(the main download, Other, then GitHub) and the FAQ. Screenshots link to their full-size images.
App details and bundled fallback downloads live in `app/data/site.ts`; the
home page's short introductory copy lives in `home.tsx`.

Assets in `public/`:

- `inane.svg`: the old wordmark (no longer shown; kept for links to it)
- `inane-mark.svg`: the flat blossom mark; the favicons are built from it
- `inane-mark.webp`: the pink blossom shown on the page (sidebar and dock,
  Welcome); 384 px, trimmed from the designer's PNG, about 13 KB
- `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`: favicons built from the mark
  by `npm run icons`; `inane-favicon.svg` is the same mark at the old favicon URL
- `backdrop/blossom.mp4`: the home page backdrop's source clip (see Home backdrop)
- `og/home.jpg`, `og/cherry.jpg`, `og/fuji.jpg`, `og/spin-to-lose.jpg`: share
  cards (1200×630), built by `npm run og` (needs `ffmpeg`) on a still of the
  home backdrop, drawn from a frame of `backdrop/blossom.mp4` the way the site
  draws it, with the blossom (`scripts/assets/inane-mark.png`, the designer's
  PNG) and the marquee's hard text shadow
- `logo.png` (512 px, the search logo), `icon-192.png`, `icon-512.png` and
  `site.webmanifest`: also built by `npm run og`
- `og-inane.jpg`: the old share card, unused, kept for links already shared
- `screenshot.webp` / `screenshot-compact.webp`: Cherry dark screenshot (stable URLs)
- `screenshot-light.webp`: Cherry light screenshot
- `icons/cherry.webp`: Cherry icon
- `stickers/*.webp`: Cherry, Fuji, Mikan and Cherry's two screenshots as stickers for the About card,
  with a white edge matching the blossom's; built by `npm run stickers`
  (`scripts/build-stickers.mjs`; Mikan's icon is `scripts/assets/mikan-icon.png`,
  from the mikan repo)

## Images

`npm run images` (uses `sharp`) generates the `.webp` versions the site serves
from a matching source (`screenshot*.png`, `icons/cherry.png`) and removes the
source. Drop a new source in `public/` and re-run it.

## Home backdrop

Welcome and About sit on a looping clip of cherry blossom against the sky, redrawn
in the browser as a matrix of flat tiles, each stamped with its lightness (00–99)
(`app/components/layout/backdrop.tsx`, rendered by `SiteFrame`). The sky is snapped
to a few tones of one blue; blossom and leaves keep their own colours. Tiles ease
to each frame at their own pace, so the matrix cascades. `app.css` prints it as ink
on the paper in light mode and screens it on (glowing) in dark mode. It fades out
for the apps and Spin to lose, plays only while the page is visible, and holds its
first frame under reduced motion.

Source footage: [Pink flowers on a tree against a blue sky](https://www.pexels.com/video/pink-flowers-on-a-tree-against-a-blue-sky-16050841/)
by Sach Le van on Pexels (Pexels licence: free to use, no attribution required). The
full clip is not kept in this repository. `public/backdrop/blossom.mp4` is an 8-second
480×270 loop of it (about 216 KB): its last second crossfades into its first, so the
loop has no visible cut. To rebuild it from the download:

```bash
ffmpeg -i 16050841-hd_1920_1080_30fps.mp4 -filter_complex "[0:v]fps=24,scale=480:270:flags=area,format=yuv420p,split=3[a][b][c];[a]trim=8:9,setpts=PTS-STARTPTS[t];[b]trim=0:1,setpts=PTS-STARTPTS[h];[t][h]blend=all_expr='A*(1-T)+B*T'[x];[c]trim=1:8,setpts=PTS-STARTPTS[m];[x][m]concat=n=2:v=1:a=0[v]" -map "[v]" -an -c:v libx264 -preset slow -crf 26 -movflags +faststart public/backdrop/blossom.mp4
```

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
- **Fonts**: Onest Variable, self-hosted via
  `@fontsource-variable/onest` (the same font Cherry uses). The share cards use static
  Onest TTFs in `scripts/assets/fonts/` (OFL), converted from `@fontsource/onest`'s
  WOFF2 files: this sharp/libvips build can't load WOFF2 through `fontfile` or
  pick weights from the variable font.

## App pages

Cherry lives at `/cherry` (`app/routes/cherry.tsx`), and Fuji at `/fuji`. Each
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

`react-router.config.ts` prerenders `/`, `/cherry`, `/fuji` and `/404` into static
HTML for the Cloudflare deployment.

## Search and sharing

- **Metadata:** every page's tags come from `pageMeta` in `app/lib/seo.ts`:
  short lowercase "name · tagline" titles (e.g. "cherry · your music, my way"), descriptions of about 155 characters, robots, canonical,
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

To rebuild the share cards and icons: `npm run og`.

## Release updates

`app/components/releases.tsx` loads each app's public GitHub `/releases/latest`
endpoints once per page session. `app/lib/releases.ts` validates the release,
reads the codename mapping at the release tag (Cherry's
`src/lib/app/services/release.ts`, Fuji's `crates/fuji/src/release.rs`) and maps the published installer assets to platform downloads. Tags supply the exact version; e.g. a title like
`1.0 Utashinai` displays as `v1.0.0 Utashinai`.

Valid responses are cached in the visitor's browser for one hour. Expired
responses are refreshed on the next visit. Network errors or GitHub rate limits
keep the previous valid cache, or the bundled snapshot in `app/data/site.ts`
when no cache is available. Storage restrictions do not prevent updates. A new
release replaces its entire download set, so missing platforms never keep old
installer links. No API token or deployment is needed for normal release updates.
Cherry uses its city mapping and Fuji the views
of Hokusai's Thirty-six Views of Mount Fuji, with the same
major/minor indexing as the apps. Patch versions keep their minor codename.
The source is parsed as data and never executed. Bundled copies of the mappings
cover unavailable source requests; an unmapped future version can use its release
title. Release titles do not need to repeat a known codename. The mapping and
release are cached together for one hour. Installer filenames should retain
the current Windows setup (`*setup*.exe`), macOS arm64/x64 DMG, Flatpak and AppImage conventions.

Run the release parsing, cache and failure tests with:

```bash
node --test tests/releases.test.mjs
```

## Download platform selection

The shared download controls detect Windows, macOS and Linux in the browser,
then put the matching platform first and give it the primary button style (solid
white in dark mode, black in light mode). Other downloads are grouped in an “Other” dropdown. Windows
uses the Windows 11 logo (`app/components/icons/windows-icon.tsx`). Phones and tablets show desktop-download
context; on macOS, Fuji notes that it's available for Windows and Linux.
Unknown platforms keep neutral buttons. Mac CPU architecture is not guessed:
the macOS menu keeps explicit Apple Silicon and Intel choices.

The download row ends with a link to the app's GitHub source. On the home views
the icon sits beside the name and description, with chips naming the platforms
the app runs on at the right end of that row. Underneath, a brand-tinted "Learn
more" box (linking to the app page) sits on the left under the icon, and the
downloads on the right; on phones "Learn more" follows the downloads. Cherry's name now and then turns into Вишня, さくらんぼ, 樱桃 or
체리 for a moment (`cherry-name.tsx`); the Japanese, Chinese and Korean words use
M PLUS 1, Noto Sans SC and Noto Sans KR, loaded on the client only.
Platform checks can be verified with `node --test tests/platform.test.mjs`.

## Theme-aware Cherry screenshots

The original `cherry_dark.png` and `cherry_light.png` files are kept as sources.
They are the bare app window (1689 × 1097, Cherry 2.4): rounded corners with
transparent pixels outside, no shadow, so the site adds no border or background.
`npm run images` converts them to WebP, keeping the transparency, and repaints
the window's translucent 1px Windows border (which shows the wallpaper) in one flat
colour per theme (`DARK_EDGE` / `LIGHT_EDGE` in `scripts/optimize-images.mjs`). Dark output keeps both `/screenshot.webp` and
`/screenshot-compact.webp` so existing GitHub image links continue to work.
The light screenshot is `/screenshot-light.webp`.

`CherryScreenshot` is shared by home and `/cherry`. CSS follows the root theme,
including the saved preference before hydration and live system-theme changes.
Only the matching screenshot and its full-size link are visible. Cherry images
have no CSS border, corner rounding or clipping.

Theme changes use a short crossfade for the full page, including Cherry's
screenshot. The incoming screenshot is decoded before the new theme is shown.
Browsers without View Transitions fall back to color and image fades. Initial
page loads and reduced-motion preferences apply the theme immediately.
