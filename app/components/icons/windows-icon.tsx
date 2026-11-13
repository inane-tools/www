// The Windows 11 logo: four upright squares (react-icons only ships the older
// perspective logo).
export function WindowsIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
      width="1em"
      height="1em"
    >
      <rect x="2" y="2" width="9.5" height="9.5" />
      <rect x="12.5" y="2" width="9.5" height="9.5" />
      <rect x="2" y="12.5" width="9.5" height="9.5" />
      <rect x="12.5" y="12.5" width="9.5" height="9.5" />
    </svg>
  )
}
