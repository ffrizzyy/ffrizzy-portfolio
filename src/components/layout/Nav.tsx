"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";

import { BrandLockup, BrandMark } from "@/components/shared/Brand";
import { Icon } from "@/components/shared/Icon";
import { SOCIAL_LINKS, SocialIconLink } from "@/components/shared/SocialLinks";
import { ThemeSwitch } from "@/components/shared/ThemeSwitch";
import { isRouteHref, LAYOUT, NAV_LINKS, SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * Floating glass navigation.
 *
 * Spec 2.7 originally specified a 64px bar that scrolls away, and listed a
 * sticky header as a later addition. This is that later addition: a fixed,
 * rounded, translucent bar that follows the reader, thickens once content is
 * passing underneath, and marks which section is currently in view.
 *
 * It reads no scroll position. The compact state comes from an
 * IntersectionObserver on a sentinel at the top of the document, and the active
 * section from an IntersectionObserver over the nav targets, so spec 2.8's ban
 * on scroll listeners still holds and nothing runs per frame.
 */
export function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const pathname = usePathname();

  // "Has the page moved at all?" A one-pixel sentinel answers that without a
  // scroll handler.
  useEffect(() => {
    const sentinel = document.getElementById("nav-sentinel");
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setScrolled(!entry.isIntersecting);
      },
      { threshold: 0 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Which nav target is in the reading band. The negative root margin shrinks
  // the viewport to a strip around the middle, so a section becomes current
  // when it reaches the centre of the screen rather than the moment it appears.
  // Route entries (About) are not anchors on this page, so they are filtered
  // out here: their active state comes from the pathname instead.
  useEffect(() => {
    if (pathname !== "/") {
      setActive(null);
      return;
    }

    const targets = NAV_LINKS.filter((link) => !isRouteHref(link.href))
      .map((link) => document.getElementById(link.href.slice(1)))
      .filter((element): element is HTMLElement => element !== null);
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (first) setActive(first.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [pathname]);

  /**
   * The nav targets are anchors on the one long Home page. Off Home they have
   * to become absolute links back to it.
   *
   * This was a real bug: on /cv and on a case study the links stayed as bare
   * `#work` fragments, the browser could not scroll to an id that does not
   * exist on that document, and nothing happened at all. The reader was
   * stranded on the page they were already on.
   *
   * About is the one entry that is a route rather than an anchor, so it is
   * handed back untouched and rendered as a Next Link: it never becomes a
   * `/#about` style fragment, because there is no such section.
   */
  const onHome = pathname === "/";
  const hrefFor = (anchor: string) =>
    isRouteHref(anchor) ? anchor : onHome ? anchor : `/${anchor}`;

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className={cn(LAYOUT.container, "nav-drop")}>
        <div
          className={cn(
            // mt-5 is LAYOUT.navOffset (20px) spelled out. A Tailwind class has
            // to be a literal string, so the constant cannot be interpolated
            // here. Previously the bar carried no top margin at all, which is
            // why it sat flush against the top edge.
            "glass relative mt-5 flex items-center justify-between gap-3 rounded-pill px-3 transition-[height,box-shadow,background-color] duration-300 ease-zine md:px-5",
            scrolled ? "glass-scrolled h-12 shadow-[0_12px_34px_-16px_rgba(0,0,0,0.4)]" : "h-14",
          )}
        >
          <Link
            href="/"
            aria-label={`${SITE.shortName}, home`}
            className="group rounded-pill px-1 py-1 text-ink transition-colors duration-200 ease-zine hover:text-signal"
          >
            <BrandMark className="h-7 w-auto md:hidden" />
            <BrandLockup className="hidden h-7 w-auto md:block" />
          </Link>

          <nav aria-label="Sections" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV_LINKS.map((link) => {
                const route = isRouteHref(link.href);
                const isActive = route ? pathname === link.href : active === link.href.slice(1);

                const className = cn(
                  "group relative block rounded-pill px-2 py-1.5 text-sm font-medium transition-colors duration-200 ease-zine lg:px-3",
                  isActive ? "text-ink" : "text-ink-muted hover:text-ink",
                );

                const underline = (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-x-3 bottom-0.5 h-0.5 origin-left rounded-pill bg-signal transition-transform duration-300 ease-zine",
                      isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                    )}
                  />
                );

                return (
                  <li key={link.href}>
                    {route ? (
                      <Link
                        href={link.href}
                        aria-current={isActive ? "page" : undefined}
                        className={className}
                      >
                        {link.label}
                        {underline}
                      </Link>
                    ) : (
                      <a
                        href={hrefFor(link.href)}
                        aria-current={isActive ? "true" : undefined}
                        className={className}
                      >
                        {link.label}
                        {underline}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <ThemeSwitch />
            </div>

            <Dialog.Root open={open} onOpenChange={setOpen}>
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  aria-label="Open menu"
                  className="group grid size-10 place-items-center rounded-pill border-2 border-ink bg-paper-raised text-ink shadow-hard transition-[background-color,color,box-shadow,transform] duration-200 ease-zine hover:bg-signal hover:text-on-signal active:translate-y-px active:shadow-none md:hidden"
                >
                  <Icon name="List" size={20} />
                </button>
              </Dialog.Trigger>

              <Dialog.Portal>
                <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm" />
                <Dialog.Content className="dialog-content fixed inset-0 z-50 flex flex-col overflow-y-auto bg-paper px-5 pb-[calc(1.75rem+env(safe-area-inset-bottom))] pt-5 [@media(max-height:700px)]:pt-4">
                  <div className="flex items-center justify-between">
                    <Dialog.Title className="sr-only">{SITE.shortName}</Dialog.Title>
                    <BrandLockup className="h-7 w-auto text-ink" />
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Close menu"
                        className="grid size-11 place-items-center rounded-pill border-2 border-ink bg-paper-raised text-ink shadow-hard transition-[background-color,color,box-shadow,transform] duration-200 ease-zine hover:bg-signal hover:text-on-signal active:translate-y-px active:shadow-none"
                      >
                        <Icon name="X" size={20} />
                      </button>
                    </Dialog.Close>
                  </div>

                  <Dialog.Description className="mt-8 font-mono text-xs uppercase tracking-[0.18em] text-ink-muted [@media(max-height:700px)]:mt-5">
                    Pick a place
                  </Dialog.Description>

                  <nav aria-label="Sections" className="mt-3">
                    <ul className="flex flex-col gap-3 [@media(max-height:700px)]:gap-2">
                      {NAV_LINKS.map((link, index) => {
                        const route = isRouteHref(link.href);
                        const className =
                          "menu-bubble-link group flex min-h-[4.5rem] items-center justify-between gap-4 rounded-pill border-2 border-ink bg-paper-raised px-5 py-3 shadow-hard transition-[background-color,color,box-shadow,transform] duration-200 ease-zine hover:bg-signal hover:text-on-signal hover:shadow-none active:translate-y-px [@media(max-height:700px)]:min-h-14 [@media(max-height:700px)]:px-4 [@media(max-height:700px)]:py-2";

                        const content = (
                          <>
                            <span className="flex items-baseline gap-3">
                              <span className="num text-[0.65rem] tracking-[0.16em] opacity-60">
                                {String(index + 1).padStart(2, "0")}
                              </span>
                              <span className="font-display text-3xl font-extrabold tracking-tight [@media(max-height:700px)]:text-2xl">
                                {link.label}
                              </span>
                            </span>
                            <span className="grid size-10 shrink-0 place-items-center rounded-pill border-2 border-current opacity-70 transition-transform duration-200 ease-zine group-hover:rotate-12 group-hover:opacity-100 [@media(max-height:700px)]:size-9">
                              <Icon name={link.icon} size={20} />
                            </span>
                          </>
                        );

                        return (
                          <li
                            key={link.href}
                            className="menu-bubble"
                            style={
                              {
                                "--bubble-delay": `${90 + index * 70}ms`,
                                "--bubble-tilt": index % 2 === 0 ? "-1.4deg" : "1.4deg",
                              } as CSSProperties
                            }
                          >
                            {route ? (
                              <Link
                                href={link.href}
                                onClick={() => setOpen(false)}
                                aria-current={pathname === link.href ? "page" : undefined}
                                className={className}
                              >
                                {content}
                              </Link>
                            ) : (
                              <a
                                href={hrefFor(link.href)}
                                onClick={() => setOpen(false)}
                                className={className}
                              >
                                {content}
                              </a>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </nav>

                  <div className="mt-auto flex flex-col gap-4 pt-10 [@media(max-height:700px)]:gap-3 [@media(max-height:700px)]:pt-6">
                    <div className="flex items-center justify-between rounded-pill border-2 border-ink px-4 py-2">
                      <span className="font-mono text-xs uppercase tracking-[0.18em] text-ink-muted">
                        Theme
                      </span>
                      <ThemeSwitch />
                    </div>

                    <ul className="flex items-center justify-between gap-2">
                      {SOCIAL_LINKS.map((link) => (
                        <li key={link.key}>
                          <SocialIconLink
                            link={link}
                            className="grid size-12 place-items-center rounded-pill border-2 border-ink bg-paper-raised text-ink shadow-hard transition-[background-color,color,box-shadow,transform] duration-200 ease-zine hover:bg-signal hover:text-on-signal active:translate-y-px active:shadow-none [@media(max-height:700px)]:size-11"
                          />
                        </li>
                      ))}
                    </ul>

                    <a
                      href={`mailto:${SITE.email}`}
                      onClick={() => setOpen(false)}
                      className="flex min-h-[3rem] items-center justify-center gap-2 rounded-pill border-2 border-ink bg-signal px-5 text-[0.95rem] font-medium text-on-signal shadow-[4px_4px_0_0_var(--shadow-color)] transition-[box-shadow,transform] duration-200 ease-zine hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--shadow-color)] active:translate-y-px active:shadow-none [@media(max-height:700px)]:min-h-11"
                    >
                      <Icon name="EnvelopeSimple" size={18} />
                      Email me
                    </a>
                  </div>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>

          {/* Scroll progress. Driven by a CSS scroll timeline, so it costs no
              JavaScript at all. */}
          <span
            aria-hidden
            className="scroll-progress absolute inset-x-4 bottom-0 h-0.5 rounded-pill bg-signal"
          />
        </div>
      </div>
    </header>
  );
}
