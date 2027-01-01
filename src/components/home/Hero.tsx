import { Fragment } from "react";

import { HeroCard } from "@/components/home/HeroCard";
import { HeroIntro } from "@/components/home/HeroIntro";
import { NameCard } from "@/components/home/NameCard";
import { Icon } from "@/components/shared/Icon";
import { Magnetic } from "@/components/shared/Magnetic";
import { CvLink } from "@/components/shared/TrackedLink";
import { ButtonLink } from "@/components/ui/Button";
import { LAYOUT, SITE } from "@/lib/constants";

/**
 * Spec 4.1 hero, a masthead over an overlapping card collage. The pieces are
 * one centred stack beneath the name at every width:
 *
 * - the masthead runs edge to edge on one line: FARREL FRIZZY is set at
 *   14.46cqw against the stage, the reciprocal of the string's 6.9131em
 *   advance width in the display face, so the name fills the stage at any
 *   size, phones included. The stage itself caps at min(72rem, 90vw) so the
 *   masthead keeps a margin when the base font is larger than 16px;
 * - the cards row is centred under it: the portrait is tilted -3deg and the
 *   name card +3deg, sitting level side by side with a 1rem gap at lg. From
 *   lg up both widths also cap against viewport height with a formula in vh,
 *   rem and cqw that subtracts the rem-scaled chrome (masthead, gaps, hint,
 *   CTA row) from the viewport, so the plates shrink linearly on short
 *   screens at any base font size and the whole stage (masthead, cards, hint,
 *   buttons) stays above the fold; tall screens get the full 22rem / 25.3rem
 *   plates;
 * - the flip hint is centred under the pair and the CTAs sit in a centred row
 *   under the hint, wrapping to a centred stack only when the stage is
 *   narrower than the pair. Below lg the same stack holds with the cards at
 *   their percentage widths (38% and 45%).
 *
 * The hero shows only what the cards do not: the name
 * card's back carries the name, role, mail and web, so the hero itself has no
 * role line (no repeated information). The two plates flip independently: the
 * metal portrait card (HeroCard, back = skills & stack) and the ring name card
 * (NameCard), both on the inverse of the page theme.
 *
 * Motion: the entrance is a GSAP timeline in HeroIntro (see the note there for
 * why it is the one JS-driven sequence on the page). Every moving part carries a
 * `data-hero` hook, so this file stays a Server Component and the timeline is a
 * client leaf that only ever touches the DOM it was scoped to.
 */
const NAME_LINES = ["Farrel", "Frizzy"] as const;

export function Hero() {
  return (
    /* min-height subtracts the nav offset (LAYOUT.navTotal) so the hero still
       lands inside one viewport with the floating bar above it. Tailwind cannot
       read a computed value here, so 76px is written literally and kept in sync
       with LAYOUT.navTotal. */
    <section
      className={`relative ${LAYOUT.section} flex min-h-[calc(100dvh-76px)] items-center overflow-x-clip pt-6 md:pt-10`}
    >
      <HeroIntro className={`${LAYOUT.container} relative`}>
        <div className="relative mx-auto flex w-full max-w-[min(72rem,90vw)] flex-col items-center [container-type:inline-size]">
          <h1 className="relative z-0 w-full text-center font-display text-[14.46cqw] font-extrabold uppercase leading-[0.86] tracking-[-0.04em] whitespace-nowrap">
            {NAME_LINES.map((line, index) => (
              <Fragment key={line}>
                {index > 0 ? " " : null}
                <span data-hero="word" className="hero-word">
                  {line}
                </span>
              </Fragment>
            ))}
          </h1>

          {/* The zine layer: the metal portrait plate (HeroCard) and the
              name-card pack's ring card (NameCard), tilted and sitting level
              side by side under the masthead, centred. Spec 4.1 and 2.6.

              The rotation lives on a wrapper, not on the `data-hero` nodes:
              GSAP writes transforms on `portrait`, `photo` and `namecard`, and
              a class-based rotate on the same element would be overwritten.

              The wrapper stays full width at every size: the cards centre
              themselves in its row, and below lg their percentage widths need
              a definite parent width to resolve against. */}
          <div className="relative z-10 mt-6 w-full">
            <div className="flex items-center justify-center gap-3 sm:gap-5 lg:gap-4">
              <div
                data-hero="portrait"
                className="relative w-[38%] max-w-[21rem] shrink-0 lg:w-[22rem] lg:max-w-[min(22rem,26vw,calc(80vh_-_68px_-_8.85rem_-_9.95cqw))]"
              >
                <div className="-rotate-[3deg]">
                  <div data-hero="photo">
                    <HeroCard />
                  </div>
                </div>
              </div>

              <div className="w-[45%] max-w-[24rem] shrink-0 rotate-[3deg] lg:w-[25.3rem] lg:max-w-[min(25.3rem,30vw,calc(92vh_-_78.2px_-_10.1775rem_-_11.4425cqw))]">
                <div data-hero="namecard">
                  <NameCard />
                </div>
              </div>
            </div>

            <p className="mt-3 text-center font-mono text-[0.625rem] uppercase tracking-[0.16em] text-ink-muted lg:mt-4">
              Tap to flip
            </p>
          </div>

          {/* A magnetic pull on each control. Small enough that the target
              stays where the eye expects it; see Magnetic for the gating.
              The row sits under the flip hint, centred on the same axis as
              the card pair. When the stage is narrower than the pair the
              pills wrap to a centred stack. */}
          <div
            data-hero="cta"
            className="relative z-20 mt-6 flex flex-wrap items-center justify-center gap-3 md:gap-4"
          >
            <Magnetic max={8} strength={0.2}>
              <ButtonLink href="#work" variant="primary" size="hero" className="group">
                <span>View work</span>
                <Icon name="ArrowRight" size={20} className="nudge-right" />
              </ButtonLink>
            </Magnetic>

            {/* The CV control names its action rather than repeating the name
                that is already on screen. The aria-label keeps the CV as the
                accessible name. Both arrows trail the label and lean right on
                hover. The icon is an arrow, not a download: the pill opens the
                /cv page, and the PDF downloads live on that page. */}
            <Magnetic max={8} strength={0.2}>
              <CvLink
                ariaLabel={`Open the CV page, ${SITE.name}`}
                className="group inline-flex min-h-11 select-none items-center justify-center gap-2 whitespace-nowrap rounded-pill border-2 border-ink bg-transparent px-6 text-[0.95rem] font-medium tracking-tight text-ink transition-[background-color,color,transform] duration-200 ease-zine focus-visible:outline-signal hover:-translate-y-0.5 hover:bg-ink hover:text-paper active:translate-y-px active:scale-[0.98] lg:min-h-14 lg:px-8 lg:text-[1.0625rem] lg:font-semibold"
              >
                <span>Open CV</span>
                <Icon name="ArrowRight" size={20} className="nudge-right" />
              </CvLink>
            </Magnetic>
          </div>
        </div>
      </HeroIntro>
    </section>
  );
}
