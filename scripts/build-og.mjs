// Builds the social share images (Open Graph / Twitter cards), 1200 × 630 JPEGs:
//   public/og/home.jpg    the glass blossom over the home page backdrop, dimmed like the app cards
//   public/og/cherry.jpg  Cherry's icon, name and description beside its screenshot
//   public/og/fuji.jpg    the same for Fuji
//   public/og/spin-to-lose.jpg  Spin to lose's icon and name beside its slot machine
//                         (scripts/assets/spin-to-lose-slots.png, from capture-slots.mjs)
// All three sit on a frame of the Lumen backdrop (scripts/assets/backdrop-still.png,
// from `node scripts/build-backdrop.mjs … --still 30`), as on the site.
// and the square glass blossom used as the search logo and home screen icon:
//   public/logo.png       512 px (Organization logo in the structured data)
//   public/icon-192.png, public/icon-512.png  web manifest icons on the dark surface
//
//   node scripts/build-og.mjs [card …]   (all of them, or only the named cards,
//                                         e.g. spin-to-lose)
//
// Text is set in Onest (the site's font, as in Cherry): static TTFs in
// scripts/assets/fonts/ (OFL), converted from @fontsource/onest's WOFF2 files,
// because this libvips can't load WOFF2 through `fontfile` and can't pick weights
// from the variable font. Each weight is its own family, e.g. "Onest SemiBold".
import { mkdir } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const W = 1200
const H = 630
const BG = "#050505"
/** Onest's weights by name: the font family each file declares, and the file. */
const WEIGHTS = {
  "Semi-Bold": { family: "Onest SemiBold", file: "onest-600.ttf" },
  Bold: { family: "Onest Bold", file: "onest-700.ttf" },
  "Extra-Bold": { family: "Onest ExtraBold", file: "onest-800.ttf" },
}

const escape = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

/** A block of text as a transparent PNG, wrapped to `width`. */
async function text(
  content,
  { size, weight = "Bold", color, width, align = "left" }
) {
  const data = await sharp({
    text: {
      // line_height sets the line pitch directly (the font's own is loose).
      text: `<span foreground="${color}" line_height="1.12">${escape(content)}</span>`,
      font: `${WEIGHTS[weight].family} ${size}`,
      fontfile: path.resolve("scripts/assets/fonts", WEIGHTS[weight].file),
      width,
      align,
      rgba: true,
      dpi: 72,
    },
  })
    .png()
    .toBuffer()
  // Trim to the glyphs, so the gaps set below are the real gaps between lines
  // of text rather than the font's line box.
  const { data: trimmed, info } = await sharp(data)
    .trim({ threshold: 0 })
    .toBuffer({ resolveWithObject: true })
  return { input: trimmed, width: info.width, height: info.height }
}

/** The backdrop frame, cropped around its big blossom and sized to the card. */
const backdrop = () =>
  sharp("scripts/assets/backdrop-still.png")
    .extract({ left: 440, top: 180, width: 1680, height: 882 })
    .resize(W, H)
    .toBuffer()

/** A full-card SVG overlay (gradients that dim the backdrop like the site's scrims). */
const overlay = (body) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`
  )

/** The site's scrim, on every card: the backdrop dimmed, most of all on the left. */
const scrim = () =>
  overlay(`
    <defs><linearGradient id="w" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${BG}" stop-opacity="0.9"/>
      <stop offset="0.42" stop-color="${BG}" stop-opacity="0.72"/>
      <stop offset="1" stop-color="${BG}" stop-opacity="0.3"/>
    </linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#w)"/>`)

async function save(name, layers) {
  const file = path.join("public", "og", `${name}.jpg`)
  const info = await sharp({
    create: { width: W, height: H, channels: 3, background: BG },
  })
    .composite(layers)
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(file)
  console.log(`${file}  ${(info.size / 1024).toFixed(0)} KB`)
}

async function home() {
  const mark = await sharp("scripts/assets/inane-mark-glass.png")
    .trim({ threshold: 1 })
    .resize({ height: 300 })
    .toBuffer({ resolveWithObject: true })
  await save("home", [
    { input: await backdrop(), top: 0, left: 0 },
    { input: scrim(), top: 0, left: 0 },
    {
      input: mark.data,
      top: Math.round((H - mark.info.height) / 2),
      left: Math.round((W - mark.info.width) / 2),
    },
  ])
}

/** Icon, name and description on the left; the screenshot running off the right. */
async function app(
  name,
  {
    icon,
    title,
    description,
    descWidth = 480,
    platforms,
    shot,
    shotWidth,
    // Whole and centred on the right, instead of running off the corner.
    shotFit = false,
  }
) {
  const ICON = 96
  const iconImg = await sharp(icon).resize(ICON, ICON).png().toBuffer()
  const titleImg = await text(title, {
    size: 84,
    weight: "Extra-Bold",
    color: "#fafafa",
  })
  const descImg = await text(description, {
    size: 34,
    weight: "Semi-Bold",
    color: "#d4d4d8",
    width: descWidth,
  })
  const platImg = await text(platforms, {
    size: 26,
    weight: "Bold",
    color: "#ff8fd0",
  })
  const shotImg = await sharp(shot).resize({ width: shotWidth }).toBuffer({
    resolveWithObject: true,
  })
  // Gaps between the trimmed blocks: icon, name, description, platforms.
  const gaps = [36, 22, 28]
  // The title is trimmed to its ink, so without a descender it ends at the
  // baseline; add the descender depth back so every card has the same
  // baseline-to-description gap.
  if (!/[gjpqy]/.test(title)) gaps[1] += Math.round(84 * 0.2)
  const blockH =
    ICON +
    gaps[0] +
    titleImg.height +
    gaps[1] +
    descImg.height +
    gaps[2] +
    platImg.height
  const left = 80
  let y = Math.round((H - blockH) / 2)
  const layers = [
    { input: await backdrop(), top: 0, left: 0 },
    { input: scrim(), top: 0, left: 0 },
    shotFit
      ? {
          input: shotImg.data,
          top: Math.round((H - shotImg.info.height) / 2),
          left: W - shotImg.info.width - 24,
        }
      : {
          input: await sharp(shotImg.data)
            .extract({
              left: 0,
              top: 0,
              width: Math.min(shotImg.info.width, W - 580),
              height: Math.min(shotImg.info.height, H - 96),
            })
            .toBuffer(),
          top: 96,
          left: 580,
        },
    { input: iconImg, top: y, left },
  ]
  y += ICON + gaps[0]
  layers.push({ input: titleImg.input, top: y, left })
  y += titleImg.height + gaps[1]
  layers.push({ input: descImg.input, top: y, left })
  y += descImg.height + gaps[2]
  layers.push({ input: platImg.input, top: y, left })
  await save(name, layers)
}

const only = process.argv.slice(2)
const wanted = (name) => only.length === 0 || only.includes(name)

await mkdir(path.join("public", "og"), { recursive: true })
if (wanted("home")) await home()
if (wanted("cherry")) await app("cherry", {
  icon: "public/icons/cherry.png",
  title: "Cherry",
  description: "A YouTube Music desktop client. Your music, my way.",
  platforms: "Windows · macOS · Linux",
  shot: "public/screenshot-compact.webp",
  shotWidth: 980,
})
if (wanted("fuji")) await app("fuji", {
  icon: "public/icons/fuji.png",
  title: "Fuji",
  description: "An iCloud Photos client for the rest of us.",
  // Narrower, so the two lines balance instead of leaving "client." alone.
  descWidth: 400,
  platforms: "Windows · Linux",
  shot: "public/fuji-dark.webp",
  shotWidth: 980,
})
if (wanted("spin-to-lose")) await app("spin-to-lose", {
  icon: "public/icons/spin-to-lose.webp",
  title: "Spin to lose",
  description: "Let’s get you on Linux.\nPull the lever, let RNG pick.",
  descWidth: 520,
  platforms: "A Linux distro slot machine",
  shot: "scripts/assets/spin-to-lose-slots.png",
  shotWidth: 640,
  shotFit: true,
})

/** The glass blossom centred on a square, `padding` as a fraction of the side. */
async function square(size, padding, background) {
  const inner = Math.round(size * (1 - padding * 2))
  const mark = await sharp("scripts/assets/inane-mark-glass.png")
    .trim({ threshold: 1 })
    .resize(inner, inner, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .toBuffer()
  return sharp({
    create: { width: size, height: size, channels: 4, background },
  }).composite([{ input: mark, gravity: "center" }])
}

if (only.length > 0) process.exit(0)

const clear = { r: 0, g: 0, b: 0, alpha: 0 }
const dark = { r: 5, g: 5, b: 5, alpha: 1 }
await (await square(512, 0.08, clear)).png().toFile("public/logo.png")
// Manifest icons keep the blossom inside the maskable safe zone (the middle 80%).
await (await square(192, 0.18, dark)).png().toFile("public/icon-192.png")
await (await square(512, 0.18, dark)).png().toFile("public/icon-512.png")
console.log("public/logo.png, public/icon-192.png, public/icon-512.png")
