import { Fragment } from "react";

import { HeroCard } from "@/components/home/HeroCard";
import { HeroIntro } from "@/components/home/HeroIntro";
import { Icon } from "@/components/shared/Icon";
import { Magnetic } from "@/components/shared/Magnetic";
import { CvLink } from "@/components/shared/TrackedLink";
import { ButtonLink } from "@/components/ui/Button";
import { LAYOUT, SITE } from "@/lib/constants";

/**
 * Spec 4.1 hero. Text in columns 1 to 7, the flippable metal portrait card in
 * columns 8 to 12. Three text elements only: headline, subtext, CTAs. Nothing
 * else is allowed here, so there is deliberately no tagline, trust strip, or
 * scroll cue.
 *
 * Motion: the entrance is a GSAP timeline in HeroIntro (see the note there for
 * why it is the one JS-driven sequence on the page). Every moving part carries a
 * `data-hero` hook, so this file stays a Server Component and the timeline is a
 * client leaf that only ever touches the DOM it was scoped to.
 *
 * The portrait side is the flippable metal card (HeroCard): portrait on the
 * front, a short bio on the back.
 */
const HEADLINE: { text: string; marked?: boolean }[] = [
  { text: "I" },
  { text: "build" },
  { text: "it," },
  { text: "analyze" },
  { text: "it," },
  { text: "and" },
  { text: "tell", marked: true },
  { text: "the", marked: true },
  { text: "story.", marked: true },
];

export function Hero() {
  return (
    /* min-height subtracts the nav offset (LAYOUT.navTotal) so the hero still
       lands inside one viewport with the floating bar above it. Tailwind cannot
       read a computed value here, so 76px is written literally and kept in sync
       with LAYOUT.navTotal. */
    <section className={`relative ${LAYOUT.section} min-h-[calc(100dvh-76px)] pt-6 md:pt-12`}>
      <HeroIntro
        className={`${LAYOUT.container} grid grid-cols-1 items-center gap-12 md:grid-cols-12 md:gap-8`}
      >
        <div className="md:col-span-7">
          <div className="mb-5 flex items-center gap-3">
            <span
              aria-hidden
              data-hero="rule"
              className="h-px w-8 origin-left bg-signal"
            />
            <p
              data-hero="eyebrow"
              className="whitespace-nowrap font-mono text-[0.65rem] uppercase tracking-[0.1em] text-ink-muted sm:text-xs sm:tracking-[0.2em]"
            >
              information systems / ai / data
            </p>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl">
            {HEADLINE.map((word, index) => (
              <Fragment key={index}>
                {index > 0 ? " " : null}
                <span
                  data-hero="word"
                  className={word.marked ? "hero-word hero-word-marked" : "hero-word"}
                >
                  {word.text}
                </span>
              </Fragment>
            ))}
          </h1>

          <div data-hero="sub" className={`mt-6 ${LAYOUT.measure} text-base text-ink-muted md:text-lg`}>
            <p>
              Information Systems graduate (3.97 GPA) shipping AI web apps, data dashboards, and
              content that grows audiences.
            </p>
          </div>

          {/* A 5px magnetic pull on each control. Small enough that the target
              stays where the eye expects it; see Magnetic for the gating. */}
          <div data-hero="cta" className="mt-10 flex flex-wrap items-center gap-4">
              <Magnetic>
                <ButtonLink href="#work" variant="primary" size="md">
                  View work
                </ButtonLink>
              </Magnetic>

              {/* The CV control leads with the name rather than the action. The
                  aria-label keeps the CV as the accessible name, and the mono CV
                  badge is what tells a reader the pill opens the CV. The icon is
                  an arrow, not a download: the pill opens the /cv page, and the
                  PDF downloads live on that page. */}
              <Magnetic>
                <CvLink
                  ariaLabel={`Open the CV page, ${SITE.name}`}
                  className="group inline-flex min-h-11 select-none items-center justify-center gap-2 whitespace-nowrap rounded-pill border-2 border-ink bg-transparent px-5 text-[0.95rem] font-medium tracking-tight text-ink transition-[background-color,transform] duration-200 ease-zine hover:bg-paper-sunken active:translate-y-px active:scale-[0.98]"
                >
                  <Icon name="ArrowRight" size={18} className="nudge-right" />
                  <span className="sm:hidden">Farrel Frizzy</span>
                  <span className="hidden sm:inline">{SITE.name}</span>
                  <span
                    aria-hidden
                    className="num rounded-pill bg-paper-sunken px-2 py-0.5 text-[0.65rem] uppercase tracking-[0.14em] text-ink-muted"
                  >
                    CV
                  </span>
                </CvLink>
              </Magnetic>
          </div>
        </div>

        {/* The zine layer, now on metal: a reflective plate with the portrait
            inset in a window and the name and status printed on the steel.
            Spec 4.1 and 2.6.

            Two nesting levels on purpose: `portrait` is what the scroll parallax
            moves, `photo` is what the entrance moves. One element cannot carry
            both without the scrub tween overwriting the entrance mid-flight. */}
        <div data-hero="portrait" className="relative md:col-span-5">
          <div className="relative mx-auto max-w-sm md:ml-auto md:mr-0">
            <div data-hero="photo">
              <HeroCard />
            </div>
          </div>
        </div>
      </HeroIntro>
    </section>
  );
}
