// Imports Fuji's icon and screenshots from its repository (a sibling checkout at
// ../fuji, or the path given) into the sizes the site serves:
//   public/icons/fuji.png, fuji.webp      the app icon, 512 px
//   public/fuji-light.webp, fuji-dark.webp  the library, for the home view and page
//   public/features/fuji-*.webp           1200 × 750 crops for the features section
//
//   node scripts/import-fuji.mjs [path/to/fuji]
//
// Fuji's screenshots are 2996 × 1964 window captures with no shadow margin; the
// feature crops keep the full width and trim the bottom to 16:10.
import { mkdir, stat } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const repo = path.resolve(process.argv[2] ?? "../fuji")
const shots = path.join(repo, "docs", "screenshots")
const kb = async (file) => `${Math.round((await stat(file)).size / 1024)} KB`

await mkdir("public/features", { recursive: true })

const icon = sharp(path.join(repo, "crates/fuji/assets/icon.png")).resize(512, 512)
await icon.clone().png({ compressionLevel: 9 }).toFile("public/icons/fuji.png")
await icon
  .clone()
  .webp({ quality: 90, alphaQuality: 100, effort: 6 })
  .toFile("public/icons/fuji.webp")
console.log(`public/icons/fuji.webp  ${await kb("public/icons/fuji.webp")}`)

for (const theme of ["light", "dark"]) {
  const out = `public/fuji-${theme}.webp`
  await sharp(path.join(shots, `library-${theme}.webp`))
    .resize({ width: 2400 })
    .webp({ quality: 82, effort: 6 })
    .toFile(out)
  console.log(`${out}  ${await kb(out)}`)
}

// Only screens captured in both themes, so every crop follows the site's theme.
const crops = [
  ["library-light", "fuji-library-light"],
  ["library-dark", "fuji-library-dark"],
  ["collections-light", "fuji-collections-light"],
  ["collections-dark", "fuji-collections-dark"],
]
for (const [source, name] of crops) {
  const out = `public/features/${name}.webp`
  await sharp(path.join(shots, `${source}.webp`))
    .extract({ left: 0, top: 0, width: 2996, height: Math.round(2996 / 1.6) })
    .resize(1200, 750)
    .webp({ quality: 82, effort: 6 })
    .toFile(out)
  console.log(`${out}  ${await kb(out)}`)
}
