// The About card's stickers: each app icon, and Cherry's dark and light
// screenshots, with a solid white edge round its own shape, like the one drawn into the blossom (inane-mark.webp), so the
// four look cut from the same sheet. Run `npm run stickers` after changing an
// icon or a sticker's size in home.tsx (STICKERS).
//
// The edge is the icon's silhouette grown by a true distance (a Euclidean
// distance transform), drawn at twice the size and scaled down so it's smooth.
import { existsSync } from "node:fs"
import sharp from "sharp"

const SIZE = 384 // each file's width, sticker and edge together (by default)
// The blossom's edge is 4.1% of its width, shown 8.2em wide: 0.336em. Each
// icon's edge is that many em at its own displayed width (w, in em).
const EDGE_EM = 0.041 * 8.2

const STICKERS = [
  { name: "cherry", src: "public/icons/cherry.png", w: 7.4 },
  { name: "fuji", src: "public/icons/fuji.png", w: 6.8 },
  { name: "mikan", src: "scripts/assets/mikan-icon.png", w: 7 },
  { name: "cherry-dark", src: "public/screenshot.webp", w: 14, size: 640 },
  { name: "cherry-light", src: "public/screenshot-light.webp", w: 14, size: 640 },
]

/** Squared distance to the nearest set cell, along one line (Felzenszwalb). */
function line(f, n) {
  const d = new Float64Array(n)
  const v = new Int32Array(n)
  const z = new Float64Array(n + 1)
  let k = 0
  v[0] = 0
  z[0] = -Infinity
  z[1] = Infinity
  for (let q = 1; q < n; q++) {
    let s
    for (;;) {
      s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k])
      if (s <= z[k]) k--
      else break
    }
    k++
    v[k] = q
    z[k] = s
    z[k + 1] = Infinity
  }
  k = 0
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++
    d[q] = (q - v[k]) ** 2 + f[v[k]]
  }
  return d
}

/** Distance from every pixel to the nearest one inside the shape. */
function distance(inside, w, h) {
  const BIG = 1e12
  const grid = new Float64Array(w * h)
  for (let i = 0; i < w * h; i++) grid[i] = inside[i] ? 0 : BIG
  const col = new Float64Array(h)
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) col[y] = grid[y * w + x]
    const d = line(col, h)
    for (let y = 0; y < h; y++) grid[y * w + x] = d[y]
  }
  const row = new Float64Array(w)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) row[x] = grid[y * w + x]
    const d = line(row, w)
    for (let x = 0; x < w; x++) grid[y * w + x] = Math.sqrt(d[x])
  }
  return grid
}

for (const { name, src, w, size = SIZE } of STICKERS) {
  // `npm run images` may have swapped an icon's PNG for its WebP.
  const file = existsSync(src) ? src : src.replace(/\.png$/, ".webp")
  const meta = await sharp(file).metadata()
  const bigW = size * 2
  const edge = Math.round((EDGE_EM / w) * bigW)
  const art = bigW - 2 * edge
  const artH = Math.round((art * meta.height) / meta.width)
  const bigH = artH + 2 * edge
  const icon = await sharp(file)
    .resize(art, artH, { fit: "fill" })
    .extend({
      top: edge,
      bottom: edge,
      left: edge,
      right: edge,
      background: "#0000",
    })
    .ensureAlpha()
    .raw()
    .toBuffer()
  const inside = new Uint8Array(bigW * bigH)
  for (let i = 0; i < bigW * bigH; i++) inside[i] = icon[i * 4 + 3] > 127
  const dist = distance(inside, bigW, bigH)
  const white = Buffer.alloc(bigW * bigH * 4)
  for (let i = 0; i < bigW * bigH; i++) {
    white.fill(255, i * 4, i * 4 + 3)
    // A pixel's worth of soft edge at the outline, for antialiasing.
    white[i * 4 + 3] = Math.round(
      255 * Math.min(1, Math.max(0, edge + 0.5 - dist[i])),
    )
  }
  const out = `public/stickers/${name}.webp`
  await sharp(white, { raw: { width: bigW, height: bigH, channels: 4 } })
    .composite([
      { input: icon, raw: { width: bigW, height: bigH, channels: 4 } },
    ])
    .png()
    .toBuffer()
    .then((png) =>
      sharp(png)
        .resize(size)
        .webp({ quality: 90, alphaQuality: 100 })
        .toFile(out),
    )
  console.log(out, `edge ${edge / 2}px of ${size}`)
}
