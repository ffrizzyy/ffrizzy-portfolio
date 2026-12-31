"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

import ReflectiveCard from "@/components/reactbits/ReflectiveCard";
import { BrandMark } from "@/components/shared/Brand";
import { SITE } from "@/lib/constants";

/**
 * The flippable ring card from the ffrizzy name-card pack (designs 03/04),
 * built as the same two-plate metal card as the portrait so both hero cards
 * tilt and glare under the pointer alike. Front: the ff~ mark inside the thin
 * circle. Back: the full name, the role, and the mail and web rows. The phone
 * stays off the card on purpose because the site never publishes it
 * (spec 9.1).
 *
 * Both plates are the inverse of the page theme, as the portrait's are: dark
 * metal in light theme, light metal in dark theme. The whole card is the
 * button; the face that is turned away is inert.
 */
const WEBSITE_LABEL = SITE.website.replace(/^https?:\/\//, "");

export function NameCard() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => setMounted(true), []);

  const dark = mounted && resolvedTheme === "dark";
  const plateTheme = dark ? "light" : "dark";

  return (
    <div className={`name-card ${flipped ? "is-flipped" : ""}`}>
      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        aria-pressed={flipped}
        aria-label={flipped ? "Show the ffrizzy mark" : "Show the contact side of the name card"}
        className="name-card__button"
      >
        <div className="name-card__inner">
          <div className="name-card__face" inert={flipped} aria-hidden={flipped}>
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
              <div className="name-card__front">
                <span className="name-card__ring">
                  <BrandMark className="name-card__mark" />
                </span>
              </div>
            </ReflectiveCard>
          </div>

          <div
            className="name-card__face name-card__face--back"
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
              <div className="name-card__back">
                <p className="name-card__name">{SITE.name}</p>
                <p className="name-card__role">Software &amp; AI Developer</p>
                <div className="name-card__rows">
                  <span>{SITE.email}</span>
                  <span>{WEBSITE_LABEL}</span>
                </div>
              </div>
            </ReflectiveCard>
          </div>
        </div>
      </button>
    </div>
  );
}
