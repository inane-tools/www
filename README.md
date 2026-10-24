# inane website

The site for **inane**, a one-person software outfit, featuring **Cherry** and
**Board**. A responsive home mosaic with a dedicated Cherry page, built with React + React Router (SPA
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

The home page is `app/routes/home.tsx`, with responsive mosaic styles in
`app/app.css`. It pairs an intro and social links on the left with Cherry and Board on the right.
The grid changes from three columns on desktop to two on tablets and one on
phones, with normal page scrolling and in-page navigation.

`app/components/sections/project-controls.tsx` shares download menus, features
and FAQs across both app pages. Screenshots link to their full-size images.
App details and bundled fallback downloads live in `app/data/site.ts`; the
home page's short introductory copy lives in `home.tsx`.

Assets in `public/`:

- `inane.svg`: the wordmark
- `inane-favicon.svg`: favicon
- `og-inane.jpg`: Open Graph / embed card (1200x630)
- `screenshot.webp` / `screenshot-compact.webp`: Cherry dark screenshot (stable URLs)
- `screenshot-light.webp`: Cherry light screenshot
- `icons/cherry.webp`: Cherry icon

## Images

`npm run images` (uses `sharp`) generates the `.webp` versions the site serves
from a matching source (`screenshot*.png`, `icons/cherry.png`) and removes the
source. Drop a new source in `public/` and re-run it.

## Adding shadcn components

```bash
npx shadcn@latest add <component>
```

## Tech notes

- **SPA mode**: `ssr: false` in `react-router.config.ts`. Routing is
  client-side; Cloudflare's `not_found_handling = "single-page-application"`
  provides the static-hosting fallback.
- **Theme**: System, Light and Dark controls in the shared header. Semantic tokens
  in `app/app.css` theme surfaces and controls; the wordmark adapts for light mode.
  `app/components/theme.tsx` saves the preference locally, follows system changes
  and applies the theme before first paint.
- **Fonts**: Gabarito Variable, self-hosted via
  `@fontsource-variable/gabarito` (the same font the app uses).

## App pages

Cherry lives at `/cherry` (`app/routes/cherry.tsx`), linked from the home tile
and origin story. Both app pages share the homepage’s two-column mosaic: a
header card, about text and FAQs on the left, with the screenshot, download
card and feature cards on the right. On mobile, screenshots and downloads
come before the longer details. Cherry’s features are grouped into eight short
cards. Board uses the same page structure at `/board`.

`react-router.config.ts` prerenders `/`, `/cherry` and `/board` into static HTML for the
existing Cloudflare deployment. All URLs are included in `public/sitemap.xml`;
each page has its own canonical and social metadata.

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
then put the matching platform first and give it the primary button style.
Other downloads are grouped in an “Other platforms” dropdown. Phones and tablets show desktop-download
context; Board's Windows-only availability is shown on macOS and Linux.
Unknown platforms keep neutral buttons. Mac CPU architecture is not guessed:
the macOS menu keeps explicit Apple Silicon and Intel choices.

Each app heading includes an icon link to its GitHub source; home cards also
include an explore icon linking to the app page.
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
