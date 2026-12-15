import { useEffect, useRef, useState } from "react"

// Welcome and About each have their own Lumen HTML player, built by
// scripts/build-backdrop.mjs: Welcome the blossom, About a free Pexels clip
// dithered in the same LED look. app.css prints them as ink dots on the paper
// (glowing dots in the dark). The apps and Spin to lose have no backdrop.
export type BackdropView = "welcome" | "about"
const PREFIX: Record<BackdropView, string> = {
  welcome: "",
  about: "about-",
}

type Layer = { view: BackdropView; ready: boolean }

/**
 * The page backdrop. When the section changes, the new section's player is
 * stacked on top of the old one and fades in once it has loaded; the old one
 * is then dropped, so only one player runs at a time (two during a swap).
 * With no view (the apps' sections and pages, and Spin to lose) it fades out
 * and its players are dropped once it's gone, coming back when a section with
 * a backdrop is in view again. The players pause off screen and keep their
 * first frame under reduced motion.
 */
export function LumenBackdrop({ view }: { view: BackdropView | null }) {
  const shown = view !== null
  // While hidden, the last section shown stays the target, so coming back to
  // it doesn't swap players.
  const last = useRef<BackdropView>(view ?? "welcome")
  if (view) last.current = view
  const target = last.current
  const [layers, setLayers] = useState<Layer[]>([{ view: target, ready: true }])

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

  // A new section goes on top. Anything still loading is dropped, so scrolling
  // past several sections quickly fetches only the one it stops on.
  useEffect(() => {
    setLayers((current) => {
      if (current.at(-1)?.view === target) return current
      const base = current.filter((layer) => layer.ready).at(-1)
      return [
        ...(base && base.view !== target ? [base] : []),
        { view: target, ready: false },
      ]
    })
  }, [target])

  const markReady = (layerView: BackdropView) =>
    setLayers((current) =>
      current.map((layer) =>
        layer.view === layerView ? { ...layer, ready: true } : layer
      )
    )

  // Once the top player has faded in, the ones under it go.
  const top = layers.at(-1)
  const dropTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => {
    if (!top?.ready || layers.length < 2) return
    dropTimer.current = setTimeout(
      () => setLayers((current) => current.slice(-1)),
      FADE_MS + 50
    )
    return () => clearTimeout(dropTimer.current)
  }, [top, layers.length])

  return (
    <div
      className="lumen-backdrop"
      aria-hidden="true"
      data-hidden={shown ? undefined : ""}
    >
      {!gone &&
        layers.map((layer, i) => (
          <div
            key={layer.view}
            className="lumen-backdrop-layer"
            data-ready={layer.ready || i === 0 ? "" : undefined}
          >
            <iframe
              src={`/backdrop/${PREFIX[layer.view]}dark.html`}
              title=""
              tabIndex={-1}
              loading="lazy"
              onLoad={() => markReady(layer.view)}
            />
          </div>
        ))}
    </div>
  )
}

// Matches --colour-fade in app.css.
const FADE_MS = 900
