import { Link } from "react-router"

export function SiteFooter() {
  return (
    <footer className="site-footer mosaic-footer">
      <blockquote className="footer-quote">
        <p>“fully automated selfish and hedonistic software development”</p>
      </blockquote>
      <Link to="/" className="wordmark footer-wordmark" aria-label="inane home">
        <img src="/inane.svg" alt="inane" width={88} height={28} />
      </Link>
    </footer>
  )
}
