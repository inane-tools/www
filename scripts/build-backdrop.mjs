// Builds the home page backdrop with Lumen (https://github.com/matthewhamilton3141/lumen).
// A video (or, without one, a procedural field of soft lights) is dithered by Lumen's
// renderer in its LED look (round dots) and written as two standalone Lumen HTML
// players, one per theme: public/backdrop/dark.html, public/backdrop/light.html
//
//   node scripts/build-backdrop.mjs [path/to/lumen] [--video clip.mp4] [--start 0] [--seconds 20] [--pink] [--invert] [--name about]
//       [--palette cherry] [--brightness 0] [--contrast 30] [--gamma 1] [--pink-floor 0]
//
// With --name the players are written as <name>-dark.html and <name>-light.html,
// for a home section's own backdrop (see app/components/layout/lumen-backdrop.tsx).
// --palette swaps the logo pinks for an app's icon colours. --brightness,
// --contrast and --gamma tune the footage's tone before dithering (Lumen's own
// ranges; a gamma under 1 darkens the mid-tones, for bright skies). With --pink,
// --pink-floor keeps the rest of the footage faintly lit at that share of its
// brightness (0 to 1), so leaves and branches show around the blossoms or fruit.
//
// With --still <frame> it writes only that frame of the dark theme as a PNG, to
// scripts/assets/backdrop-still.png (or --out), for the social share images.
//
// Lumen defaults to ../lumen and needs its dependencies installed. Video decoding
// uses ffmpeg (on PATH, or set FFMPEG). The clip needs --seconds plus one second
// from --start; it is cropped to fill, and its last
// second crossfades into its first so the loop has no visible cut. Brightness picks
// the dot colour, from the page surface to the logo pink; --invert swaps that, for
// footage where the subject is darker than its background. --pink lights cells by
// pinkness instead of brightness, for blossoms against a bright sky.
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { spawnSync } from "node:child_process"

const args = process.argv.slice(2)
const option = (name) => {
  const i = args.indexOf(name)
  return i < 0 ? undefined : args.splice(i, 2)[1]
}
const video = option("--video")
const still = option("--still")
const stillOut = option("--out") ?? path.join("scripts", "assets", "backdrop-still.png")
const name = option("--name")
const paletteName = option("--palette") ?? "inane"
const pinkFloor = Number(option("--pink-floor") ?? 0)
const tone = {
  brightness: Number(option("--brightness") ?? 0),
  contrast: Number(option("--contrast") ?? 30),
  gamma: Number(option("--gamma") ?? 1),
}
const start = Number(option("--start") ?? 0)
const seconds = Number(option("--seconds") ?? 20)
const pinkAt = args.indexOf("--pink")
const pink = pinkAt >= 0
if (pink) args.splice(pinkAt, 1)
const invertAt = args.indexOf("--invert")
const invert = invertAt >= 0
if (invert) args.splice(invertAt, 1)
const lumen = path.resolve(args[0] ?? "../lumen")
const load = (file) => import(pathToFileURL(path.join(lumen, "src", file)).href)
const { makeRenderer } = await load("render.js")
const { htmlWriter } = await load("encode.js")
const { hexToRgb } = await load("dither.js")

// Cells across and down, pixels per cell, frames per second and loop length.
const W = 256
const H = 144
const SCALE = 10
const FPS = 12
const SECONDS = seconds
const FRAMES = FPS * SECONDS

// Lights: x, y, radius (fractions of the width), strength and three integer
// cycle counts per loop (x drift, y drift, pulse) with a phase.
const LIGHTS = [
  [0.78, 0.3, 0.42, 1.0, 1, 1, 2, 0.0],
  [0.62, 0.78, 0.34, 0.75, 1, 2, 1, 1.9],
  [0.95, 0.68, 0.3, 0.7, 2, 1, 1, 3.4],
  [0.4, 0.15, 0.24, 0.45, 1, 1, 3, 4.6],
  [0.15, 0.85, 0.22, 0.35, 2, 1, 2, 2.2],
]

// Each palette runs from the page surface (no light) to its brightest accent. The
// dark themes keep most of the page near-black so the tiles stay readable.
const PALETTES = {
  // The logo pink.
  inane: {
    dark: ["#050505", "#2a0b1f", "#7a2457", "#ff78c7", "#ffd1ec"],
    light: ["#f4f4f5", "#fbe3f1", "#ffbfe3", "#ff78c7", "#d93f8f"],
  },
  // Cherry's icon: a rose disc, from wine red to its pale pink highlight.
  cherry: {
    dark: ["#050505", "#2c0b14", "#7c2338", "#d6687f", "#f3b8c2"],
    light: ["#f4f4f5", "#f8e2e7", "#f0b9c5", "#d6687f", "#9e2540"],
  },
  // Fuji's icon: violet in the shadows through blue and teal to green.
  fuji: {
    dark: ["#050505", "#1f1036", "#4a2a86", "#2f8a86", "#9fd8a6"],
    light: ["#f4f4f5", "#e7e0f4", "#c4b6ea", "#4fa6a0", "#3c7a3f"],
  },
}
const THEMES = PALETTES[paletteName]
if (!THEMES) throw new Error(`Unknown --palette ${paletteName}`)

// Lumen's LED look, dithering light intensity as a grey ramp with the given tone.
const rendererOptions = (colors) => ({
  look: "led",
  mode: "mono",
  ink: [0, 0, 0],
  paper: [255, 255, 255],
  levels: colors.length,
  algorithm: "bayer8",
  strength: 1,
  ...tone,
  threshold: 128,
  serpentine: true,
  invert,
  bg: hexToRgb(colors[0]),
  glow: 0,
  twinkle: 0,
})

function drawField(frame, rgba) {
  const t = (frame / FRAMES) * Math.PI * 2
  const lights = LIGHTS.map(([x, y, r, a, cx, cy, cp, ph]) => [
    (x + 0.12 * Math.sin(t * cx + ph)) * W,
    (y + 0.14 * Math.cos(t * cy + ph * 1.3)) * H,
    r * W * (0.85 + 0.15 * Math.sin(t * cp + ph)),
    a,
  ])
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let v = 0
      for (const [lx, ly, lr, a] of lights) {
        const d2 = ((x - lx) ** 2 + (y - ly) ** 2) / (lr * lr)
        v += a * Math.exp(-d2 * 3)
      }
      // A soft screen blend so overlapping lights saturate instead of clipping.
      const g = Math.round(255 * (1 - Math.exp(-v * 0.75)))
      const i = (y * W + x) * 4
      rgba[i] = rgba[i + 1] = rgba[i + 2] = g
      rgba[i + 3] = 255
    }
  }
  return rgba
}

// Decodes the clip to W×H RGBA frames at FPS, cropped to fill. The last second is
// blended into the first so the loop wraps smoothly.
function videoFrames() {
  const ffmpeg = process.env.FFMPEG ?? "ffmpeg"
  const fade = FPS
  const total = FRAMES + fade
  const out = spawnSync(
    ffmpeg,
    [
      "-v",
      "error",
      "-ss",
      String(start),
      "-i",
      video,
      "-vf",
      `fps=${FPS},scale=${W}:${H}:force_original_aspect_ratio=increase:flags=area,crop=${W}:${H}`,
      "-frames:v",
      String(total),
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgba",
      "-",
    ],
    { maxBuffer: W * H * 4 * total + 1024 }
  )
  if (out.status !== 0) throw new Error(`ffmpeg failed: ${out.stderr}`)
  const size = W * H * 4
  const count = Math.floor(out.stdout.length / size)
  if (count < total)
    throw new Error(`Clip too short: need ${total / FPS}s from --start`)
  const frames = []
  for (let f = 0; f < FRAMES; f++) {
    const frame = new Uint8ClampedArray(
      out.stdout.subarray(f * size, (f + 1) * size)
    )
    // Frames in the first second take a share of the matching frame after the end.
    if (f < fade) {
      const tail = out.stdout.subarray(
        (FRAMES + f) * size,
        (FRAMES + f + 1) * size
      )
      const a = (f + 1) / (fade + 1)
      for (let i = 0; i < size; i++) frame[i] = frame[i] * a + tail[i] * (1 - a)
    }
    if (pink) toPinkness(frame)
    frames.push(frame)
  }
  return frames
}

// --pink: pinkness (red above the larger of green and blue) says where the blossoms
// are, so sky, leaves and branches stay dark; inside them, the footage's own light
// and shade set the tone, so petals keep their folds and highlights.
function toPinkness(rgba) {
  for (let i = 0; i < rgba.length; i += 4) {
    const [r, g, b] = [rgba[i], rgba[i + 1], rgba[i + 2]]
    const pinkness = (r - Math.max(g, b)) / 255
    const mask = Math.min(1, Math.max(0, (pinkness - 0.06) * 6))
    const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
    const shade = Math.min(1, Math.max(0, (luma - 0.4) / 0.42))
    const v = Math.max(255 * mask * (0.42 + 0.58 * shade), 255 * luma * pinkFloor)
    rgba[i] = rgba[i + 1] = rgba[i + 2] = v
  }
}

const frames = video ? videoFrames() : null

async function build(theme, colors) {
  // Dither the light intensity as a grey ramp, then recolour by index: index 0 is
  // "no light" (the page surface) and the last index the brightest accent.
  const ren = makeRenderer(W, H, SCALE, rendererOptions(colors))
  ren.cellPal.splice(0, ren.cellPal.length, ...colors.map(hexToRgb))
  const writer = htmlWriter(ren, W, H)
  const rgba = new Uint8ClampedArray(W * H * 4)
  for (let f = 0; f < FRAMES; f++)
    writer.add(frames ? frames[f] : drawField(f, rgba))
  const html = await writer.finish({
    fps: FPS,
    loop: true,
    title: "inane backdrop",
    embed: "page",
    fit: "cover",
  })
  const file = path.join(
    "public",
    "backdrop",
    `${name ? `${name}-` : ""}${theme}.html`
  )
  await writeFile(file, html)
  console.log(`${file}  ${(html.length / 1024).toFixed(0)} KB`)
}

if (still !== undefined) {
  // One frame of the dark theme, at full size (W·SCALE × H·SCALE).
  const { default: sharp } = await import("sharp")
  const colors = THEMES.dark
  const ren = makeRenderer(W, H, SCALE, rendererOptions(colors))
  ren.cellPal.splice(0, ren.cellPal.length, ...colors.map(hexToRgb))
  // The output palette (cells, then background) is copied when the renderer is
  // made; recolour it too, as the HTML player does with the cell palette.
  ren.pal.splice(0, ren.pal.length, ...colors.map(hexToRgb), hexToRgb(colors[0]))
  const f = Number(still)
  ren.run(frames ? frames[f] : drawField(f, new Uint8ClampedArray(W * H * 4)))
  const rgba = ren.paint(new Uint8ClampedArray(ren.W * ren.H * 4))
  await mkdir(path.dirname(stillOut), { recursive: true })
  await sharp(Buffer.from(rgba.buffer), { raw: { width: ren.W, height: ren.H, channels: 4 } })
    .png({ compressionLevel: 9, palette: true })
    .toFile(stillOut)
  console.log(`${stillOut}  frame ${f}`)
} else {
  await mkdir(path.join("public", "backdrop"), { recursive: true })
  for (const [theme, colors] of Object.entries(THEMES)) await build(theme, colors)
}
