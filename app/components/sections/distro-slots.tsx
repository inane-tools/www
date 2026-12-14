import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react"
import {
  BiRightArrowAlt,
  BiVolumeFull,
  BiVolumeMute,
  BiX,
} from "react-icons/bi"

import type { IconType } from "react-icons"

import { DoubloonIcon, TempleIcon } from "~/components/icons/rare-icons"
import { WindowsIcon } from "~/components/icons/windows-icon"
import { DISTROS, type Distro } from "~/data/distros"
import {
  isMuted,
  playJackpot,
  playLose,
  playPull,
  playSpin,
  playStop,
  playWin,
  setMuted,
} from "~/lib/slot-sounds"

// Reel rows are this tall (matches .slot-item in app.css); three show at once.
const ROW = 88
// Each reel spins a little longer than the one before, so they stop in turn.
const SPIN_MS = [1300, 1750, 2200]
// Random rows a reel passes before landing (each next reel adds more).
const BASE_ROWS = 24
const EXTRA_ROWS = 9
// How far the lever has to come down (0 to 1) for a drag to count as a pull,
// and how many pixels of drag take it all the way down.
const PULL_AT = 0.55
const PULL_PX = 110
// A distro whose brand colour is black tints the accent grey.
const NEUTRAL = "#9a9a9a"

// The one way to lose: very rarely, all three reels land on Windows. It never
// shows up as a reel passing by, so it's a surprise when it does. Its card is
// like any other (with a download link), but no confetti, and a sad trombone.
const WINDOWS: Distro = {
  name: "Windows",
  url: "https://massgrave.dev/",
  icon: WindowsIcon as IconType,
  color: "#0078D4",
}

// Just as rare: TempleOS, Terry A. Davis's 64-bit operating system. Not Linux,
// but it counts.
const TEMPLEOS: Distro = {
  name: "TempleOS",
  url: "https://templeos.org/Downloads/",
  icon: TempleIcon as IconType,
  color: "#5555FF",
}

// The jackpot: Pirate Shop Access, at the odds Epic gives for it in a
// Fortnite chest, shown with its token after a reveal of its own.
const PIRATE: Distro = {
  name: "Pirate Shop Access",
  url: "",
  icon: DoubloonIcon as IconType,
  logo: "/icons/pirate-token.webp",
  color: "#F5B700",
}

/**
 * The jackpot's reveal: the in-game Pirate Shop Access animation, cut from a
 * green-screen recording and keyed to a transparent WebM, played over the
 * popup with its sound (muted when the machine is). Safari can't show a WebM's
 * transparency, so it keeps just the gold reveal.
 */
const JACKPOT_VIDEO = "/rare/pirate-access.webm"

function canPlayJackpotVideo() {
  const ua = navigator.userAgent
  const safari = /Safari/.test(ua) && !/Chrome|Chromium|Android/.test(ua)
  return !safari && !matchMedia("(prefers-reduced-motion: reduce)").matches
}

function JackpotVideo({
  muted,
  onEnded,
}: {
  muted: boolean
  onEnded: () => void
}) {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = video.current
    if (!el) return
    el.muted = muted
    // If the browser won't start it with sound, play it silently.
    el.play().catch(() => {
      el.muted = true
      void el.play().catch(() => {})
    })
  }, [muted])
  return (
    <video
      ref={video}
      className="jackpot-video"
      src={JACKPOT_VIDEO}
      playsInline
      preload="auto"
      aria-hidden="true"
      onEnded={onEnded}
      onError={onEnded}
    />
  )
}

/** The rare results and the chance of each on a pull. */
export const RARE_ODDS = [
  { distro: PIRATE, odds: 1 / 137_500 },
  { distro: WINDOWS, odds: 1 / 250 },
  { distro: TEMPLEOS, odds: 1 / 250 },
]

/** What a pull lands on: now and then a rare result, otherwise a distro. */
const roll = (avoid?: Distro) => {
  let r = Math.random()
  for (const { distro, odds } of RARE_ODDS) {
    if (r < odds) return distro
    r -= odds
  }
  return pick(avoid)
}

const pick = (avoid?: Distro) => {
  let distro: Distro
  do distro = DISTROS[Math.floor(Math.random() * DISTROS.length)]
  while (distro === avoid && DISTROS.length > 1)
  return distro
}

/** A reel's strip: the rows now in view, random rows, then the row above the
 * winner, the winner and the row below. */
function strip(from: Distro[], winner: Distro, extra: number) {
  const rows = Array.from({ length: BASE_ROWS + extra }, () => pick())
  return [...from, ...rows, pick(winner), winner, pick(winner)]
}

// Before the first pull (and in the prerendered page): the same rows for everyone.
const START = [0, 1, 2].map((i) => [
  DISTROS[(i * 7) % DISTROS.length],
  DISTROS[(i * 7 + 11) % DISTROS.length],
  DISTROS[(i * 7 + 23) % DISTROS.length],
])

/** A distro's logo: its own file (a mask in its colour if it's one dark
 * shape), else its Simple Icons logo or Tux. */
function DistroLogo({
  distro,
  className,
}: {
  distro: Distro
  className?: string
}) {
  if (distro.logo && distro.mono)
    return (
      <span
        className={`distro-logo distro-logo-mono ${className ?? ""}`}
        style={{ "--logo": `url("${distro.logo}")` } as CSSProperties}
        aria-hidden="true"
      />
    )
  if (distro.logo)
    return (
      <img
        className={`distro-logo ${className ?? ""}`}
        src={distro.logo}
        alt=""
        decoding="async"
      />
    )
  const Icon = distro.icon
  return <Icon className={className} aria-hidden="true" />
}

/** A logo's colour, for CSS to read as --c. */
const tint = (distro: Distro) =>
  distro.color ? ({ "--c": distro.color } as CSSProperties) : undefined

const frame = () => document.querySelector<HTMLElement>(".site-frame")

const CONFETTI_MS = 3200

/**
 * A burst of confetti across the whole window: paper squares and strips in
 * the distro's colour, lighter and darker shades of it, and white, shot up
 * from below the middle, tumbling and fluttering down. Drawn on a canvas and
 * gone after a few seconds; nothing under reduced motion.
 */
function Confetti({ color }: { color: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext("2d")
    if (!el || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return
    const dpr = Math.min(devicePixelRatio, 2)
    const w = innerWidth
    const h = innerHeight
    el.width = w * dpr
    el.height = h * dpr
    ctx.scale(dpr, dpr)
    const colors = [
      color,
      `color-mix(in oklab, ${color} 55%, white)`,
      `color-mix(in oklab, ${color} 70%, black)`,
      "#ffffff",
      `color-mix(in oklab, ${color} 30%, #ffd84d)`,
    ]
    // Resolve the colour-mix() shades once, through the canvas.
    const fills = colors.map((c) => {
      ctx.fillStyle = "#000"
      ctx.fillStyle = c
      return ctx.fillStyle
    })
    const pieces = Array.from(
      {
        length: Math.round(Math.min(220, w / 5)),
      },
      () => {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9
        const speed = 9 + Math.random() * 13
        return {
          x: w / 2 + (Math.random() - 0.5) * w * 0.25,
          y: h * 0.62,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 6 + Math.random() * 7,
          strip: Math.random() < 0.4,
          spin: (Math.random() - 0.5) * 0.4,
          turn: Math.random() * Math.PI * 2,
          flutter: 0.08 + Math.random() * 0.12,
          fill: fills[Math.floor(Math.random() * fills.length)],
        }
      }
    )
    let raf = 0
    const start = performance.now()
    const draw = (now: number) => {
      const t = now - start
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = Math.min(1, Math.max(0, (CONFETTI_MS - t) / 600))
      for (const p of pieces) {
        p.vx *= 0.985
        p.vy = p.vy * 0.985 + 0.32
        p.x += p.vx + Math.sin(p.turn) * 0.6
        p.y += p.vy
        p.turn += p.spin + p.flutter
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.turn)
        // Turning over: the paper narrows as it flips edge-on.
        ctx.scale(1, Math.cos(p.turn * 1.7))
        ctx.fillStyle = p.fill
        if (p.strip)
          ctx.fillRect(-p.size / 5, -p.size, p.size / 2.5, p.size * 2)
        else ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size)
        ctx.restore()
      }
      if (t < CONFETTI_MS) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [color])
  return <canvas ref={canvas} className="win-confetti" aria-hidden="true" />
}

/**
 * A slot machine that picks your next Linux distro. Pull the lever (drag it
 * down, click it, or press it with the keyboard): the reels kick back, race,
 * and land one after another on the same distro (it always pays out). A
 * full-screen popup then shows it, with confetti and its download link, and
 * the page's accent takes on its colour. Once in a long while it lands on
 * Windows instead, and you lose: no confetti, just a sad trombone. Just as
 * rarely it's TempleOS, and very, very rarely the Pirate Shop Access jackpot. Under reduced motion the reels jump straight to the result.
 */
export function DistroSlots() {
  const [reels, setReels] = useState<Distro[][]>(START)
  const [winner, setWinner] = useState<Distro | null>(null)
  const [spinning, setSpinning] = useState(false)
  // The win popup, and a count so each win's confetti starts afresh.
  const [showWin, setShowWin] = useState(false)
  const [wins, setWins] = useState(0)
  // Whether this jackpot plays the in-game reveal (decided when it lands).
  const [jackpotVideo, setJackpotVideo] = useState(false)
  // The card waits for the reveal to finish, then fades in.
  const [cardWaiting, setCardWaiting] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  // Sound is on unless turned off here before (read after load: the
  // prerendered page can't know).
  const [muted, setMutedState] = useState(false)
  useEffect(() => setMutedState(isMuted()), [])
  // The lever: how far down it is (0 to 1), and whether it follows a pointer
  // (no transition), goes down on its own, or springs back up.
  const [pull, setPull] = useState(0)
  const [motion, setMotion] = useState<"drag" | "down" | "up">("up")
  const strips = useRef<(HTMLDivElement | null)[]>([])
  const drag = useRef<{ y: number; moved: boolean } | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const busy = useRef(false)

  const later = (fn: () => void, ms: number) =>
    timers.current.push(setTimeout(fn, ms))

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout)
      frame()?.style.removeProperty("--pulled")
      if (frame()) delete frame()!.dataset.pulled
    },
    []
  )

  // The pulled distro's colour becomes the accent while section 3 is in view.
  useEffect(() => {
    const el = frame()
    if (!el || !winner) return
    el.style.setProperty("--pulled", winner.color ?? NEUTRAL)
    el.dataset.pulled = ""
  }, [winner])

  const spin = () => {
    if (busy.current) return
    busy.current = true
    const next = roll(winner ?? undefined)
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    const fresh = reels.map((rows, i) => strip(rows, next, i * EXTRA_ROWS))
    setReels(fresh)
    setSpinning(true)
    setWinner(null)
    if (!reduced) playSpin(SPIN_MS[SPIN_MS.length - 1])
    // Once React has drawn the new strips: each ends with its winner in the
    // middle row. The reel kicks back a little, races, overshoots the payline
    // and settles back onto it, blurred while it's fast.
    requestAnimationFrame(() => {
      const landed = fresh.map((rows, i) => {
        const el = strips.current[i]
        const end = -(rows.length - 3) * ROW
        if (!el) return Promise.resolve()
        el.style.transform = `translateY(${end}px)`
        if (reduced) return Promise.resolve()
        const ms = SPIN_MS[i]
        el.animate(
          [
            {
              transform: "translateY(0)",
              easing: "cubic-bezier(0.3, 0, 0.6, 1)",
            },
            {
              transform: "translateY(16px)",
              offset: 0.06,
              easing: "cubic-bezier(0.5, 0, 0.25, 1)",
            },
            {
              transform: `translateY(${end - 20}px)`,
              offset: 0.86,
              easing: "cubic-bezier(0.3, 0, 0.4, 1)",
            },
            {
              transform: `translateY(${end + 5}px)`,
              offset: 0.94,
              easing: "ease-in-out",
            },
            { transform: `translateY(${end}px)` },
          ],
          { duration: ms }
        )
        el.animate(
          [
            { filter: "blur(0)" },
            { filter: "blur(0)", offset: 0.06 },
            { filter: "blur(2.5px)", offset: 0.2 },
            { filter: "blur(1.5px)", offset: 0.6 },
            { filter: "blur(0)", offset: 0.84 },
            { filter: "blur(0)" },
          ],
          { duration: ms }
        )
        // Each reel thunks as it lands.
        return new Promise<void>((resolve) =>
          later(() => {
            playStop(i)
            el.parentElement?.animate(
              [
                { transform: "translateY(0)" },
                { transform: "translateY(3px)", offset: 0.3 },
                { transform: "translateY(0)" },
              ],
              { duration: 240, easing: "ease-out" }
            )
            resolve()
          }, ms - 90)
        )
      })
      Promise.all(landed).then(() =>
        later(
          () => {
            // Trim each strip to the three rows in view, so the next pull
            // starts from what's showing.
            setReels(fresh.map((rows) => rows.slice(-3)))
            strips.current.forEach((el) => el && (el.style.transform = ""))
            setWinner(next)
            setSpinning(false)
            setWins((n) => n + 1)
            setShowWin(true)
            if (next === WINDOWS) playLose()
            else if (next === PIRATE) {
              const video = canPlayJackpotVideo()
              setJackpotVideo(video)
              setCardWaiting(video)
              if (!video) playJackpot()
            } else playWin()
            busy.current = false
          },
          reduced ? 0 : 100
        )
      )
    })
  }

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (showWin && !el.open) el.showModal()
    if (!showWin && el.open) el.close()
  }, [showWin])

  // A click or a key: the lever goes down on its own, then springs back.
  const autoPull = () => {
    if (busy.current) return
    playPull()
    setMotion("down")
    setPull(1)
    later(() => {
      spin()
      setMotion("up")
      setPull(0)
    }, 180)
  }

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (busy.current || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { y: event.clientY, moved: false }
    setMotion("drag")
  }
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const start = drag.current
    if (!start) return
    const dy = event.clientY - start.y
    if (Math.abs(dy) > 4) start.moved = true
    setPull(Math.min(1, Math.max(0, dy / PULL_PX)))
  }
  const onPointerUp = () => {
    const start = drag.current
    drag.current = null
    if (!start) return
    setMotion("up")
    if (!start.moved) return autoPull()
    if (pull >= PULL_AT) {
      playPull()
      spin()
    }
    setPull(0)
  }

  return (
    <div
      className="slots"
      data-spinning={spinning || undefined}
      data-won={winner ? "" : undefined}
      style={winner ? tint(winner) : undefined}
    >
      <div className="slot-machine">
        <div className="slot-window" aria-hidden="true">
          {reels.map((rows, i) => (
            <div key={i} className="slot-reel">
              <div
                className="slot-strip"
                ref={(el) => {
                  strips.current[i] = el
                }}
              >
                {rows.map((distro, j) => (
                  <div key={j} className="slot-item" style={tint(distro)}>
                    <DistroLogo distro={distro} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <button
        type="button"
        className="slot-lever"
        aria-label={winner ? "Pull the lever again" : "Pull the lever"}
        disabled={spinning}
        data-motion={motion}
        style={{ "--pull": pull } as CSSProperties}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={(event) => {
          // Pointer pulls are handled above; this is the keyboard.
          if (event.detail === 0) autoPull()
        }}
      >
        <span className="slot-lever-rod" aria-hidden="true" />
        <span className="slot-lever-hub" aria-hidden="true" />
        <span className="slot-lever-shadow" aria-hidden="true" />
        <span className="slot-lever-knob" aria-hidden="true" />
      </button>
      <button
        type="button"
        className="slot-mute"
        aria-label={muted ? "Turn sound on" : "Turn sound off"}
        aria-pressed={muted}
        onClick={() => {
          setMuted(!muted)
          setMutedState(!muted)
        }}
      >
        {muted ? (
          <BiVolumeMute aria-hidden="true" />
        ) : (
          <BiVolumeFull aria-hidden="true" />
        )}
      </button>
      <dialog
        ref={dialog}
        className="win"
        data-reveal={winner === PIRATE && cardWaiting ? "" : undefined}
        aria-labelledby="win-name"
        style={winner ? tint(winner) : undefined}
        onClose={() => setShowWin(false)}
        onClick={(event) => {
          // A click on the backdrop (the dialog itself, outside the card) closes.
          if (event.target === event.currentTarget) setShowWin(false)
        }}
      >
        {winner && showWin && (
          <>
            {winner === PIRATE && !jackpotVideo && (
              <div className="jackpot-rays" aria-hidden="true" />
            )}
            {winner === PIRATE && jackpotVideo && cardWaiting && (
              <JackpotVideo
                key={`video-${wins}`}
                muted={muted}
                onEnded={() => setCardWaiting(false)}
              />
            )}
            {winner !== WINDOWS && winner !== PIRATE && (
              <Confetti
                key={`confetti-${wins}`}
                color={winner.color ?? NEUTRAL}
              />
            )}
            <div
              className="win-card"
              data-waiting={winner === PIRATE && cardWaiting ? "" : undefined}
            >
              <button
                type="button"
                className="win-close"
                aria-label="Close"
                onClick={() => setShowWin(false)}
              >
                <BiX aria-hidden="true" />
              </button>
              <DistroLogo distro={winner} className="win-logo" />
              <p className="win-kicker">
                {winner === PIRATE ? "You found" : "Your next distro is"}
              </p>
              <h3
                id="win-name"
                className="win-name"
                data-gold={winner === PIRATE ? "" : undefined}
              >
                {winner.name}
              </h3>
              <div className="win-actions">
                {winner.url && (
                  <a
                    className="slot-download"
                    href={winner.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Download
                    <BiRightArrowAlt aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  className="win-again"
                  onClick={() => {
                    setShowWin(false)
                    later(autoPull, 250)
                  }}
                >
                  Spin again
                </button>
              </div>
            </div>
          </>
        )}
      </dialog>
    </div>
  )
}
