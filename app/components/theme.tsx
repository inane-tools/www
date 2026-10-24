import { createContext, useContext, useEffect, useRef, useState } from "react"
import { BiDesktop, BiMoon, BiSun } from "react-icons/bi"

type Theme = "system" | "light" | "dark"
const ThemeContext = createContext<{
  theme: Theme | null
  setTheme: (theme: Theme) => void
}>({ theme: null, setTheme: () => {} })

// Runs before first paint so a remembered theme never flashes its opposite.
export const themeScript = `(() => {
  let theme = 'system';
  try { const saved = localStorage.getItem('inane-theme'); if (['light', 'dark'].includes(saved)) theme = saved; } catch {}
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.dataset.themePreference = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#050505' : '#f4f4f5');
})();`

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme | null>(null)
  const preferenceRef = useRef<Theme>("system")
  const transitionRef = useRef<ViewTransition | null>(null)
  const fallbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      transitionRef.current?.skipTransition()
      if (fallbackTimer.current) clearTimeout(fallbackTimer.current)
      document.documentElement.classList.remove("theme-fading")
    },
    []
  )
  useEffect(() => {
    const preference = document.documentElement.dataset.themePreference
    setTheme(
      preference === "light" || preference === "dark" ? preference : "system"
    )
  }, [])
  useEffect(() => {
    if (theme === null) return
    preferenceRef.current = theme
    const media = matchMedia("(prefers-color-scheme: dark)")
    const apply = () => {
      const root = document.documentElement
      const dark = theme === "dark" || (theme === "system" && media.matches)
      const changed = root.classList.contains("dark") !== dark
      const update = () => {
        // Read the latest preference so rapid toggles cannot commit stale themes.
        const preference = preferenceRef.current
        const useDark =
          preference === "dark" || (preference === "system" && media.matches)
        root.classList.toggle("dark", useDark)
        root.dataset.themePreference = preference
        document
          .querySelector('meta[name="theme-color"]')
          ?.setAttribute("content", useDark ? "#050505" : "#f4f4f5")
      }
      transitionRef.current?.skipTransition()
      if (!changed || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        update()
      } else if (typeof document.startViewTransition === "function") {
        const transition = document.startViewTransition(async () => {
          update()
          // Decode the incoming image before capturing the new theme snapshot.
          const images = [
            ...document.querySelectorAll<HTMLImageElement>(
              ".cherry-screenshot img"
            ),
          ].filter(
            (img) => getComputedStyle(img.parentElement!).display !== "none"
          )
          await Promise.allSettled(
            images.map((img) => {
              img.loading = "eager"
              return img.decode()
            })
          )
        })
        transitionRef.current = transition
        // An interrupted transition is expected when a user toggles quickly.
        void transition.ready.catch(() => {})
        void transition.finished
          .then(() => {
            if (transitionRef.current === transition)
              transitionRef.current = null
          })
          .catch(() => {})
      } else {
        // Older browsers still get a short surface and screenshot fade.
        if (fallbackTimer.current) clearTimeout(fallbackTimer.current)
        root.classList.add("theme-fading")
        update()
        document
          .querySelectorAll<HTMLImageElement>(".cherry-screenshot img")
          .forEach((img) => {
            if (getComputedStyle(img.parentElement!).display === "none") return
            const fade = () => {
              img.style.removeProperty("opacity")
              if (
                img.isConnected &&
                getComputedStyle(img.parentElement!).display !== "none" &&
                !matchMedia("(prefers-reduced-motion: reduce)").matches
              )
                img.animate([{ opacity: 0 }, { opacity: 1 }], {
                  duration: 180,
                  easing: "ease-out",
                })
            }
            if (img.complete && img.naturalWidth > 0) fade()
            else {
              img.style.opacity = "0"
              img.loading = "eager"
              void img
                .decode()
                .catch(() => {})
                .then(fade)
            }
          })
        fallbackTimer.current = setTimeout(
          () => root.classList.remove("theme-fading"),
          220
        )
      }
    }
    apply()
    try {
      localStorage.setItem("inane-theme", theme)
    } catch {
      /* Theme still works when storage is unavailable. */
    }
    media.addEventListener("change", apply)
    return () => media.removeEventListener("change", apply)
  }, [theme])
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function ThemeControl() {
  const { theme, setTheme } = useContext(ThemeContext)
  return (
    <div className="theme-control" role="group" aria-label="Color theme">
      {(
        [
          { value: "system", Icon: BiDesktop, label: "Use system theme" },
          { value: "light", Icon: BiSun, label: "Use light theme" },
          { value: "dark", Icon: BiMoon, label: "Use dark theme" },
        ] as const
      ).map(({ value, Icon, label }) => (
        <button
          key={value}
          type="button"
          onClick={() => setTheme(value)}
          aria-label={label}
          title={label}
          aria-pressed={theme === value}
        >
          <Icon aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}
