import Link from "next/link";

import { BrandLockup } from "@/components/shared/Brand";
import { Icon } from "@/components/shared/Icon";
import { SOCIAL_LINKS, SocialIconLink } from "@/components/shared/SocialLinks";
import { CvLink, TrackedLink } from "@/components/shared/TrackedLink";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { LAYOUT, SITE } from "@/lib/constants";

/**
 * Spec 2.7 footer: the lockup on its own line, then a single row with the
 * copyright left and the contact routes right. No version string, no locale or
 * time strip.
 *
 * The lockup above the hairline gives the wordmark a home outside the floating
 * nav. The email address lives here rather than in the contact section, so
 * every route to reach the owner sits in one place: a mail icon with the
 * address, then GitHub, LinkedIn, Instagram, and WhatsApp as icon-only links,
 * then the CV. The social links are icon-only because a reader recognises the
 * marks faster than the words, and each carries an aria-label so the name is
 * still announced. The email and the CV keep their text: an address a reader
 * may want to copy, and an action an icon alone would not explain.
 */
export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className={`${LAYOUT.container} flex flex-col gap-8 py-10`}>
        <Link
          href="/"
          aria-label={`${SITE.shortName}, home`}
          className="w-fit text-ink transition-colors duration-200 ease-zine hover:text-signal"
        >
          <BrandLockup className="h-14 w-auto sm:h-16" />
        </Link>

        <div className="flex flex-col gap-4 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-muted">
            {`© ${new Date().getFullYear()} ${SITE.copyrightName}`}
          </p>

          {/* Three deliberate rows on a phone (email, socials, CV) instead of a
              wrap that orphaned WhatsApp next to View CV. From sm up the three
              groups sit on one line again. */}
          <div className="flex flex-col items-start gap-4 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-3">
            <TrackedLink
              href={`mailto:${SITE.email}`}
              event={ANALYTICS_EVENTS.contactOutbound}
              eventProps={{ target: "email" }}
              ariaLabel={`Email ${SITE.email}`}
              className="touch-target group inline-flex items-center gap-2 text-ink transition-colors duration-200 ease-zine hover:text-signal"
            >
              <Icon name="EnvelopeSimple" size={18} />
              <span className="underline decoration-signal decoration-2 underline-offset-4 group-hover:decoration-4">
                {SITE.email}
              </span>
            </TrackedLink>

            <ul aria-label="Social accounts" className="flex items-center gap-5 sm:gap-4">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.key}>
                  <SocialIconLink
                    link={link}
                    className="touch-target grid size-9 place-items-center rounded-pill border-2 border-ink text-ink transition-colors duration-200 ease-zine hover:bg-signal hover:text-on-signal"
                  />
                </li>
              ))}
            </ul>

            <CvLink
              ariaLabel="View CV"
              className="touch-target group inline-flex items-center gap-2 text-ink transition-colors duration-200 ease-zine hover:text-signal"
            >
              <Icon name="Eye" size={18} />
              <span className="underline decoration-signal decoration-2 underline-offset-4 group-hover:decoration-4">
                View CV
              </span>
            </CvLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
