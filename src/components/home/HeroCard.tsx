"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

import ReflectiveCard from "@/components/reactbits/ReflectiveCard";
import { CoverImage } from "@/components/shared/CoverImage";

/**
 * The hero card as two metal plates. The front keeps the portrait window; the
 * flip shows the skills and stack on the back plate. Both faces are the same
 * ReflectiveCard shader, so the metal reads on either side, and the flip is a
 * CSS 3D transform on the wrapper rather than a second shader setup. Both
 * plates are the inverse of the page theme, as on the name card: dark metal in
 * light theme, light metal in dark theme.
 *
 * The whole card is the button: click, tap, Enter, or Space flips it. The face
 * that is turned away is inert so its copy is not read twice, and reduced
 * motion swaps the rotation for an instant cut.
 *
 * The plate carries no name or role caption: those live in the hero text, so
 * nothing repeats on screen. Only the status dot stays.
 */
const STACK = [
  "LLM apps",
  "AI agents",
  "RAG",
  "TypeScript",
  "Next.js",
  "React",
  "Node.js",
  "Python",
  "SQL",
  "Docker",
] as const;

export function HeroCard() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => setMounted(true), []);

  const dark = mounted && resolvedTheme === "dark";
  const plateTheme = dark ? "light" : "dark";
  const backDark = !dark;

  return (
    <div className={`hero-flip ${flipped ? "is-flipped" : ""}`}>
      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        aria-pressed={flipped}
        aria-label={flipped ? "Show the portrait" : "Show the skills and stack"}
        className="hero-flip__button"
      >
        <div className="hero-flip__inner">
          <div
            className="hero-flip__face"
            inert={flipped}
            aria-hidden={flipped}
          >
            <ReflectiveCard
              theme={plateTheme}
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
                  <span className="absolute left-2 top-2 border border-white/60 bg-black/65 px-1 py-1 font-mono text-[0.5rem] uppercase leading-none tracking-[0.08em] text-white backdrop-blur-sm sm:px-2 sm:text-[0.625rem] sm:tracking-[0.14em]">
                    Portraits / 2026
                  </span>
                </div>

                <div className="flex items-center justify-end px-0.5 pb-0.5">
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
              theme={plateTheme}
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
              <div className="flex h-full w-full flex-col justify-between gap-1 p-1.5 sm:gap-4 sm:p-3">
                <div className="flex items-center justify-between gap-1 sm:gap-3">
                  <span className="whitespace-nowrap border border-current/30 px-1 py-0.5 font-mono text-[0.5rem] uppercase leading-none tracking-[0.12em] text-[var(--rc-muted)] sm:px-2 sm:py-1 sm:text-[0.625rem] sm:tracking-[0.14em]">
                    Stack
                  </span>
                  <span className="whitespace-nowrap border border-current/30 px-1 py-0.5 font-mono text-[0.5rem] uppercase leading-none tracking-[0.12em] text-[var(--rc-muted)] sm:px-2 sm:py-1 sm:text-[0.625rem] sm:tracking-[0.14em]">
                    FFR / 2026
                  </span>
                </div>

                <div
                  className={`flex min-h-0 flex-1 flex-col rounded-[1px] border p-1 sm:p-3 ${
                    backDark
                      ? "border-white/15 bg-black/45 text-white"
                      : "border-black/10 bg-white/60 text-[#18181b]"
                  }`}
                >
                  <ul className="flex flex-wrap content-start gap-1 sm:gap-1.5">
                    {STACK.map((item) => (
                      <li
                        key={item}
                        className="whitespace-nowrap rounded-pill border border-current/25 px-1 py-0 font-mono text-[0.5rem] leading-[1.5] sm:px-2 sm:py-0.5 sm:text-[0.6875rem]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-end px-0.5 pb-0.5">
                  <span className="flex shrink-0 items-center gap-1.5 font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-[var(--rc-muted)] sm:text-[0.625rem]">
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
