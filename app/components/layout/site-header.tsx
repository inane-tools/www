import { ThemeControl } from "~/components/theme"

export function SiteHeader({ card = false }: { card?: boolean }) {
  return (
    <>
      {!card && (
        <a href="#main" className="skip-link">
          Skip to content
        </a>
      )}
      <header
        className={card ? "site-header site-header-card tile" : "site-header"}
      >
        <a href="/" aria-label="inane home" className="wordmark">
          <img src="/inane.svg" alt="inane" width={88} height={28} />
        </a>
        <ThemeControl />
      </header>
    </>
  )
}
