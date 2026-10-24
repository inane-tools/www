// CSS follows the root theme immediately, including before React hydrates.
// Separate links also ensure the full-size image always matches the visible theme.
export function CherryScreenshot({
  className,
}: {
  className: string
}) {
  return (
    <>
      {(
        [
          { theme: "light", src: "/screenshot-light.webp" },
          { theme: "dark", src: "/screenshot-compact.webp" },
        ] as const
      ).map(({ theme, src }) => (
        <a
          key={theme}
          className={`${className} cherry-screenshot cherry-screenshot-${theme}`}
          href={src}
          target="_blank"
          rel="noreferrer"
          aria-label={`View full Cherry screenshot in ${theme} mode (opens in a new tab)`}
        >
          <img
            src={src}
            alt={`Cherry in ${theme} mode showing your music library, playlists and playback controls`}
            width={2996}
            height={1964}
            loading="lazy"
            decoding="async"
          />
        </a>
      ))}
    </>
  )
}
