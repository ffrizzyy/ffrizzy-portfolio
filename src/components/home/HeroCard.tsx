"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

import ReflectiveCard from "@/components/reactbits/ReflectiveCard";
import { CoverImage } from "@/components/shared/CoverImage";
import { Icon } from "@/components/shared/Icon";

/**
 * The hero card as two metal plates. The front keeps the portrait window; the
 * flip shows a short bio on the back plate. Both faces are the same
 * ReflectiveCard shader, so the metal reads on either side, and the flip is a
 * CSS 3D transform on the wrapper rather than a second shader setup.
 *
 * The whole card is the button: click, tap, Enter, or Space flips it. The face
 * that is turned away is inert so its copy is not read twice, and reduced
 * motion swaps the rotation for an instant cut.
 */
export function HeroCard() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => setMounted(true), []);

  const dark = mounted && resolvedTheme === "dark";
  const theme = dark ? "dark" : "light";

  return (
    <div className={`hero-flip ${flipped ? "is-flipped" : ""}`}>
      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        aria-pressed={flipped}
        aria-label={flipped ? "Show the portrait" : "Show the short bio"}
        className="hero-flip__button"
      >
        <span aria-hidden className="hero-flip__badge">
          <Icon name="ArrowsClockwise" size={15} />
        </span>

        <div className="hero-flip__inner">
          <div
            className="hero-flip__face"
            inert={flipped}
            aria-hidden={flipped}
          >
            <ReflectiveCard
              theme={theme}
              width="100%"
              height="100%"
              radius={2}
              metalness={0.85}
              roughness={0.4}
              blurStrength={7}
              warp={0.5}
              shine={0.9}
              glare={0.55}
              bevel={2}
              tiltStrength={7}
              className="h-full w-full"
            >
              <div className="flex h-full w-full flex-col gap-2.5 p-2.5">
                <div className="relative min-h-0 flex-1 overflow-hidden rounded-[1px] bg-ink">
                  <CoverImage
                    src="/images/portrait.webp"
                    alt="Muhammad Farrel Al-Wafi Frizzy outdoors in a black tee and clear glasses"
                    sizes="(min-width: 768px) 32vw, 80vw"
                    priority
                  />
                  <span className="absolute left-2 top-2 border border-white/60 bg-black/65 px-2 py-1 font-mono text-[0.625rem] uppercase leading-none tracking-[0.14em] text-white backdrop-blur-sm">
                    Portraits / 2026
                  </span>
                </div>

                <div className="flex items-end justify-between gap-3 px-0.5 pb-0.5">
                  <div className="min-w-0">
                    <p className="truncate font-display text-[0.95rem] font-extrabold uppercase leading-none tracking-[-0.02em]">
                      Farrel Frizzy
                    </p>
                    <p className="mt-1.5 font-mono text-[0.625rem] uppercase leading-none tracking-[0.16em] text-[var(--rc-muted)]">
                      AI engineer / Jakarta
                    </p>
                  </div>
                  <span className="flex shrink-0 items-center gap-1.5 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-[var(--rc-muted)]">
                    <span aria-hidden className="size-1.5 rounded-full bg-signal" />
                    Open
                  </span>
                </div>
              </div>
            </ReflectiveCard>
          </div>

          <div
            className="hero-flip__face hero-flip__face--back"
            inert={!flipped}
            aria-hidden={!flipped}
          >
            <ReflectiveCard
              theme={theme}
              width="100%"
              height="100%"
              radius={2}
              metalness={0.85}
              roughness={0.4}
              blurStrength={7}
              warp={0.5}
              shine={0.9}
              glare={0.55}
              bevel={2}
              tiltStrength={7}
              mirrorX
              intro={false}
              className="h-full w-full"
            >
              <div className="flex h-full w-full flex-col justify-between gap-4 p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="border border-current/30 px-2 py-1 font-mono text-[0.625rem] uppercase leading-none tracking-[0.14em] text-[var(--rc-muted)]">
                    About
                  </span>
                  <span className="border border-current/30 px-2 py-1 font-mono text-[0.625rem] uppercase leading-none tracking-[0.14em] text-[var(--rc-muted)]">
                    FFR / 2026
                  </span>
                </div>

                <div
                  className={`rounded-[1px] border p-4 ${
                    dark
                      ? "border-white/15 bg-black/45 text-white"
                      : "border-black/10 bg-white/60 text-[#18181b]"
                  }`}
                >
                  <p className="font-display text-lg font-extrabold uppercase leading-[1.05] tracking-[-0.02em]">
                    From notebook to product.
                  </p>
                  <p
                    className={`mt-3 text-[0.8rem] leading-5 ${
                      dark ? "text-white/70" : "text-black/65"
                    }`}
                  >
                    I build AI web apps end to end: the model, the dashboard
                    around it, and the story that gets it adopted. Information
                    Systems graduate in Jakarta, open to AI engineering roles.
                  </p>
                </div>

                <div className="flex items-end justify-between gap-3 px-0.5 pb-0.5">
                  <div className="min-w-0">
                    <p className="truncate font-display text-[0.95rem] font-extrabold uppercase leading-none tracking-[-0.02em]">
                      Farrel Frizzy
                    </p>
                    <p className="mt-1.5 truncate font-mono text-[0.625rem] uppercase leading-none tracking-[0.16em] text-[var(--rc-muted)]">
                      Information systems / AI / data
                    </p>
                  </div>
                  <span className="flex shrink-0 items-center gap-1.5 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-[var(--rc-muted)]">
                    <span aria-hidden className="size-1.5 rounded-full bg-signal" />
                    Open
                  </span>
                </div>
              </div>
            </ReflectiveCard>
          </div>
        </div>
      </button>
    </div>
  );
}
