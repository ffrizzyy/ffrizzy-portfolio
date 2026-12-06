"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";

import { CoverImage } from "@/components/shared/CoverImage";
import { Icon } from "@/components/shared/Icon";
import { TrackedLink } from "@/components/shared/TrackedLink";
import { TagChip } from "@/components/ui/Chip";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { SITE } from "@/lib/constants";
import type {
  GrowthAccount,
  GrowthSlide,
  MediumArticle,
  WritingItem,
} from "@/content/schema";
import { cn } from "@/lib/utils";

/**
 * Writing and content, in two tabs.
 *
 * Articles holds the long-form work: the featured LinkedIn piece and the Medium
 * stories. Social holds the audience work: the accounts grown, the three growth
 * stories, and the Instagram series. The two used to sit in separate sections
 * with a carousel each; one section with two panels keeps the same claims
 * without making a reader scroll past the format they did not come for.
 *
 * APG tabs: only the selected tab is in the tab order, the arrow keys move both
 * focus and selection, and each panel names its tab. The panel is focusable so a
 * keyboard reader can scroll it without tabbing through every link first.
 */
const TABS = [
  { id: "articles", label: "Articles" },
  { id: "social", label: "Social" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function WritingTabs({
  article,
  medium,
  growth,
  accounts,
  series,
}: {
  article?: WritingItem;
  medium: MediumArticle[];
  growth: GrowthSlide[];
  accounts: GrowthAccount[];
  series: WritingItem[];
}) {
  const [active, setActive] = useState<TabId>("articles");
  const baseId = useId();
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    articles: null,
    social: null,
  });

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = TABS.findIndex((tab) => tab.id === active);
    let next: number;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = (current + 1) % TABS.length;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = (current - 1 + TABS.length) % TABS.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = TABS.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const tab = TABS[next];
    if (!tab) return;
    setActive(tab.id);
    tabRefs.current[tab.id]?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Writing and content"
        onKeyDown={onKeyDown}
        className="mt-8 inline-flex items-center gap-1 rounded-pill border-2 border-ink p-1"
      >
        {TABS.map((tab) => {
          const selected = active === tab.id;

          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[tab.id] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.id)}
              className={cn(
                "rounded-pill px-4 py-2 text-sm font-medium transition-colors duration-200 ease-zine",
                selected
                  ? "bg-signal text-on-signal"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {active === "articles" ? (
        <div
          role="tabpanel"
          id={`${baseId}-panel-articles`}
          aria-labelledby={`${baseId}-tab-articles`}
          tabIndex={0}
          className="mt-8"
        >
          {article?.url ? (
            <TrackedLink
              href={article.url}
              event={ANALYTICS_EVENTS.articleOutbound}
              eventProps={{ target: article.id }}
              external
              className="block border-2 border-ink bg-signal p-6 text-on-signal shadow-hard transition-transform duration-200 ease-zine hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_0_var(--shadow-color)] md:p-10"
            >
              <ul className="flex flex-wrap gap-2">
                <li>
                  <TagChip className="border-on-signal text-on-signal">LinkedIn</TagChip>
                </li>
                <li>
                  <TagChip className="border-on-signal text-on-signal">Bahasa Indonesia</TagChip>
                </li>
              </ul>

              <h3 className="mt-5 text-2xl md:text-4xl">{article.title}</h3>

              <p className="num mt-3 text-xs uppercase tracking-[0.14em]">{article.date}</p>

              <p className="mt-4 max-w-[65ch] text-base">{article.description}</p>
            </TrackedLink>
          ) : null}

          <div className="mt-10">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-muted">
              Medium stories
            </p>

            <ul className="mt-4 grid gap-4 md:grid-cols-2">
              {medium.map((story) => (
                <li key={story.id}>
                  <TrackedLink
                    href={story.url}
                    event={ANALYTICS_EVENTS.articleOutbound}
                    eventProps={{ target: story.id }}
                    external
                    className="group flex h-full flex-col justify-between gap-6 border-2 border-ink bg-paper-raised p-6 transition-colors duration-200 ease-zine hover:bg-paper-sunken"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <span className="font-mono text-xs uppercase tracking-[0.14em] text-ink-muted">
                          Medium
                        </span>
                        <Icon
                          name="ArrowUpRight"
                          size={18}
                          className="shrink-0 transition-transform duration-200 ease-zine group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </div>
                      <h4 className="mt-4 text-xl md:text-2xl">{story.title}</h4>
                      <p className="mt-3 text-sm text-ink-muted">{story.description}</p>
                    </div>

                    <p className="num text-xs uppercase tracking-[0.14em] text-ink-muted">
                      {story.date}
                    </p>
                  </TrackedLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div
          role="tabpanel"
          id={`${baseId}-panel-social`}
          aria-labelledby={`${baseId}-tab-social`}
          tabIndex={0}
          className="mt-8"
        >
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-muted">
            Audience growth
          </p>

          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {growth.map((slide) => (
              <li key={slide.id}>
                <article className="flex h-full flex-col gap-2 border-2 border-ink bg-paper-raised p-5">
                  <p className="num text-[0.65rem] uppercase tracking-[0.16em] text-ink-muted">
                    {slide.role}
                  </p>
                  <h4 className="font-display text-lg font-extrabold tracking-tight text-ink">
                    {slide.org}
                  </h4>
                  <p className="num text-3xl leading-none text-ink">{slide.peakLabel}</p>
                  <p className="text-xs text-ink-muted">{slide.subLine}</p>
                  <p className="text-sm text-ink-muted">{slide.sentence}</p>
                </article>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-muted">
              Accounts I helped grow
            </p>

            <ul className="mt-3 flex flex-wrap gap-2.5">
              {accounts.map((account) => (
                <li key={account.id}>
                  <TrackedLink
                    href={account.url}
                    event={ANALYTICS_EVENTS.socialOutbound}
                    eventProps={{ target: account.id }}
                    external
                    className="group inline-flex h-9 items-center gap-2 rounded-pill border-2 border-ink px-3.5 text-sm text-ink transition-colors duration-200 ease-zine hover:bg-signal hover:text-on-signal"
                  >
                    <Icon name="InstagramLogo" size={16} className="shrink-0" />
                    <span className="font-medium">{account.handle}</span>
                    <span className="text-xs text-ink-muted transition-colors group-hover:text-on-signal">
                      {account.org}
                    </span>
                  </TrackedLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-muted">
                Instagram series
              </p>
              <TrackedLink
                href={SITE.instagram}
                event={ANALYTICS_EVENTS.socialOutbound}
                eventProps={{ target: "instagram-series" }}
                external
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4"
              >
                All posts on Instagram
                <Icon name="ArrowUpRight" size={16} className="nudge" />
              </TrackedLink>
            </div>

            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {series.map((item) => (
                <li key={item.id}>
                  <article className="flex h-full flex-col border-2 border-ink bg-paper-raised">
                    <div className="relative aspect-[4/5] border-b-2 border-ink">
                      <CoverImage
                        src={item.cover}
                        alt={`${item.title} Instagram post card`}
                        sizes="(min-width: 1024px) 22vw, (min-width: 640px) 44vw, 100vw"
                      />
                    </div>

                    <div className="flex flex-1 flex-col gap-1.5 p-4">
                      {item.date ? (
                        <p className="num text-[0.65rem] uppercase tracking-[0.14em] text-ink-muted">
                          {item.date}
                        </p>
                      ) : null}
                      <h4 className="text-base font-medium text-ink">{item.title}</h4>
                      <p className="text-xs text-ink-muted">{item.description}</p>

                      {item.url ? (
                        <TrackedLink
                          href={item.url}
                          event={ANALYTICS_EVENTS.articleOutbound}
                          eventProps={{ target: item.id }}
                          external
                          className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-medium text-ink underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4"
                        >
                          Open on Instagram
                          <Icon name="ArrowUpRight" size={14} className="nudge" />
                        </TrackedLink>
                      ) : (
                        <p className="mt-auto pt-3 text-xs text-ink-muted">Post link pending.</p>
                      )}
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
