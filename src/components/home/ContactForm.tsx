"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { Icon, type IconName } from "@/components/shared/Icon";
import { SectionHeading } from "@/components/shared/decor";
import { Reveal } from "@/components/shared/Reveal";
import { CvLink, TrackedLink } from "@/components/shared/TrackedLink";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { LAYOUT, SITE } from "@/lib/constants";

/**
 * Defers the contact form the way ReportMap defers Leaflet and
 * EvDciPanelDeferred defers Recharts.
 *
 * Why it needs a wrapper at all: `next/dynamic` with `ssr: false` is only
 * allowed inside a Client Component, and the Home page that renders this is a
 * Server Component.
 *
 * What this buys: the form is the only consumer of react-hook-form,
 * @hookform/resolvers/zod, zod, and @marsidev/react-turnstile in the whole
 * project, and it is the last section of the page. Leaving it eager put all
 * four libraries in the first load of a page whose visitor may never scroll
 * this far. With the split, the four move to a chunk that is fetched only after
 * the shell has painted.
 *
 * One caution for whoever measures this. These four libraries share a chunk
 * with Motion, which the layout's BackToTop still loads on the first paint, so
 * the split removes the form's own share rather than a whole file. The size of
 * that share cannot be read off statically; the split still keeps Turnstile and
 * the form stack off the first load, which is the point.
 *
 * The heading, the intro sentence, and the mailto link stay in this shell on
 * purpose. They are CSS-only, they cost nothing, and keeping them here means
 * the section still reads correctly and sits in the same place in the document
 * with JavaScript disabled, which a fully deferred section would not.
 *
 * The fallback reserves the widget's footprint with the form's own geometry
 * rather than a guessed height: the same `flex flex-col gap-5` the real form
 * uses, four label-plus-control pairs built from the same classes Field.tsx
 * uses, and the same `h-11` submit button. The control heights are read off
 * those classes rather than eyeballed: `border-[1.5px] px-3 py-2.5` around one
 * `text-[0.95rem]` line box at the body's 1.65 line-height is 42px, and
 * `rows={5}` is 156px. Labels are real `text-sm` text drawn transparent, so
 * they are 23.1px rather than a guess. Only Turnstile, whose height is not a
 * function of the form's own classes, is reserved explicitly. The fallback is
 * `aria-hidden` because it carries no information.
 */
const LABELS = ["Name", "Email", "Topic", "Message"];
const CONTROL_HEIGHTS = ["h-[42px]", "h-[42px]", "h-[42px]", "h-[156px]"];

/**
 * The direct routes beside the form. The footer repeats them as a directory,
 * which is deliberate: the contact section is where a reader decides how to
 * reach out, so the choices belong next to the form rather than a screen below.
 */
const DIRECT_ROUTES = [
  {
    key: "email",
    label: "Email",
    detail: SITE.email,
    href: `mailto:${SITE.email}`,
    icon: "EnvelopeSimple",
    external: false,
  },
  {
    key: "whatsapp",
    label: "WhatsApp",
    detail: "Message me directly",
    href: SITE.whatsapp,
    icon: "WhatsappLogo",
    external: true,
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    detail: "linkedin.com/in/ffrizzy",
    href: SITE.linkedin,
    icon: "LinkedinLogo",
    external: true,
  },
  {
    key: "github",
    label: "GitHub",
    detail: "github.com/ffrizzyy",
    href: SITE.github,
    icon: "GithubLogo",
    external: true,
  },
] as const satisfies ReadonlyArray<{
  key: string;
  label: string;
  detail: string;
  href: string;
  icon: IconName;
  external: boolean;
}>;

const ROUTE_ROW =
  "group flex items-center justify-between gap-4 py-3.5 text-ink transition-colors duration-200 ease-zine hover:text-signal";

function ContactFormFallback() {
  return (
    <div aria-hidden className="flex flex-col gap-5">
      {/* The label is the same `text-sm` at the body's 1.65 line-height as the
          real one, drawn transparent: 23.1px, not a guessed box. The control is
          `border-[1.5px] py-2.5` with the same line box, which is 42px for the
          input and the select, and rows={5} for the textarea. */}
      {LABELS.map((label, index) => (
        <div key={label} className="flex flex-col gap-2">
          <span className="block text-sm font-medium text-transparent">{label}</span>
          <span
            className={`block w-full animate-pulse border-[1.5px] border-line bg-paper-sunken ${CONTROL_HEIGHTS[index]}`}
          />
        </div>
      ))}

      {/* The Turnstile widget is the one part whose height is not a function of
          the form's own classes, so it is reserved explicitly at the widget's
          interactive height. Without this the container grew by 65px the moment
          the chunk arrived and pulled the mailto link and the footer up. */}
      <div className="h-[65px]" />

      <div>
        <span className="block h-11 w-28 animate-pulse rounded-pill border-2 border-line bg-paper-sunken" />
      </div>
    </div>
  );
}

const ContactFormInner = dynamic(
  () => import("./ContactFormInner").then((module) => module.ContactFormInner),
  { ssr: false, loading: () => <ContactFormFallback /> },
);

export function ContactForm() {
  // `next/dynamic` fetches its chunk as soon as the component mounts, which for
  // the last section of the page means Turnstile's script and widget start up
  // while the reader is still at the hero. That widget is the single largest
  // main-thread cost on first load, and most readers never reach this section.
  // Arming it when the section comes near the viewport moves that work off the
  // first paint without changing what the form does when it is reached.
  const shell = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (armed) return;
    const node = shell.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setArmed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setArmed(true);
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [armed]);

  return (
    <section id="contact" className={`${LAYOUT.section} border-t-2 border-ink`}>
      <div className={LAYOUT.container}>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div>
            <Reveal>
              <SectionHeading className="[&>h2]:max-w-[14ch]">
                Have a project or a role in mind?
              </SectionHeading>
              <p className="mt-4 max-w-[42ch] text-base text-ink-muted">
                Send a short note about what you need, or take one of the direct routes.
              </p>
            </Reveal>

            <Reveal delay={0.06} className="mt-8 border-t border-line">
              <ul className="flex flex-col">
                {DIRECT_ROUTES.map((route) => (
                  <li key={route.key} className="border-b border-line">
                    <TrackedLink
                      href={route.href}
                      event={ANALYTICS_EVENTS.contactOutbound}
                      eventProps={{ target: route.key }}
                      external={route.external}
                      className={ROUTE_ROW}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <Icon name={route.icon} size={18} className="shrink-0" />
                        <span className="flex min-w-0 flex-col">
                          <span className="text-sm font-medium">{route.label}</span>
                          <span className="truncate text-xs text-ink-muted">{route.detail}</span>
                        </span>
                      </span>
                      <Icon
                        name="ArrowUpRight"
                        size={16}
                        className="shrink-0 text-ink-muted transition-transform duration-200 ease-zine group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
                      />
                    </TrackedLink>
                  </li>
                ))}

                <li className="border-b border-line">
                  <CvLink ariaLabel="Open the CV page" className={ROUTE_ROW}>
                    <span className="flex min-w-0 items-center gap-3">
                      <Icon name="ArrowRight" size={18} className="shrink-0" />
                      <span className="flex min-w-0 flex-col">
                        <span className="text-sm font-medium">CV</span>
                        <span className="truncate text-xs text-ink-muted">
                          Experience, education, and skills
                        </span>
                      </span>
                    </span>
                    <Icon
                      name="ArrowUpRight"
                      size={16}
                      className="shrink-0 text-ink-muted transition-transform duration-200 ease-zine group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
                    />
                  </CvLink>
                </li>
              </ul>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <div ref={shell}>
              {armed ? <ContactFormInner /> : <ContactFormFallback />}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
