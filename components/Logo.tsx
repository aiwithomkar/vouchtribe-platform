import type { CSSProperties } from 'react'

// VouchTribe brand mark - inline SVG component.
//
// Why inline: the logo appears on every page (navbar). Inlining avoids an HTTP
// fetch for a 2KB asset and lets html2canvas-pro capture it correctly inside
// the share-to-Stories card. Source SVG lives at public/logo.svg too, for
// external use (Open Graph images, marketing emails, etc.).

interface LogoProps {
  /** Renders an explicit width/height (CSS pixels). Defaults to 24. */
  size?: number
  className?: string
  style?: CSSProperties
}

export function Logo({ size = 24, className, style }: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 66 65"
      fill="none"
      role="img"
      aria-label="VouchTribe"
      className={className}
      style={style}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.55325 33.3423C6.58255 32.487 6.54209 15.6654 6.57474 14.9477C6.61018 14.1702 6.83079 9.3299 11.2646 6.43915C14.0714 4.60918 14.7293 4.84293 29.9301 4.84293C51.9264 4.84293 51.9866 4.75715 53.6355 5.44267C61.3319 8.64269 60.4398 15.4035 60.4139 19.5845C60.3296 33.1697 60.9121 39.5233 59.5372 43.3193C55.9832 53.1305 46.2599 54.6027 45.2865 54.8509C36.93 56.9815 35.9883 57.9943 33.6885 60.0052C33.3096 60.3364 33.3085 60.0046 32.9406 59.6562C27.7306 54.7225 18.1204 55.6406 12.6402 50.7366C6.02958 44.8212 6.55325 39.5553 6.55325 33.3423Z"
        fill="#1F4F35"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M55.4565 18.1807L55.4459 18.2966C53.0663 19.1929 51.0531 20.8374 50.7114 21.1165C41.5307 28.616 37.2623 39.3742 35.1708 42.4231C34.8111 42.9475 32.1964 46.7593 27.9694 45.7292C23.0464 44.5293 23.4876 40.2515 21.3604 37.0305C21.087 36.6168 19.2138 33.7804 16.251 33.5479C13.4059 33.3245 12.2041 34.3521 11.3695 34.764C10.8034 35.0433 11.363 34.5455 11.9526 33.7805C14.2445 30.8075 18.8974 27.6565 23.2201 29.7181C26.9321 31.4885 26.9686 36.0385 28.5584 36.9499C31.7175 38.7608 32.2093 32.9162 40.641 24.4642C48.5733 16.513 55.5344 18.0111 55.5421 18.105C55.5452 18.143 55.4535 18.1426 55.4565 18.1807Z"
        fill="#FDFDFD"
      />
    </svg>
  )
}
