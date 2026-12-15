// Builds every favicon from the logo mark (public/inane-mark.svg):
//   public/favicon.svg         square SVG, linked from every page
//   public/inane-favicon.svg   same, at the old URL so stale references get the new mark
//   public/favicon.ico         16, 32 and 48 px PNGs, for browsers and tools that ask for /favicon.ico
//   public/apple-touch-icon.png  180 px on the dark surface (iOS fills transparency with black)
// and the app pages' own favicons, from their icons:
//   public/icons/favicon-{cherry,fuji,spin-to-lose}.png  64 px
//
//   node scripts/build-icons.mjs
import { readFile, writeFile } from "node:fs/promises"
import sharp from "sharp"

const mark = await readFile("public/inane-mark.svg", "utf8")
const match = mark.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)
if (!match) throw new Error("inane-mark.svg needs a viewBox starting at 0 0")
const [w, h] = [Number(match[1]), Number(match[2])]
const side = Math.max(w, h)
const square = mark
  .replace(
    /viewBox="[^"]*"/,
    `viewBox="${(w - side) / 2} ${(h - side) / 2} ${side} ${side}"`
  )
  .replace(/width="[^"]*" height="[^"]*"/, `width="${side}" height="${side}"`)

await writeFile("public/favicon.svg", square)
await writeFile("public/inane-favicon.svg", square)

const png = (size, background) =>
  sharp(Buffer.from(square), { density: 72 * Math.ceil(size / 32) * 4 })
    .resize(size, size, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .flatten(background ? { background } : false)
    .png()
    .toBuffer()

// An ICO file is a small directory followed by PNG images.
const sizes = [16, 32, 48]
const images = await Promise.all(sizes.map((size) => png(size)))
const header = Buffer.alloc(6 + 16 * sizes.length)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(sizes.length, 4)
let offset = header.length
sizes.forEach((size, i) => {
  const at = 6 + 16 * i
  header.writeUInt8(size, at)
  header.writeUInt8(size, at + 1)
  header.writeUInt16LE(1, at + 4)
  header.writeUInt16LE(32, at + 6)
  header.writeUInt32LE(images[i].length, at + 8)
  header.writeUInt32LE(offset, at + 12)
  offset += images[i].length
})
await writeFile("public/favicon.ico", Buffer.concat([header, ...images]))

// Padded so the blossom sits inside iOS's rounded mask.
const touch = await sharp(Buffer.from(square), { density: 300 })
  .resize(132, 132)
  .extend({ top: 24, bottom: 24, left: 24, right: 24, background: "#050505" })
  .flatten({ background: "#050505" })
  .png()
  .toBuffer()
await writeFile("public/apple-touch-icon.png", touch)

// The pages with an icon of their own show it as their favicon.
for (const [name, source] of [
  ["cherry", "public/icons/cherry.png"],
  ["fuji", "public/icons/fuji.png"],
  ["spin-to-lose", "public/icons/spin-to-lose.webp"],
]) {
  await sharp(source)
    .resize(64, 64)
    .png({ compressionLevel: 9 })
    .toFile(`public/icons/favicon-${name}.png`)
}

console.log(
  "favicon.svg, inane-favicon.svg, favicon.ico, apple-touch-icon.png, icons/favicon-*.png"
)
