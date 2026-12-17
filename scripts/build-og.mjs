// Builds the social share images (Open Graph / Twitter cards), 1200 × 630 JPEGs:
//   public/og/home.jpg    Welcome: the blossom top right, the tagline across the
//                         bottom running off the right edge, like the marquee
//   public/og/cherry.jpg  Cherry's icon, name and description beside its screenshot
//   public/og/fuji.jpg    the same for Fuji
//   public/og/spin-to-lose.jpg  Spin to lose's icon and name beside its slot machine
//                         (scripts/assets/spin-to-lose-slots.png, from capture-slots.mjs)
// All of them sit on a still of the home page's backdrop, drawn the way
// app/components/layout/backdrop.tsx draws it: a frame of
// public/backdrop/blossom.mp4 (taken with ffmpeg) as flat tiles stamped with
// their lightness, screened onto the dark plum paper. Their text has the
// marquee's hard offset shadow.
// and the square blossom (scripts/assets/inane-mark.png, the designer's PNG)
// used as the search logo and home screen icon:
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
import { execFileSync } from "node:child_process"
import { mkdir } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const W = 1200
const H = 630
const BG = "#050505"
// The backdrop's paper and the marquee's ink (--backdrop-paper and
// --backdrop-ink in app.css, resolved).
const PAPER = "#230e1a"
const INK = "#fbedf4"
const MARK = "scripts/assets/inane-mark.png"
/** Onest's weights by name: the font family each file declares, and the file. */
const WEIGHTS = {
  "Semi-Bold": { family: "Onest SemiBold", file: "onest-600.ttf" },
  Bold: { family: "Onest Bold", file: "onest-700.ttf" },
  "Extra-Bold": { family: "Onest ExtraBold", file: "onest-800.ttf" },
}

const escape = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

/**
 * A block of text as a transparent PNG, wrapped to `width`, with the marquee's
 * hard offset shadow (0.05em down and right, no blur, in the paper colour).
 */
async function text(content, options) {
  const face = await plainText(content, options)
  const offset = Math.max(2, Math.round(options.size * 0.05))
  const shadow = await plainText(content, { ...options, color: PAPER })
  const input = await sharp({
    create: {
      width: face.width + offset,
      height: face.height + offset,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      { input: shadow.input, top: offset, left: offset },
      { input: face.input, top: 0, left: 0 },
    ])
    .png()
    .toBuffer()
  return { input, width: face.width + offset, height: face.height + offset }
}

async function plainText(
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

// The site's tiles (backdrop.tsx): size in px, gap, colour steps per channel.
const CELL = 16
const GAP = 1.5
const LEVELS = 7
const SKY_TONES = [0.84, 1, 1.14]
const isSky = (r, g, b) => b > r + 8 && b >= g
const easeOut = (t) => 1 - Math.pow(1 - t, 3)

/**
 * The home backdrop as the site shows it at the card's size: a frame of the
 * clip, averaged to one colour per tile, drawn as tiles (sky snapped to one
 * blue, the rest quantized; lighter tiles larger, the lightest numbered), then
 * screened at 60% onto the paper, as app.css does.
 */
async function backdrop(at = 2) {
  const frame = execFileSync(
    "ffmpeg",
    ["-loglevel", "error", "-ss", String(at), "-i", "public/backdrop/blossom.mp4",
      "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"],
    { maxBuffer: 64 * 1024 * 1024 },
  )
  const cols = Math.ceil(W / CELL)
  const rows = Math.ceil(H / CELL)
  // Cover the card, then average down to one pixel per tile.
  const { data } = await sharp(frame)
    .resize(cols * CELL, rows * CELL, { fit: "cover" })
    .resize(cols, rows, { kernel: "linear" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const n = cols * rows
  let sr = 0, sg = 0, sb = 0, sn = 0
  for (let i = 0; i < n; i++) {
    const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]
    if (!isSky(r, g, b)) continue
    sr += r; sg += g; sb += b; sn++
  }
  const sky = sn ? [sr / sn, sg / sn, sb / sn] : null
  const skyLuma = sky ? (0.2126 * sky[0] + 0.7152 * sky[1] + 0.0722 * sky[2]) / 255 : 1
  const stepSize = 255 / (LEVELS - 1)
  const q = (v) => Math.round(Math.round(Math.min(255, v) / stepSize) * stepSize)
  let rects = ""
  let digits = ""
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x
      const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]
      const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
      const level = 0.55 + 0.45 * luma
      let colour
      if (sky && isSky(r, g, b)) {
        const t = luma / skyLuma
        const tone = SKY_TONES[t < 0.92 ? 0 : t < 1.08 ? 1 : 2]
        colour = sky.map((v) => Math.round(Math.min(255, v * tone)))
      } else colour = [q(r), q(g), q(b)]
      const s = (CELL - GAP) * easeOut(level)
      const cx = x * CELL + CELL / 2
      const cy = y * CELL + CELL / 2
      rects += `<rect x="${(cx - s / 2).toFixed(2)}" y="${(cy - s / 2).toFixed(2)}" width="${s.toFixed(2)}" height="${s.toFixed(2)}" fill="rgb(${colour.join(",")})"/>`
      if (level > 0.85 && easeOut(level) > 0.85) {
        const value = Math.round(luma * 99)
        const fill = value > 55 ? "rgba(5,5,5,0.7)" : "rgba(255,255,255,0.8)"
        digits += `<text x="${cx}" y="${cy + 0.5}" fill="${fill}">${String(value).padStart(2, "0")}</text>`
      }
    }
  }
  const tiles = await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${rects}<g font-family="Consolas, monospace" font-weight="500" font-size="${CELL * 0.42}" text-anchor="middle" dominant-baseline="central">${digits}</g></svg>`,
    ),
  )
    .modulate({ saturation: 0.9 })
    .png()
    .toBuffer()
  // 60% of the tiles, screened onto the paper (by hand, as the browser
  // blends: screen, then mixed in by the canvas's opacity and the tile's alpha).
  const { data: px } = await sharp(tiles)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const paper = [0x23, 0x0e, 0x1a]
  const out = Buffer.alloc(W * H * 3)
  for (let i = 0; i < W * H; i++) {
    const a = (px[i * 4 + 3] / 255) * 0.6
    for (let k = 0; k < 3; k++) {
      const b = paper[k] / 255
      const t = px[i * 4 + k] / 255
      const screen = 1 - (1 - b) * (1 - t)
      out[i * 3 + k] = Math.round(255 * (b + (screen - b) * a))
    }
  }
  return sharp(out, { raw: { width: W, height: H, channels: 3 } })
    .png()
    .toBuffer()
}

/** A full-card SVG overlay (gradients that dim the backdrop like the site's scrims). */
const overlay = (body) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`
  )

/** A scrim behind the app cards' text: the backdrop dimmed into the paper,
 * most of all on the left. */
const scrim = () =>
  overlay(`
    <defs><linearGradient id="w" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${PAPER}" stop-opacity="0.9"/>
      <stop offset="0.42" stop-color="${PAPER}" stop-opacity="0.72"/>
      <stop offset="1" stop-color="${PAPER}" stop-opacity="0.3"/>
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
  const mark = await sharp(MARK)
    .trim({ threshold: 1 })
    .resize({ height: 150 })
    .toBuffer({ resolveWithObject: true })
  // The tagline on one line, bigger than the card is wide, so it runs off
  // the right edge like the marquee.
  const line = await text(
    "fully automated selfish and hedonistic software development",
    { size: 132, weight: "Extra-Bold", color: INK },
  )
  const lineLeft = 0
  const lineTop = H - line.height - 40
  const cropped = await sharp(line.input)
    .extract({
      left: -lineLeft,
      top: 0,
      width: Math.min(W - 48, line.width + lineLeft),
      height: line.height,
    })
    .toBuffer()
  await save("home", [
    { input: await backdrop(), top: 0, left: 0 },
    {
      input: mark.data,
      top: 48,
      left: W - mark.info.width - 56,
    },
    { input: cropped, top: lineTop, left: 48 },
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

/** The blossom centred on a square, `padding` as a fraction of the side. */
async function square(size, padding, background) {
  const inner = Math.round(size * (1 - padding * 2))
  const mark = await sharp(MARK)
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
