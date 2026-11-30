const SYMBOL_PATH =
  'M101 204 A76 76 0 1 1 168.2 92.4 A56 56 0 1 1 175 204 H165 V114 L137 142 L109 114 V204 Z'

export default function BrandLogo({ variant = 'tile', size = 36, className = '' }) {
  if (variant === 'mark') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 256 256"
        width={size}
        height={size}
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <g transform="translate(-24.86 -24.98) scale(1.195)">
          <path fill="currentColor" d={SYMBOL_PATH} />
        </g>
      </svg>
    )
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect width="256" height="256" rx="56" fill="#1e4d3b" />
      <g transform="translate(40.96 40.96) scale(0.68)">
        <path fill="#faf8f5" d={SYMBOL_PATH} />
      </g>
    </svg>
  )
}
