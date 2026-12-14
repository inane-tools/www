// Icons for the slot machine's rare results, drawn for this site.

/** A temple front: a pediment on four columns and a step, for TempleOS. */
export function TempleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
      width="1em"
      height="1em"
    >
      <path d="M12 2 2 7.5V9h20V7.5z" />
      <rect x="4" y="10" width="2.5" height="8" />
      <rect x="8.5" y="10" width="2.5" height="8" />
      <rect x="13" y="10" width="2.5" height="8" />
      <rect x="17.5" y="10" width="2.5" height="8" />
      <rect x="2" y="19" width="20" height="3" />
    </svg>
  )
}

/** A gold doubloon with two crossed cutlasses, for Pirate Shop Access. */
export function DoubloonIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      width="1em"
      height="1em"
    >
      <circle cx="12" cy="12" r="11" fill="#E8A317" />
      <circle cx="12" cy="12" r="9.2" fill="#FFCF40" />
      <circle
        cx="12"
        cy="12"
        r="7.6"
        fill="none"
        stroke="#E8A317"
        strokeWidth="0.9"
        strokeDasharray="1.2 1.1"
      />
      <g stroke="#9A5B00" strokeWidth="1.6" strokeLinecap="round">
        <path d="M7.5 7.5 16 16" />
        <path d="M16.5 7.5 8 16" />
      </g>
      <g fill="#9A5B00">
        <circle cx="16.4" cy="16.4" r="1.3" />
        <circle cx="7.6" cy="16.4" r="1.3" />
      </g>
      <path
        d="M6.5 6.5a7.8 7.8 0 0 1 6-2.2"
        stroke="#FFF3C4"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}
