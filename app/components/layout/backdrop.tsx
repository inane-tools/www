import { useEffect, useRef, useState } from "react"

// The page backdrop: a looping clip of cherry blossom against the sky
// (public/backdrop/blossom.mp4, see README), redrawn as a matrix of flat tiles,
// each stamped with its lightness (00–99). Tiles grow and shrink at their own
// pace as the footage moves, so the matrix cascades rather than cuts. The sky
// is snapped to a few tones of one blue; everything else keeps its colour.
//
// app.css prints it as ink on the paper (glowing in the dark). It fades out for
// the apps and Spin to lose and is dropped once gone. Under reduced motion it
// holds the clip's first frame.

const SRC = "/backdrop/blossom.mp4"
const CELL = 16 // tile size in CSS pixels
const GAP = 1.5
const LEVELS = 7 // colour steps per channel
const FPS = 30
const SAMPLE_FPS = 24 // the clip's own frame rate
const SURFACE = "rgb(5 5 5)" // a tile before its first colour

// Sky tiles are drawn in these shares of the frame's mean sky colour, by how
// light each is, so the sky reads as one blue with a little shading.
const SKY_TONES = [0.84, 1, 1.14]
const isSky = (r: number, g: number, b: number) => b > r + 8 && b >= g

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

export function Backdrop({ shown }: { shown: boolean }) {
  // Gone once the fade-out has finished; nothing is loaded or played then.
  const [gone, setGone] = useState(!shown)
  useEffect(() => {
    if (shown) {
      setGone(false)
      return
    }
    const timer = setTimeout(() => setGone(true), FADE_MS + 50)
    return () => clearTimeout(timer)
  }, [shown])

  return (
    <div
      className="site-backdrop"
      aria-hidden="true"
      data-hidden={shown ? undefined : ""}
    >
      {!gone && <Tiles />}
    </div>
  )
}

// Matches --colour-fade in app.css.
const FADE_MS = 900

function Tiles() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const sampler = document.createElement("canvas")
    const sctx = sampler.getContext("2d", { willReadFrequently: true })
    if (!sctx) return
    // Halving steps, so a large downscale averages every pixel rather than
    // skipping most of them.
    const steps = [0, 1, 2, 3, 4].map(() => {
      const c = document.createElement("canvas")
      return { c, g: c.getContext("2d")! }
    })

    const clip = document.createElement("video")
    clip.muted = true
    clip.loop = true
    clip.playsInline = true
    clip.preload = "auto"
    clip.src = SRC

    let width = 0
    let height = 0
    let dpr = 1
    let cols = 0
    let rows = 0
    let progress = new Float32Array(0)
    let speed = new Float32Array(0)
    let flicker = new Float32Array(0)
    let colour: string[] = []
    let value = new Uint8Array(0)
    let level = new Float32Array(0) // tile size, 0–1
    let sky: [number, number, number] | null = null // eased mean sky colour
    let raf = 0
    let last = performance.now()
    let lastSample = 0
    let lastDraw = 0

    const layout = () => {
      const box = canvas.getBoundingClientRect()
      width = box.width || window.innerWidth
      height = box.height || window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      cols = Math.ceil(width / CELL)
      rows = Math.ceil(height / CELL)
      const n = cols * rows
      progress = new Float32Array(n)
      speed = Float32Array.from({ length: n }, () => 3 + Math.random() * 9)
      flicker = new Float32Array(n)
      colour = new Array(n).fill(SURFACE)
      value = new Uint8Array(n)
      level = new Float32Array(n)
      sampler.width = cols
      sampler.height = rows
    }

    // One averaged pixel per tile, the clip fitted to cover the viewport.
    const sample = () => {
      if (clip.readyState < 2 || !clip.videoWidth) return false
      const scale = Math.max(width / clip.videoWidth, height / clip.videoHeight)
      const w = (clip.videoWidth * scale) / CELL
      const h = (clip.videoHeight * scale) / CELL
      let from: CanvasImageSource = clip
      let fw = clip.videoWidth
      let fh = clip.videoHeight
      for (const step of steps) {
        if (fw / 2 < w * 2) break
        const nw = Math.round(fw / 2)
        const nh = Math.round(fh / 2)
        if (step.c.width !== nw || step.c.height !== nh) {
          step.c.width = nw
          step.c.height = nh
        }
        step.g.drawImage(from, 0, 0, nw, nh)
        from = step.c
        fw = nw
        fh = nh
      }
      sctx.clearRect(0, 0, cols, rows)
      sctx.drawImage(from, (cols - w) / 2, (rows - h) / 2, w, h)
      const data = sctx.getImageData(0, 0, cols, rows).data
      const n = cols * rows

      // The frame's mean sky colour, eased so the sky doesn't pulse.
      let sr = 0
      let sg = 0
      let sb = 0
      let sn = 0
      for (let i = 0; i < n; i++) {
        const r = data[i * 4]
        const g = data[i * 4 + 1]
        const b = data[i * 4 + 2]
        if (!isSky(r, g, b)) continue
        sr += r
        sg += g
        sb += b
        sn++
      }
      if (sn) {
        const mean: [number, number, number] = [sr / sn, sg / sn, sb / sn]
        sky = sky
          ? (sky.map((v, k) => v + (mean[k] - v) * 0.1) as typeof mean)
          : mean
      }
      const skyLuma = sky
        ? (0.2126 * sky[0] + 0.7152 * sky[1] + 0.0722 * sky[2]) / 255
        : 1

      const stepSize = 255 / (LEVELS - 1)
      const q = (v: number) =>
        Math.round(Math.round(Math.min(255, v) / stepSize) * stepSize)
      for (let i = 0; i < n; i++) {
        const r = data[i * 4]
        const g = data[i * 4 + 1]
        const b = data[i * 4 + 2]
        const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
        value[i] = Math.round(luma * 99)
        level[i] = 0.55 + 0.45 * luma
        if (sky && isSky(r, g, b)) {
          const t = luma / skyLuma
          const tone = SKY_TONES[t < 0.92 ? 0 : t < 1.08 ? 1 : 2]
          const [kr, kg, kb] = sky.map((v) => Math.round(Math.min(255, v * tone)))
          colour[i] = `rgb(${kr} ${kg} ${kb})`
        } else {
          colour[i] = `rgb(${q(r)} ${q(g)} ${q(b)})`
        }
      }
      return true
    }

    const draw = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (now - lastSample > 1000 / SAMPLE_FPS && sample()) lastSample = now

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Clear between the tiles: the paper shows through, in either theme.
      ctx.clearRect(0, 0, width, height)
      ctx.font = `500 ${CELL * 0.42}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      const size = CELL - GAP

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          const target = level[i]
          progress[i] = reduced
            ? target
            : progress[i] + (target - progress[i]) * (1 - Math.exp(-dt * speed[i]))
          if (progress[i] < 0.02) continue
          const p = easeOut(progress[i])
          const s = size * p
          const cx = x * CELL + CELL / 2
          const cy = y * CELL + CELL / 2
          ctx.fillStyle = colour[i]
          ctx.fillRect(cx - s / 2, cy - s / 2, s, s)
          if (level[i] > 0.85 && p > 0.85) {
            if (!reduced && Math.random() < dt * 0.4) flicker[i] = 0.3
            flicker[i] = Math.max(0, flicker[i] - dt)
            const v = flicker[i] > 0 ? Math.floor(Math.random() * 100) : value[i]
            ctx.fillStyle =
              value[i] > 55 ? "rgb(5 5 5 / 0.7)" : "rgb(255 255 255 / 0.8)"
            ctx.fillText(String(v).padStart(2, "0"), cx, cy + 0.5)
          }
        }
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - lastDraw < 1000 / FPS - 2) return
      lastDraw = now
      draw(now)
    }

    // Plays only while the page is visible.
    const onVisibility = () => {
      if (reduced) return
      if (document.hidden) {
        cancelAnimationFrame(raf)
        raf = 0
        clip.pause()
      } else {
        void clip.play().catch(() => {})
        last = performance.now()
        if (!raf) raf = requestAnimationFrame(loop)
      }
    }

    // Reduced motion: the first frame, drawn once (and again on resize).
    const still = () => {
      lastSample = -Infinity
      draw(performance.now())
    }

    const onResize = () => {
      layout()
      if (reduced) still()
    }

    layout()
    window.addEventListener("resize", onResize)
    if (reduced) {
      clip.addEventListener("loadeddata", still)
    } else {
      document.addEventListener("visibilitychange", onVisibility)
      onVisibility()
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", onResize)
      document.removeEventListener("visibilitychange", onVisibility)
      clip.removeEventListener("loadeddata", still)
      clip.pause()
      clip.removeAttribute("src")
      clip.load()
    }
  }, [])

  return <canvas ref={canvasRef} />
}
