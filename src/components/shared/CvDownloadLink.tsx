"use client";

import { Icon } from "@/components/shared/Icon";
import { ButtonLink } from "@/components/ui/Button";
import { ANALYTICS_EVENTS, track } from "@/lib/analytics";

/**
 * The /cv download buttons. A client leaf because the click handler has to run
 * in the browser; the CV page itself is a Server Component and cannot pass an
 * event handler to a plain anchor.
 */
export function CvDownloadLink({
  href,
  label,
  badge,
}: {
  href: string;
  label: string;
  badge: string;
}) {
  return (
    <ButtonLink
      href={href}
      variant="primary"
      size="md"
      onClick={() => track(ANALYTICS_EVENTS.cvDownload, { lang: badge.toLowerCase() })}
      /* Without this the accessible name runs the parts together as
         "Download CVEN", because the language badge is a separate span and text
         nodes concatenate with no space. */
      aria-label={label}
    >
      <Icon name="DownloadSimple" size={18} className="shrink-0" />
      Download CV
      <span aria-hidden className="num text-xs uppercase tracking-[0.12em] opacity-80">
        {badge}
      </span>
    </ButtonLink>
  );
}
