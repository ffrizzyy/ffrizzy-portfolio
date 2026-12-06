"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { track, type AnalyticsEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/**
 * Links that fire one of the stable analytics events from spec 6 before
 * navigating. Kept as a client leaf so the surrounding layout stays a Server
 * Component.
 *
 * External destinations stay plain anchors, with the target and rel they need.
 * Internal ones go through next/link.
 */
export function TrackedLink({
  href,
  event,
  eventProps,
  children,
  className,
  external = false,
  ariaLabel,
}: {
  href: string;
  event: AnalyticsEvent;
  eventProps?: Record<string, string>;
  children: ReactNode;
  className?: string;
  external?: boolean;
  ariaLabel?: string;
}) {
  if (external) {
    return (
      <a
        href={href}
        aria-label={ariaLabel}
        className={cn(className)}
        onClick={() => track(event, eventProps)}
        target="_blank"
        rel="noreferrer noopener"
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={cn(className)}
      onClick={() => track(event, eventProps)}
    >
      {children}
    </Link>
  );
}

/**
 * Spec 6: opens the CV page. Opening the page is not a download, so this fires
 * no event; cv_download belongs to the PDF links on /cv, which know their
 * language.
 */
export function CvLink({
  children,
  className,
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <Link href="/cv" className={cn(className)} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}
