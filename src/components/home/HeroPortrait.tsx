"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

import ReflectiveCard from "@/components/reactbits/ReflectiveCard";
import { CoverImage } from "@/components/shared/CoverImage";

/**
 * The hero portrait as a metal plate. The card itself is theme-aware: the
 * shader runs in light or dark metal, and its text uses the variables the
 * component defines, so the ink flips with the theme. Mounted check keeps the
 * first paint on the light plate rather than guessing on the server.
 */
export function HeroPortrait() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const dark = mounted && resolvedTheme === "dark";

  return (
    <div className="aspect-[4/5] w-full">
      <ReflectiveCard
        theme={dark ? "dark" : "light"}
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
            <span className="absolute left-2 top-2 border border-white/60 bg-black/65 px-2 py-1 font-mono text-[0.55rem] uppercase leading-none tracking-[0.14em] text-white backdrop-blur-sm">
              Portraits / 2026
            </span>
          </div>

          <div className="flex items-end justify-between gap-3 px-0.5 pb-0.5">
            <div className="min-w-0">
              <p className="truncate font-display text-[0.95rem] font-extrabold uppercase leading-none tracking-[-0.02em]">
                Farrel Frizzy
              </p>
              <p className="mt-1.5 font-mono text-[0.55rem] uppercase leading-none tracking-[0.16em] text-[var(--rc-muted)]">
                AI engineer / Jakarta
              </p>
            </div>
            <span className="flex shrink-0 items-center gap-1.5 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-[var(--rc-muted)]">
              <span aria-hidden className="size-1.5 rounded-full bg-signal" />
              Open
            </span>
          </div>
        </div>
      </ReflectiveCard>
    </div>
  );
}
