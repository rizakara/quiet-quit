type Props = {
  className?: string
}

export function CalendarIcon({ className }: Props) {
  return (
    <svg
      className={className ? `nav-icon ${className}` : 'nav-icon'}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3.25"
        y="5"
        width="17.5"
        height="15.75"
        rx="2.25"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M3.25 9.5h17.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M8 3.75v3.25M16 3.75v3.25"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="8.5" cy="14.25" r="1" fill="currentColor" />
      <circle cx="12" cy="14.25" r="1" fill="currentColor" />
      <circle cx="15.5" cy="14.25" r="1" fill="currentColor" />
    </svg>
  )
}
