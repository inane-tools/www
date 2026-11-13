// The home page backdrop: a Lumen HTML player per theme, built by
// scripts/build-backdrop.mjs. Only the frame matching the theme is displayed;
// the hidden one is lazy, so it is not fetched until the theme changes. The
// players pause off screen and keep their first frame under reduced motion.
export function LumenBackdrop() {
  return (
    <div className="lumen-backdrop" aria-hidden="true">
      <iframe
        src="/backdrop/dark.html"
        title=""
        tabIndex={-1}
        loading="lazy"
        className="lumen-backdrop-dark"
      />
      <iframe
        src="/backdrop/light.html"
        title=""
        tabIndex={-1}
        loading="lazy"
        className="lumen-backdrop-light"
      />
    </div>
  )
}
