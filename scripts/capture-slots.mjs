// Captures Spin to lose's slot machine (cabinet and lever) on a transparent
// background, at 2×, in the dark theme, for its share card:
//   scripts/assets/spin-to-lose-slots.png
//
//   npm run dev          (in another terminal)
//   node scripts/capture-slots.mjs [http://localhost:5173]
//
// Drives a headless Chrome (or Edge) over the DevTools protocol, so nothing
// extra needs installing. Set CHROME to the browser's path if it isn't found.
import { spawn } from "node:child_process"
import { existsSync } from "node:fs"
import { mkdtemp, rm, writeFile } from "node:fs/promises"
import os from "node:os"
import path from "node:path"

const BASE = process.argv[2] ?? "http://localhost:5173"
const OUT = "scripts/assets/spin-to-lose-slots.png"
const PORT = 9333
const PAD = 48 // room for the cabinet's shadow

const browser = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((file) => file && existsSync(file))
if (!browser) throw new Error("No Chrome found; set CHROME to its path")

const profile = await mkdtemp(path.join(os.tmpdir(), "capture-slots-"))
const chrome = spawn(
  browser,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    "--hide-scrollbars",
    "--mute-audio",
    "about:blank",
  ],
  { stdio: "ignore" }
)

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
try {
  // Wait for the DevTools endpoint, then attach to the page.
  let target
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200)
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()
      target = list.find((t) => t.type === "page")
    } catch {}
  }
  if (!target) throw new Error("Chrome didn't start")

  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve) => ws.addEventListener("open", resolve))
  let id = 0
  const pending = new Map()
  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data)
    const call = pending.get(message.id)
    if (!call) return
    pending.delete(message.id)
    if (message.error) call.reject(new Error(message.error.message))
    else call.resolve(message.result)
  })
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      pending.set(++id, { resolve, reject })
      ws.send(JSON.stringify({ id, method, params }))
    })
  const evaluate = async (expression) =>
    (
      await send("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
      })
    ).result.value

  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 800,
    deviceScaleFactor: 2,
    mobile: false,
  })
  await send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-color-scheme", value: "dark" },
      { name: "prefers-reduced-motion", value: "reduce" },
    ],
  })
  await send("Emulation.setDefaultBackgroundColorOverride", {
    color: { r: 0, g: 0, b: 0, a: 0 },
  })
  await send("Page.enable")
  await send("Page.navigate", { url: `${BASE}/spin-to-lose` })
  await evaluate(`new Promise((resolve) => {
    const ready = () => document.querySelector(".slots") && document.fonts.status === "loaded"
    const check = () => (ready() ? resolve() : setTimeout(check, 100))
    check()
  })`)
  // Only the machine: everything else hidden, the page see-through.
  await evaluate(`(() => {
    const style = document.createElement("style")
    style.textContent = \`
      html, body { background: transparent !important; }
      body::after, .site-frame::before, .site-frame::after { display: none !important; }
      body * { visibility: hidden !important; }
      .slots, .slots * { visibility: visible !important; }
      .slot-mute, .slot-mute * { visibility: hidden !important; }
    \`
    document.head.append(style)
  })()`)
  await sleep(800)
  const rect = await evaluate(`(() => {
    const r = document.querySelector(".slots").getBoundingClientRect()
    return { x: r.x, y: r.y, width: r.width, height: r.height }
  })()`)
  const shot = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false,
    clip: {
      x: rect.x - PAD,
      y: rect.y - PAD,
      width: rect.width + PAD * 2,
      height: rect.height + PAD * 2,
      scale: 1,
    },
  })
  await writeFile(OUT, Buffer.from(shot.data, "base64"))
  console.log(`${OUT}  ${Math.round(rect.width)}×${Math.round(rect.height)} at 2×`)
  ws.close()
} finally {
  chrome.kill()
  await sleep(300)
  await rm(profile, { recursive: true, force: true }).catch(() => {})
}
