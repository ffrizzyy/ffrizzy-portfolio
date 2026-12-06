/**
 * The ffrizzy mark and horizontal lockup, inline so `currentColor` follows the
 * theme. The geometry is copied from the logo pack (v2); only the paint changes,
 * because an <img> would not inherit ink or the signal hover.
 *
 * Both pieces are decorative here: every use is wrapped in a link or heading
 * that already carries the accessible name, so the SVGs stay out of the
 * accessibility tree.
 */
type BrandProps = { className?: string };

const MARK_PATHS = [
  "M7 121 V45 A38 38 0 0 1 45 7 H63",
  "M94 121 V45 A38 38 0 0 1 132 7 H150",
  "M169 93 A28 28 0 0 1 197 65 H221",
];

const WORDMARK_PATH =
  "M19.836 -24.128H14.5V0H4.582V-24.128H0.986V-32.364H4.582V-33.292Q4.582 -39.266 8.004 -42.369Q11.426 -45.472 18.038 -45.472Q19.14 -45.472 19.662 -45.414V-37.004Q16.82 -37.178 15.66 -36.192Q14.5 -35.206 14.5 -32.654V-32.364H19.836Z M39.216 -24.128H33.88V0H23.962V-24.128H20.366V-32.364H23.962V-33.292Q23.962 -39.266 27.384 -42.369Q30.806 -45.472 37.418 -45.472Q38.52 -45.472 39.042 -45.414V-37.004Q36.2 -37.178 35.04 -36.192Q33.88 -35.206 33.88 -32.654V-32.364H39.216Z M62.424 -32.712V-22.214H59.698Q55.986 -22.214 54.13 -20.619Q52.274 -19.024 52.274 -15.022V0H42.356V-32.364H52.274V-26.97Q54.014 -29.638 56.624 -31.175Q59.234 -32.712 62.424 -32.712Z M64.752 -41.064Q64.752 -43.384 66.405 -44.921Q68.058 -46.458 70.668 -46.458Q73.22 -46.458 74.873 -44.921Q76.526 -43.384 76.526 -41.064Q76.526 -38.802 74.873 -37.265Q73.22 -35.728 70.668 -35.728Q68.058 -35.728 66.405 -37.265Q64.752 -38.802 64.752 -41.064ZM75.598 -32.364V0H65.68V-32.364Z M90.57 -8.178H104.606V0H79.492V-7.888L92.948 -24.186H79.608V-32.364H104.316V-24.476Z M117.838 -8.178H131.874V0H106.76V-7.888L120.216 -24.186H106.876V-32.364H131.584V-24.476Z M168.886 -32.364 148.586 15.37H137.914L145.338 -1.102L132.172 -32.364H143.25L150.732 -12.122L158.156 -32.364Z";

export function BrandMark({
  className,
  glow = false,
  draw = false,
}: BrandProps & { glow?: boolean; draw?: boolean }) {
  return (
    <svg viewBox="0 0 276 176" aria-hidden="true" className={className}>
      <g
        className={draw ? "brand-mark-draw" : undefined}
        transform="translate(24 24)"
        fill="none"
        stroke="currentColor"
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {MARK_PATHS.map((path) => (
          <path key={path} d={path} />
        ))}
      </g>
      {glow ? (
        <g
          className="brand-glow"
          transform="translate(24 24)"
          fill="none"
          stroke="var(--signal)"
          strokeWidth={16}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {MARK_PATHS.map((path) => (
            <path key={path} d={path} />
          ))}
        </g>
      ) : null}
    </svg>
  );
}

export function BrandLockup({ className }: BrandProps) {
  return (
    <svg viewBox="0 0 470 170" aria-hidden="true" className={className}>
      <g
        transform="translate(24 34) scale(0.8)"
        fill="none"
        stroke="currentColor"
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {MARK_PATHS.map((path) => (
          <path key={path} d={path} />
        ))}
      </g>
      <path transform="translate(232 108) scale(1.25)" fill="currentColor" d={WORDMARK_PATH} />
    </svg>
  );
}
