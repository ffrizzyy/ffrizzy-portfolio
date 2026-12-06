import { Icon } from "@/components/shared/Icon";
import { SectionHeading } from "@/components/shared/decor";
import { Reveal } from "@/components/shared/Reveal";
import { TrackedLink } from "@/components/shared/TrackedLink";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import {
  getFeaturedWriting,
  getInstagramSeries,
  growthAccountList,
  growthList,
  mediumArticleList,
} from "@/lib/content";
import { LAYOUT, SITE } from "@/lib/constants";

import { WritingTabs } from "./WritingTabs";

/**
 * Writing and content, one section with two panels.
 *
 * The old page had a writing section and a separate audience-growth section,
 * each with its own carousel. They describe the same practice from two angles,
 * so they are one section now: Articles for the long-form work, Social for the
 * audience work and the Instagram series. The Substack and Medium pills sit
 * above the panels because both are where the articles publish.
 */
export function WritingSection() {
  return (
    <section id="writing" className={`${LAYOUT.section} border-t border-line`}>
      <div className={LAYOUT.container}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading>Writing and content.</SectionHeading>

          <Reveal delay={0.05} className="flex flex-wrap items-center gap-3">
            <TrackedLink
              href={SITE.substack}
              event={ANALYTICS_EVENTS.articleOutbound}
              eventProps={{ target: "substack" }}
              external
              className="group inline-flex h-10 items-center gap-2 rounded-pill border-2 border-ink px-4 text-sm font-medium text-ink transition-colors duration-200 ease-zine hover:bg-signal hover:text-on-signal"
            >
              Substack
              <Icon name="ArrowUpRight" size={16} className="nudge" />
            </TrackedLink>
            <TrackedLink
              href={SITE.medium}
              event={ANALYTICS_EVENTS.articleOutbound}
              eventProps={{ target: "medium" }}
              external
              className="group inline-flex h-10 items-center gap-2 rounded-pill border-2 border-ink px-4 text-sm font-medium text-ink transition-colors duration-200 ease-zine hover:bg-signal hover:text-on-signal"
            >
              Medium
              <Icon name="ArrowUpRight" size={16} className="nudge" />
            </TrackedLink>
          </Reveal>
        </div>

        <p className="mt-4 max-w-[65ch] text-base text-ink-muted">
          Long-form articles on LinkedIn and Medium, plus the Instagram series and the
          accounts they grew.
        </p>

        <WritingTabs
          article={getFeaturedWriting()}
          medium={mediumArticleList}
          growth={growthList}
          accounts={growthAccountList}
          series={getInstagramSeries()}
        />
      </div>
    </section>
  );
}
