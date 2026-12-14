import { useEffect, useRef, useState } from "react"

import type { View } from "~/components/layout/site-nav"

// Each home section (and the app pages, with their app's section) has its own
// Lumen HTML player per theme, built by scripts/build-backdrop.mjs: Welcome keeps
// the blossom, the rest are free Pexels clips dithered in the same LED look, the
// apps in their icons' colours.
const PREFIX: Record<View, string> = {
  welcome: "",
  about: "about-",
  "spin-to-lose": "spin-to-lose-",
  cherry: "cherry-",
  fuji: "fuji-",
}

type Layer = { view: View; ready: boolean }

/**
 * The page backdrop. When the section changes, the new section's player is
 * stacked on top of the old one and fades in once it has loaded; the old one
 * is then dropped, so only one player runs at a time (two during a swap).
 * Only the frame matching the theme is displayed; the hidden one is lazy, so it
 * is not fetched until the theme changes. The players pause off screen and keep
 * their first frame under reduced motion. Pages outside the nav (the 404) get
 * the blossom.
 */
export function LumenBackdrop({ view }: { view: View | null }) {
  const target = view ?? "welcome"
  const [layers, setLayers] = useState<Layer[]>([{ view: target, ready: true }])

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

  const markReady = (layerView: View) =>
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
    <div className="lumen-backdrop" aria-hidden="true">
      {layers.map((layer, i) => (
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
            className="lumen-backdrop-dark"
            onLoad={() => markReady(layer.view)}
          />
          <iframe
            src={`/backdrop/${PREFIX[layer.view]}light.html`}
            title=""
            tabIndex={-1}
            loading="lazy"
            className="lumen-backdrop-light"
            onLoad={() => markReady(layer.view)}
          />
        </div>
      ))}
    </div>
  )
}

// Matches the layer fade in app.css.
const FADE_MS = 600
