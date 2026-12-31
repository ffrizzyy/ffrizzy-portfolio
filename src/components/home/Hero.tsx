import { Fragment } from "react";

import { HeroCard } from "@/components/home/HeroCard";
import { HeroIntro } from "@/components/home/HeroIntro";
import { Icon } from "@/components/shared/Icon";
import { Magnetic } from "@/components/shared/Magnetic";
import { CvLink } from "@/components/shared/TrackedLink";
import { ButtonLink } from "@/components/ui/Button";
import { LAYOUT, SITE } from "@/lib/constants";

/**
 * Spec 4.1 hero. An editorial masthead in columns 1 to 6: the name on one
 * flowing line (it wraps at narrow widths, it is not a forced stack), the
 * blue rule and mono role line sharing a row, and the two CTAs. No eyebrow,
 * headline sentence, or subtext; the name is the statement.
 *
 * Colour stays restrained: the name is all ink, and signal blue is spent only
 * on the short rule bar and the role separator. Scale sits with the section
 * headings rather than at poster size.
 *
 * Motion: the entrance is a GSAP timeline in HeroIntro (see the note there for
 * why it is the one JS-driven sequence on the page). Every moving part carries a
 * `data-hero` hook, so this file stays a Server Component and the timeline is a
 * client leaf that only ever touches the DOM it was scoped to.
 *
 * The portrait side is the flippable metal card (HeroCard): portrait on the
 * front, a short bio on the back.
 */
const NAME_WORDS = ["Farrel", "Frizzy"] as const;

export function Hero() {
  return (
    /* min-height subtracts the nav offset (LAYOUT.navTotal) so the hero still
       lands inside one viewport with the floating bar above it. Tailwind cannot
       read a computed value here, so 76px is written literally and kept in sync
       with LAYOUT.navTotal. */
    <section
      className={`relative ${LAYOUT.section} flex min-h-[calc(100dvh-76px)] items-center pt-6 md:pt-10`}
    >
      <HeroIntro
        className={`${LAYOUT.container} grid w-full grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-8`}
      >
        <div className="md:col-span-6">
          <h1 className="font-display text-[clamp(2rem,4.6vw,3.35rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.035em]">
            {NAME_WORDS.map((word, index) => (
              <Fragment key={word}>
                {index > 0 ? " " : null}
                <span data-hero="word" className="hero-word">
                  {word}
                </span>
              </Fragment>
            ))}
          </h1>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span data-hero="rule" aria-hidden className="block h-1.5 w-14 bg-signal md:w-16" />
            <p
              data-hero="role"
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs uppercase tracking-[0.18em] text-ink-muted"
            >
              <span>AI engineer</span>
              <span aria-hidden className="text-signal">
                /
              </span>
              <span>Jakarta, Indonesia</span>
            </p>
          </div>

          {/* A 5px magnetic pull on each control. Small enough that the target
              stays where the eye expects it; see Magnetic for the gating. */}
          <div data-hero="cta" className="mt-7 flex flex-wrap items-center gap-3 md:gap-4">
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
                  <span className="lg:hidden">Farrel Frizzy</span>
                  <span className="hidden lg:inline">{SITE.name}</span>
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
        <div data-hero="portrait" className="relative md:col-span-5 md:col-start-8">
          <div className="relative mx-auto w-full max-w-sm md:ml-auto md:mr-0 md:max-w-[min(21rem,calc((100dvh-190px)*0.8))]">
            <div data-hero="photo">
              <HeroCard />
            </div>
          </div>
        </div>
      </HeroIntro>
    </section>
  );
}
