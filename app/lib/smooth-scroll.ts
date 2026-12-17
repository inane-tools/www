/**
 * Smooth wheel scrolling for the page: each wheel step moves a target, and the
 * page eases toward it every frame instead of jumping a line at a time.
 *
 * On pages split into screens (elements with `data-scroll-section`, like Welcome
 * and About), the wheel pages between them instead: one scroll gesture glides to
 * the next or previous screen, and the rest of that gesture (a trackpad's
 * momentum) is absorbed so it moves only one screen. A screen taller than the
 * window scrolls normally until its end is in view.
 *
 * Touch, keyboard and scrollbar scrolling stay native, as does wheel scrolling
 * inside anything that scrolls on its own, zooming (ctrl + wheel) and sideways
 * scrolls. Off with reduced motion. Returns a cleanup function.
 */
export function startSmoothScroll(): () => void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {}
  const EASE = 0.14
  const PAGE_MS = 720
  // Wheel events closer together than this belong to the same gesture.
  const GESTURE_GAP_MS = 200
  let target = window.scrollY
  let current = window.scrollY
  let frame = 0
  let page: { from: number; to: number; start: number } | null = null
  let lockedUntil = 0

  const maxScroll = () =>
    document.documentElement.scrollHeight - window.innerHeight
  const clamp = (y: number) => Math.min(Math.max(y, 0), maxScroll())
  const stop = () => {
    cancelAnimationFrame(frame)
    frame = 0
    page = null
  }
  const step = (now: number) => {
    if (page) {
      const t = Math.min((now - page.start) / PAGE_MS, 1)
      current = page.from + (page.to - page.from) * easeInOutCubic(t)
      if (t === 1) page = null
      target = current
    } else {
      current += (target - current) * EASE
      if (Math.abs(target - current) < 0.5) current = target
    }
    // "instant", so a smooth scroll-behavior could never ease it a second time.
    window.scrollTo({ top: current, behavior: "instant" })
    frame = page || current !== target ? requestAnimationFrame(step) : 0
  }
  const run = () => {
    if (!frame) frame = requestAnimationFrame(step)
  }

  const onWheel = (event: WheelEvent) => {
    if (event.defaultPrevented || event.ctrlKey) return
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
    // A menu or dialog has locked page scrolling.
    if (document.body.hasAttribute("data-scroll-locked")) return
    if (scrollsOnItsOwn(event.target, event.deltaY)) return
    event.preventDefault()
    const now = performance.now()
    // Still paging, or the tail of the gesture that started it.
    if (page || now < lockedUntil) {
      lockedUntil = Math.max(lockedUntil, now + GESTURE_GAP_MS)
      return
    }
    if (!frame) target = current = window.scrollY
    const next = pageTarget(Math.sign(event.deltaY), target)
    if (next !== null) {
      page = { from: current, to: clamp(next), start: now }
      lockedUntil = now + PAGE_MS + GESTURE_GAP_MS
      run()
      return
    }
    const unit =
      event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
    target = clamp(target + event.deltaY * unit)
    run()
  }
  // Something else scrolled the page (a link, the keyboard, a new page): let it.
  const onScroll = () => {
    if (frame && Math.abs(window.scrollY - current) > 2) stop()
  }

  window.addEventListener("wheel", onWheel, { passive: false })
  window.addEventListener("scroll", onScroll, { passive: true })
  window.addEventListener("keydown", stop)
  window.addEventListener("pointerdown", stop)
  return () => {
    stop()
    window.removeEventListener("wheel", onWheel)
    window.removeEventListener("scroll", onScroll)
    window.removeEventListener("keydown", stop)
    window.removeEventListener("pointerdown", stop)
  }
}

/**
 * Where a wheel step in `direction` (1 down, -1 up) from `y` should page to, or
 * null to scroll normally (no screens on this page, inside a tall screen, or past
 * the last one).
 */
function pageTarget(direction: number, y: number): number | null {
  const sections = [
    ...document.querySelectorAll<HTMLElement>("[data-scroll-section]"),
  ]
  if (sections.length < 2 || direction === 0) return null
  const offset =
    parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
    0
  const view = window.innerHeight - offset
  const screens = sections.map((section) => {
    const top = layoutTop(section) - offset
    return { top, end: top + section.offsetHeight }
  })
  const at = y + 1
  if (direction > 0) {
    const here = lastWhere(screens, (screen) => screen.top <= at)
    // A tall screen scrolls normally until its end is in view.
    if (here && here.end > y + view + 1) return null
    return screens.find((screen) => screen.top > at)?.top ?? null
  }
  const above = lastWhere(screens, (screen) => screen.top < y - 1)
  if (!above) return null
  // Inside a tall screen, scroll normally back to its top.
  const here = lastWhere(screens, (screen) => screen.top <= at)
  if (here && here.top < y - 1 && here.end - here.top > view + 1) return null
  return above.top
}

/**
 * An element's top in the document as laid out, ignoring transforms and sticky
 * offsets: the home page's cards slide in with scroll-driven transforms and
 * then stick, so their boxes on screen are not where scrolling to them lands.
 * A sticky element is placed after its previous sibling instead.
 */
export function layoutTop(el: HTMLElement): number {
  if (getComputedStyle(el).position === "sticky") {
    const prev = el.previousElementSibling as HTMLElement | null
    if (prev) return layoutTop(prev) + prev.offsetHeight
    const parent = el.parentElement
    if (parent)
      return layoutTop(parent) + parseFloat(getComputedStyle(parent).paddingTop)
  }
  let top = 0
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null)
    top += e.offsetTop
  return top
}

/** Scrolls the window to an element's laid-out top (see layoutTop). */
export function scrollToSection(el: HTMLElement, behavior: ScrollBehavior) {
  const offset =
    parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
    0
  window.scrollTo({ top: layoutTop(el) - offset, behavior })
}

type Screen = { top: number; end: number }
function lastWhere(screens: Screen[], test: (screen: Screen) => boolean) {
  for (let i = screens.length - 1; i >= 0; i--)
    if (test(screens[i])) return screens[i]
  return undefined
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

/** Whether the wheel lands in an element that can scroll that way itself. */
function scrollsOnItsOwn(target: EventTarget | null, deltaY: number) {
  for (
    let el = target instanceof Element ? target : null;
    el && el !== document.documentElement && el !== document.body;
    el = el.parentElement
  ) {
    const { overflowY } = getComputedStyle(el)
    if (overflowY !== "auto" && overflowY !== "scroll") continue
    if (el.scrollHeight <= el.clientHeight) continue
    const atTop = el.scrollTop <= 0
    const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 1
    if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atEnd)) return true
  }
  return false
}
