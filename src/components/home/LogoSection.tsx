import { BrandMark } from "@/components/shared/Brand";
import { Icon } from "@/components/shared/Icon";
import { SectionHeading } from "@/components/shared/decor";
import { LAYOUT } from "@/lib/constants";

/**
 * The logo, given a room of its own.
 *
 * The outline mark traces itself on arrival and takes the signal charge on
 * hover, with the turning seal behind it. The downloads are the real outline
 * and stacked files from the logo pack, not this page's stroke copy.
 */
const FILES = [
  { label: "Mark, black outline, for light", href: "/brand/ffr-mark-black-outline.svg" },
  { label: "Mark, white outline, for dark", href: "/brand/ffr-mark-white-outline.svg" },
  { label: "Stacked lockup, black", href: "/brand/ffr-lockup-stacked-black.svg" },
  { label: "Stacked lockup, white", href: "/brand/ffr-lockup-stacked-white.svg" },
];

export function LogoSection() {
  return (
    <section id="logo" className={`${LAYOUT.section} border-t border-line`}>
      <div className={LAYOUT.container}>
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
          <div>
            <SectionHeading eyebrow="The mark">Two Fs, one stroke.</SectionHeading>
            <p className="mt-5 max-w-[52ch] text-sm text-ink-muted md:text-base">
              Two Fs cut from the same rounded stroke, read as one folded ribbon.
              It sits at 14 units of ink on a 276 by 176 canvas, so it holds at
              favicon size and on the corner of a deck.
            </p>

            <ul className="mt-8 border-t border-line">
              {FILES.map((file) => (
                <li key={file.href} className="border-b border-line">
                  <a
                    href={file.href}
                    download
                    className="group flex items-center justify-between gap-4 py-3 text-sm text-ink"
                  >
                    <span className="underline decoration-transparent decoration-2 underline-offset-4 group-hover:decoration-signal">
                      {file.label}
                    </span>
                    <span className="num text-[0.65rem] uppercase tracking-[0.14em] text-ink-muted">
                      svg
                    </span>
                    <Icon
                      name="DownloadSimple"
                      size={16}
                      className="shrink-0 text-ink-muted transition-transform duration-200 ease-zine group-hover:translate-y-0.5 group-hover:text-ink"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="brand-stage relative flex min-h-[22rem] items-center justify-center overflow-hidden border-2 border-ink p-8 shadow-hard md:min-h-[26rem]">
            <svg
              aria-hidden="true"
              viewBox="0 0 200 200"
              className="seal-spin pointer-events-none absolute inset-0 m-auto size-[19rem] text-ink-muted opacity-60 md:size-[23rem]"
            >
              <defs>
                <path
                  id="brand-seal-path"
                  d="M 100,100 m -82,0 a 82,82 0 1,1 164,0 a 82,82 0 1,1 -164,0"
                />
              </defs>
              <text className="fill-current font-mono text-[8.6px] uppercase">
                <textPath href="#brand-seal-path" startOffset="0">
                  FFRIZZY · INFORMATION SYSTEMS · DATA · AI · DESIGN ·
                </textPath>
              </text>
            </svg>

            <BrandMark
              draw
              glow
              className="relative w-56 text-ink md:w-64"
            />

            <p className="num absolute inset-x-0 bottom-4 text-center text-[0.6rem] uppercase tracking-[0.2em] text-ink-muted">
              Outline mark / hover to charge
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
