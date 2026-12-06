import Link from "next/link";

import { CountedPopover } from "@/components/shared/CountedPopover";
import { CountUp } from "@/components/shared/CountUp";
import { Reveal } from "@/components/shared/Reveal";
import { LAYOUT } from "@/lib/constants";
import { resolveStats } from "@/lib/content";
import { getRepos } from "@/lib/github.server";
import { getWorkProjects } from "@/lib/work.server";
import { cn, formatStat } from "@/lib/utils";

/**
 * The compact stats strip under the hero.
 *
 * The old grid gave every stat a section of its own height, an icon tile, an
 * illustration, a detail line, and a method link. Those details repeated what
 * the links already lead to, so the strip keeps only the number, its label, and
 * the method popover: one band, six cells, a hairline above and below.
 *
 * The number stays a real link target, because the label goes to the section or
 * page that proves it. The method trigger is the compact variant so it fits a
 * cell at six columns without wrapping.
 */
const ANIMATED = new Set(["projects", "repos", "followers"]);

export async function StatsStrip() {
  const [repos, projects] = await Promise.all([getRepos(), getWorkProjects()]);
  const stats = resolveStats(repos.length, projects.length);

  return (
    <section id="stats" aria-label="By the numbers" className="border-y border-line">
      <div
        className={cn(
          LAYOUT.container,
          "grid grid-cols-2 gap-y-6 py-6 sm:grid-cols-3 lg:grid-cols-6 lg:gap-y-0 lg:divide-x lg:divide-line",
        )}
      >
        {stats.map((stat, index) => {
          const animates = ANIMATED.has(stat.id);
          const labelClass =
            "text-sm font-medium text-ink underline decoration-line decoration-2 underline-offset-4 transition-[text-decoration-color,text-decoration-thickness] hover:decoration-signal hover:decoration-4";

          return (
            <Reveal
              as="article"
              key={stat.id}
              delay={index * 0.04}
              className={cn(
                "flex flex-col gap-2 lg:px-5",
                index === 0 && "lg:pl-0",
                index === stats.length - 1 && "lg:pr-0",
              )}
            >
              <p className="num flex items-baseline gap-1.5 text-2xl leading-none text-ink md:text-3xl">
                <span className="whitespace-nowrap">
                  {animates ? (
                    <CountUp
                      value={stat.value}
                      decimals={stat.decimals ?? 0}
                      suffix={stat.suffix ?? ""}
                      lowerBound={stat.kind === "lower-bound"}
                    />
                  ) : (
                    formatStat(stat.value, {
                      decimals: stat.decimals ?? 0,
                      suffix: stat.suffix ?? "",
                      lowerBound: stat.kind === "lower-bound",
                    })
                  )}
                </span>
                {stat.qualifier ? (
                  <span className="text-sm text-ink-muted">{stat.qualifier}</span>
                ) : null}
              </p>

              <div className="flex items-start gap-2">
                {stat.href.startsWith("/") ? (
                  <Link href={stat.href} className={labelClass}>
                    {stat.label}
                  </Link>
                ) : (
                  <a href={stat.href} className={labelClass}>
                    {stat.label}
                  </a>
                )}
                <CountedPopover
                  compact
                  method={stat.method}
                  asOf={stat.asOf}
                  label={stat.label}
                />
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
