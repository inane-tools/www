import { useEffect, useLayoutEffect, useRef, useState } from "react"

/**
 * "Cherry", which every so often turns into the word in another language for
 * a moment (Russian, Japanese, Chinese, Korean) and back. Each word is set in a
 * font that has its script: Onest covers Cyrillic, and the CJK fonts load only
 * on the client, once, and only the glyphs these words use (the font CSS is
 * split by unicode range). Screen readers just get "Cherry".
 *
 * Search engines get just "Cherry" too: the prerendered HTML holds only that
 * word, and once the page is running only the word showing (and the one fading
 * out) has text, so the other languages never sit in the heading's text.
 */
const WORDS = [
  { text: "Cherry", lang: "en" },
  { text: "Вишня", lang: "ru" },
  { text: "Cherry", lang: "en" },
  { text: "さくらんぼ", lang: "ja" },
  { text: "Cherry", lang: "en" },
  { text: "樱桃", lang: "zh-Hans" },
  { text: "Cherry", lang: "en" },
  { text: "체리", lang: "ko" },
] as const

const FONTS: Partial<Record<string, string>> = {
  ja: "M PLUS 1 Variable",
  "zh-Hans": "Noto Sans SC Variable",
  ko: "Noto Sans KR Variable",
}

/** How long "Cherry" stays before the next language, and how long that stays. */
const HOME_MS = 7000
const AWAY_MS = 2600

export function CherryName() {
  const [{ index, previous }, setShown] = useState({ index: 0, previous: -1 })
  const [ready, setReady] = useState(false)
  const [width, setWidth] = useState<number | null>(null)
  const words = useRef<(HTMLSpanElement | null)[]>([])

  // Load the CJK fonts (and the glyphs these words use) before switching.
  useEffect(() => {
    let cancelled = false
    void Promise.all([
      import("@fontsource-variable/m-plus-1"),
      import("@fontsource-variable/noto-sans-sc"),
      import("@fontsource-variable/noto-sans-kr"),
    ])
      .then(() =>
        Promise.all(
          WORDS.filter((word) => FONTS[word.lang]).map((word) =>
            document.fonts.load(`800 1em "${FONTS[word.lang]}"`, word.text)
          )
        )
      )
      .catch(() => {})
      .then(() => {
        if (!cancelled) setReady(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!ready) return
    let timer = 0
    const next = () => {
      // Hold on a hidden tab rather than change words nobody sees.
      if (document.hidden) timer = window.setTimeout(next, 1000)
      else
        setShown((current) => ({
          index: (current.index + 1) % WORDS.length,
          previous: current.index,
        }))
    }
    timer = window.setTimeout(
      next,
      WORDS[index].lang === "en" ? HOME_MS : AWAY_MS
    )
    return () => window.clearTimeout(timer)
  }, [ready, index])

  // The box eases to the width of the word showing, so the version after it
  // slides along instead of jumping.
  useLayoutEffect(() => {
    const measure = () => {
      const word = words.current[index]
      // offsetWidth, not the bounding box: the word is still scaled while
      // it fades in, which would leave the box a few percent too narrow.
      if (word) setWidth(word.offsetWidth)
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const word of words.current) if (word) observer.observe(word)
    return () => observer.disconnect()
  }, [index, ready])

  // Until the fonts are in (and in the prerendered HTML), the plain name.
  if (!ready)
    return (
      <span className="cherry-name">
        <span className="cherry-name-words">
          <span lang="en" className="cherry-name-word" data-shown="">
            Cherry
          </span>
        </span>
      </span>
    )

  return (
    <span className="cherry-name">
      <span className="sr-only">Cherry</span>
      <span
        className="cherry-name-words"
        aria-hidden="true"
        data-nosnippet=""
        data-sized={width === null ? undefined : ""}
        style={width === null ? undefined : { width }}
      >
        {WORDS.map((word, i) => (
          <span
            key={i}
            ref={(element) => {
              words.current[i] = element
            }}
            lang={word.lang}
            className="cherry-name-word"
            data-shown={i === index ? "" : undefined}
            style={
              FONTS[word.lang]
                ? { fontFamily: `"${FONTS[word.lang]}", var(--font-heading)` }
                : undefined
            }
          >
            {i === index || i === previous ? word.text : null}
          </span>
        ))}
      </span>
    </span>
  )
}
