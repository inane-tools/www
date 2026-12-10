import sharp from "sharp"

/**
 * Repaints the outermost line of a window capture in `rgb`: every visible pixel
 * that is itself partly transparent or sits beside (up, down, left or right) a
 * partly transparent pixel or the image edge. Alpha is untouched.
 */
export async function flatEdge(file, rgb) {
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  const alpha = (x, y) =>
    x < 0 || y < 0 || x >= w || y >= h ? 0 : data[(y * w + x) * 4 + 3]
  const out = Buffer.from(data)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = alpha(x, y)
      if (a === 0) continue
      const edge =
        a < 255 ||
        alpha(x - 1, y) < 255 ||
        alpha(x + 1, y) < 255 ||
        alpha(x, y - 1) < 255 ||
        alpha(x, y + 1) < 255
      if (!edge) continue
      const i = (y * w + x) * 4
      out[i] = rgb[0]
      out[i + 1] = rgb[1]
      out[i + 2] = rgb[2]
    }
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } })
}
