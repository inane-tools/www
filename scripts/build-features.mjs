// Builds the Cherry feature images on /cherry from the 2.4 window captures.
//
//   npm run features
//
// - cherry-themes.webp: the home window cut diagonally, dark on the left and
//   light on the right, from cherry_dark.png and cherry_light.png (repo root).
// - Crops of single features (CROPS below), from cherry_dark.png and the 2.4
//   captures in scripts/assets/cherry-2.4. A crop that reaches the window's
//   edge starts inside its 1px border, and the transparent rounded corner is
//   filled with the window's own colour there, so every crop is a clean
//   rectangle (the page draws its border).
//
// Each capture's translucent 1px window border is repainted flat first (see
// lib/flat-edge.mjs), so the shot looks the same on any machine.

import sharp from "sharp"
import { flatEdge } from "./lib/flat-edge.mjs"

const DARK_EDGE = [58, 53, 64]
const LIGHT_EDGE = [196, 190, 200]
const OUT = "public/features"
// Cherry 2.4 captures of single features (from the Cherry repo's
// "Claude outputs/screenshots-2.4/features"), in the same dark window style.
const SHOTS = "scripts/assets/cherry-2.4"

const webp = (image, file) =>
  image.webp({ quality: 85, alphaQuality: 100, effort: 6 }).toFile(file)

async function themes() {
  const dark = await (
    await flatEdge("cherry_dark.png", DARK_EDGE)
  )
    .png()
    .toBuffer()
  const light = await (
    await flatEdge("cherry_light.png", LIGHT_EDGE)
  )
    .png()
    .toBuffer()
  const { width: w, height: h } = await sharp(dark).metadata()
  // The cut runs from 60% across the top to 40% across the bottom; the light
  // half is laid over the dark one through this mask.
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <polygon points="${w * 0.6},0 ${w},0 ${w},${h} ${w * 0.4},${h}" fill="#fff"/>
    </svg>`
  )
  const lightHalf = await sharp(light)
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer()
  await webp(
    sharp(dark).composite([{ input: lightHalf }]),
    `${OUT}/cherry-themes.webp`
  )
  console.log(`${OUT}/cherry-themes.webp  ${w}×${h}`)
}

/** [source, output, left, top, width, height, corner fill] */
const CROPS = [
  // The queue sidebar's Song tab (art, title, credits) beside the library.
  ["cherry_dark.png", "cherry-sidebar.webp", 760, 1, 928, 820, [23, 16, 24]],
  // The Library page: header, sort and new buttons, and the 4 × 2 grid.
  [
    `${SHOTS}/library-panel.png`,
    "cherry-library.webp",
    79,
    66,
    1165,
    830,
    [14, 10, 14],
  ],
  // The big player on the Lyrics tab: the whole window inside its border.
  [
    `${SHOTS}/player-lyrics.png`,
    "cherry-player.webp",
    1,
    1,
    1687,
    1095,
    [25, 22, 26],
  ],
  // A music video with its synced lyrics as captions: the whole window.
  [
    `${SHOTS}/video-lyrics.png`,
    "cherry-video.webp",
    1,
    1,
    1687,
    1095,
    [25, 26, 27],
  ],
  // The search overlay with its chips and results, the library blurred behind.
  [
    `${SHOTS}/search.png`,
    "cherry-search.webp",
    376,
    124,
    938,
    848,
    [14, 10, 14],
  ],
]

async function crops() {
  for (const [file, out, left, top, width, height, fill] of CROPS) {
    const image = sharp(file)
      .extract({ left, top, width, height })
      .flatten({ background: { r: fill[0], g: fill[1], b: fill[2] } })
    await webp(image, `${OUT}/${out}`)
    console.log(`${OUT}/${out}  ${width}×${height}`)
  }
}

await themes()
await crops()
