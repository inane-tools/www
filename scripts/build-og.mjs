// Builds the social share images (Open Graph / Twitter cards), 1200 × 630 JPEGs:
//   public/og/home.jpg    the glass blossom over the home page backdrop
//   public/og/cherry.jpg  Cherry's icon, name and description beside its screenshot
//   public/og/fuji.jpg    the same for Fuji
//   public/og/board.jpg   the same for Board
// All three sit on a frame of the Lumen backdrop (scripts/assets/backdrop-still.png,
// from `node scripts/build-backdrop.mjs … --still 30`), as on the site.
// and the square glass blossom used as the search logo and home screen icon:
//   public/logo.png       512 px (Organization logo in the structured data)
//   public/icon-192.png, public/icon-512.png  web manifest icons on the dark surface
//
//   node scripts/build-og.mjs
//
// Text is set in Gabarito (the site's font) from @fontsource-variable/gabarito.
import { mkdir } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const W = 1200
const H = 630
const BG = "#050505"
const FONT = path.resolve(
  "node_modules/@fontsource-variable/gabarito/files/gabarito-latin-wght-normal.woff2"
)

const escape = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

/** A block of text as a transparent PNG, wrapped to `width`. */
async function text(
  content,
  { size, weight = "bold", color, width, align = "left" }
) {
  const data = await sharp({
    text: {
      // line_height sets the line pitch directly (Gabarito's own is loose).
      text: `<span foreground="${color}" line_height="1.12">${escape(content)}</span>`,
      font: `Gabarito ${weight} ${size}`,
      fontfile: FONT,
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
    // A dark halo behind the flower, so it reads against the dots.
    {
      input: overlay(`
        <defs><radialGradient id="h" cx="${W / 2}" cy="${H / 2}" r="330" gradientUnits="userSpaceOnUse">
          <stop offset="0.35" stop-color="${BG}" stop-opacity="0.92"/>
          <stop offset="1" stop-color="${BG}" stop-opacity="0"/>
        </radialGradient></defs>
        <rect width="100%" height="100%" fill="url(#h)"/>`),
      top: 0,
      left: 0,
    },
    {
      input: mark.data,
      top: Math.round((H - mark.info.height) / 2),
      left: Math.round((W - mark.info.width) / 2),
    },
  ])
}

/** Icon, name and description on the left; the screenshot running off the right. */
async function app(name, { icon, title, description, platforms, shot, shotWidth }) {
  const ICON = 96
  const iconImg = await sharp(icon).resize(ICON, ICON).png().toBuffer()
  const titleImg = await text(title, {
    size: 84,
    weight: "Heavy",
    color: "#fafafa",
  })
  const descImg = await text(description, {
    size: 34,
    weight: "Semi-Bold",
    color: "#d4d4d8",
    width: 430,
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
    // The site's scrim: the backdrop dimmed, most of all behind the text.
    {
      input: overlay(`
        <defs><linearGradient id="w" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="${BG}" stop-opacity="0.9"/>
          <stop offset="0.42" stop-color="${BG}" stop-opacity="0.72"/>
          <stop offset="1" stop-color="${BG}" stop-opacity="0.3"/>
        </linearGradient></defs>
        <rect width="100%" height="100%" fill="url(#w)"/>`),
      top: 0,
      left: 0,
    },
    {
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

await mkdir(path.join("public", "og"), { recursive: true })
await home()
await app("cherry", {
  icon: "public/icons/cherry.png",
  title: "Cherry",
  description: "A YouTube Music desktop client. Your music, my way.",
  platforms: "Windows · macOS · Linux",
  shot: "public/screenshot-compact.webp",
  shotWidth: 980,
})
await app("fuji", {
  icon: "public/icons/fuji.png",
  title: "Fuji",
  description: "A fast, native iCloud Photos client.",
  platforms: "Windows · Linux · Upcoming",
  shot: "public/fuji-dark.webp",
  shotWidth: 980,
})
await app("board", {
  icon: "public/icons/board.png",
  title: "Board",
  description: "An experimental boards & journaling app.",
  platforms: "Windows",
  shot: "public/board-screenshot.webp",
  shotWidth: 860,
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

const clear = { r: 0, g: 0, b: 0, alpha: 0 }
const dark = { r: 5, g: 5, b: 5, alpha: 1 }
await (await square(512, 0.08, clear)).png().toFile("public/logo.png")
// Manifest icons keep the blossom inside the maskable safe zone (the middle 80%).
await (await square(192, 0.18, dark)).png().toFile("public/icon-192.png")
await (await square(512, 0.18, dark)).png().toFile("public/icon-512.png")
console.log("public/logo.png, public/icon-192.png, public/icon-512.png")
