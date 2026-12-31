import { HeroCard } from "@/components/home/HeroCard";
import { HeroIntro } from "@/components/home/HeroIntro";
import { NameCard } from "@/components/home/NameCard";
import { Icon } from "@/components/shared/Icon";
import { Magnetic } from "@/components/shared/Magnetic";
import { CvLink } from "@/components/shared/TrackedLink";
import { ButtonLink } from "@/components/ui/Button";
import { LAYOUT, SITE } from "@/lib/constants";

/**
 * Spec 4.1 hero, composed as an overlapping collage. From lg up the stage is a
 * single grid cell holding three layers, placed with margins derived from the
 * name's own type size (f = clamp(2rem, 6vw, 5rem)):
 *
 * - the name stacks in two lines on the left (FARREL 3.54em, FRIZZY 3.19em;
 *   block height 1.72em);
 * - the cards row is pushed right past FARREL's end and down ~0.48em, so the
 *   portrait's top-left corner tucks just past the end of "FARREL" near its
 *   baseline, while "FRIZZY" sits beside the portrait's slanted left edge —
 *   the cards interlock with the name block instead of sitting in a separate
 *   right column. The row is never started further left than 18.5rem, which
 *   keeps the CTAs clear of the portrait's slanted left edge at the narrowest
 *   lg width;
 * - the name card overlaps the portrait by a fifth (0.2 × portrait width),
 *   tilted the other way and dropped so it lands across the photo's lower-right;
 * - the CTAs sit in the left column directly under the name (~1.72em + 32px:
 *   the name block plus a gap), beside the portrait, so the left column reads
 *   name → controls with no dead gap.
 *
 * Below lg the same pieces simply flow: name, then the two cards centred in a
 * row, then the CTAs. There the headline steps up (clamp 2.5rem, 10vw, 4rem,
 * capped to meet the lg size) while the pair trims to 38% and 45%, so the name
 * still leads the hero instead of the cards. The hero shows only what the
 * cards do not: the name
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
        <div className="relative mx-auto w-full max-w-[72rem] lg:grid">
          <h1 className="relative z-0 font-display text-[clamp(2.5rem,10vw,4rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.04em] lg:col-start-1 lg:row-start-1 lg:text-[clamp(2rem,6vw,5rem)]">
            {NAME_LINES.map((line) => (
              <span key={line} className="block">
                <span data-hero="word" className="hero-word">
                  {line}
                </span>
              </span>
            ))}
          </h1>

          {/* The zine layer: the metal portrait plate (HeroCard) and the
              name-card pack's ring card (NameCard), tilted and tucked into the
              name block's lower-right corner. Spec 4.1 and 2.6.

              The rotation lives on a wrapper, not on the `data-hero` nodes:
              GSAP writes transforms on `portrait`, `photo` and `namecard`, and
              a class-based rotate on the same element would be overwritten.

              The wrapper is w-fit from lg up so the flip hint centred under it
              lines up with the card pair, not the wider stage. */}
          <div className="relative z-10 mt-6 lg:col-start-1 lg:row-start-1 lg:mt-[calc(0.48*clamp(2rem,6vw,5rem))] lg:ml-[max(calc(3.69*clamp(2rem,6vw,5rem)_+_16px),18.5rem)] lg:w-fit">
            <div className="flex items-center justify-center gap-3 sm:gap-5 lg:justify-start">
              <div
                data-hero="portrait"
                className="relative w-[38%] max-w-[21rem] shrink-0 lg:w-[22.5rem] lg:max-w-[min(22.5rem,32vw)]"
              >
                <div className="-rotate-[3deg]">
                  <div data-hero="photo">
                    <HeroCard />
                  </div>
                </div>
              </div>

              <div className="w-[45%] max-w-[24rem] shrink-0 rotate-[3deg] translate-y-4 lg:-ml-[5.6rem] lg:w-[26rem] lg:max-w-[min(26rem,38vw)] lg:translate-y-10">
                <div data-hero="namecard">
                  <NameCard />
                </div>
              </div>
            </div>

            <p className="mt-3 text-center font-mono text-[0.625rem] uppercase tracking-[0.16em] text-ink-muted lg:mt-4">
              Tap to flip
            </p>
          </div>

          {/* A 5px magnetic pull on each control. Small enough that the target
              stays where the eye expects it; see Magnetic for the gating.
              w-fit from lg up so the row's box stops at the pills and cannot
              shadow the portrait or name card in the grid cell (z-20). */}
          <div
            data-hero="cta"
            className="relative z-20 mt-8 flex flex-wrap items-center gap-3 md:mt-10 md:gap-4 lg:col-start-1 lg:row-start-1 lg:mt-[calc(1.72*clamp(2rem,6vw,5rem)_+_32px)] lg:w-fit lg:self-start"
          >
            <Magnetic>
              <ButtonLink href="#work" variant="primary" size="md">
                View work
              </ButtonLink>
            </Magnetic>

            {/* The CV control names its action rather than repeating the name
                that is already on screen. The aria-label keeps the CV as the
                accessible name. The icon is an arrow, not a download: the pill
                opens the /cv page, and the PDF downloads live on that page. */}
            <Magnetic>
              <CvLink
                ariaLabel={`Open the CV page, ${SITE.name}`}
                className="group inline-flex min-h-11 select-none items-center justify-center gap-2 whitespace-nowrap rounded-pill border-2 border-ink bg-transparent px-5 text-[0.95rem] font-medium tracking-tight text-ink transition-[background-color,transform] duration-200 ease-zine hover:bg-paper-sunken active:translate-y-px active:scale-[0.98]"
              >
                <Icon name="ArrowRight" size={18} className="nudge-right" />
                <span>Open CV</span>
              </CvLink>
            </Magnetic>
          </div>
        </div>
      </HeroIntro>
    </section>
  );
}
