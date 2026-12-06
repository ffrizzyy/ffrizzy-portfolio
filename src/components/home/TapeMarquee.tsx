/**
 * A strip of packing tape between the numbers and the work.
 *
 * The claims are the ones the hero cannot spare room for: availability, the
 * field, the practice, and the city. The band is full-bleed and repeats once
 * for the seam; the second copy stays out of the accessibility tree, and the
 * whole track stops while a pointer holds it.
 */
const CLAIMS = [
  "Open to internships",
  "Information systems",
  "Data, AI, and design",
  "Designing in public",
  "Palembang, Indonesia",
];

function Star() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3 shrink-0">
      <path d="M12 0v24M0 12h24M3.5 3.5l17 17M20.5 3.5l-17 17" stroke="currentColor" strokeWidth={2} />
    </svg>
  );
}

export function TapeMarquee() {
  return (
    <div className="tape-band border-y-2 border-ink bg-signal py-3 text-on-signal">
      <div className="tape-track">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className="tape-half font-mono text-xs font-medium uppercase tracking-[0.2em]"
            aria-hidden={copy === 1 ? true : undefined}
          >
            {CLAIMS.map((claim) => (
              <span key={claim} className="inline-flex items-center gap-7">
                {claim}
                <Star />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
