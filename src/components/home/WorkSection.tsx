import Link from "next/link";

import { CoverImage } from "@/components/shared/CoverImage";
import { Icon } from "@/components/shared/Icon";
import { SectionHeading } from "@/components/shared/decor";
import { TrackedLink } from "@/components/shared/TrackedLink";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { LAYOUT, SITE } from "@/lib/constants";
import { featuredProjects, projectList } from "@/lib/content";
import { summarizeRepos } from "@/lib/github.server";
import { getRepoCards } from "@/lib/work.server";
import { formatMonthYear } from "@/lib/utils";
import type { ProjectType } from "@/content/schema";

/**
 * Selected work, in two tiers.
 *
 * The five featured case studies lead as full rows: a cover, the title, the
 * outcome, and the type and period. Beneath them the public repositories sit in
 * one compact table, newest push first, each linking across to its case study.
 * The one duplicate the split would create is removed, so a featured project
 * does not appear again in the table below it.
 *
 * Four curated case studies have no public repository, so a single "more case
 * studies" line closes the section and keeps every project reachable from Home.
 * The old filterable eighteen-row index and the bento card grid are gone; this
 * reads as a portfolio index, not as a directory dump.
 */
const TYPE_LABEL: Record<ProjectType, string> = {
  build: "Build",
  data: "Data",
  research: "Research",
  design: "Design",
  content: "Content",
};

export async function WorkSection() {
  const allRepos = await getRepoCards();
  const stats = summarizeRepos(allRepos);
  const featuredSlugs = new Set(featuredProjects.map((project) => project.slug));
  const repos = allRepos.filter(
    (repo) => !repo.projectSlug || !featuredSlugs.has(repo.projectSlug),
  );
  const repoSources = new Set(
    allRepos.map((repo) => repo.projectSlug).filter((slug): slug is string => Boolean(slug)),
  );
  const moreCaseStudies = projectList.filter(
    (project) => !featuredSlugs.has(project.slug) && !repoSources.has(project.slug),
  );

  return (
    <section id="work" className={`${LAYOUT.section} border-t border-line`}>
      <div className={LAYOUT.container}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading>Selected work.</SectionHeading>
          <p className="num text-xs uppercase tracking-[0.16em] text-ink-muted">
            {featuredProjects.length} featured / {allRepos.length} open source
          </p>
        </div>

        <ol className="mt-10 border-t border-line">
          {featuredProjects.map((project, index) => (
            <li key={project.slug} className="border-b border-line">
              <Link
                href={`/work/${project.slug}`}
                className="group grid grid-cols-[5.5rem_1fr] items-center gap-5 py-5 md:grid-cols-[7.5rem_1fr_2rem] md:gap-8 md:py-7"
              >
                <div className="relative aspect-[4/3] overflow-hidden border border-line bg-paper-raised">
                  {project.cover ? (
                    <CoverImage
                      src={project.cover}
                      alt={`${project.title} case study cover`}
                      sizes="(min-width: 768px) 14vw, 25vw"
                      className="transition-transform duration-300 ease-zine group-hover:scale-[1.04]"
                    />
                  ) : (
                    <span className="grid h-full place-items-center text-ink-muted">
                      <Icon name="Stack" size={24} />
                    </span>
                  )}
                </div>

                <div className="flex min-w-0 flex-col gap-1.5">
                  <p className="num text-[0.65rem] uppercase tracking-[0.16em] text-ink-muted">
                    {String(index + 1).padStart(2, "0")} / {TYPE_LABEL[project.type]} /{" "}
                    {project.period}
                  </p>
                  <h3 className="text-xl font-display font-extrabold tracking-tight text-ink decoration-signal decoration-2 underline-offset-4 group-hover:underline md:text-3xl">
                    {project.title}
                  </h3>
                  <p className="max-w-[65ch] text-sm text-ink-muted md:text-base">
                    {project.outcome}
                  </p>
                </div>

                <span
                  aria-hidden
                  className="hidden justify-self-end text-ink opacity-0 transition-[opacity,transform] duration-200 ease-zine group-hover:opacity-100 md:block md:-translate-x-2 md:group-hover:translate-x-0"
                >
                  <Icon name="ArrowRight" size={20} />
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <div className="mt-20 flex flex-wrap items-end justify-between gap-4">
          <h3 className="text-2xl md:text-3xl">Open source.</h3>
          <p className="num text-xs uppercase tracking-[0.16em] text-ink-muted">
            {repos.length} of {stats.total} public repositories / {stats.languages.length}{" "}
            {stats.languages.length === 1 ? "language" : "languages"}
          </p>
        </div>

        <p className="mt-3 max-w-[65ch] text-sm text-ink-muted">
          Public repositories from GitHub, newest push first. Each links to its case study
          where one exists.
        </p>

        <ul className="mt-8 border-t border-line">
          {repos.map((repo) => {
            const pushed = formatMonthYear(repo.pushedAt);

            return (
              <li key={repo.name} className="border-b border-line">
                <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3.5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)_6rem_7rem_auto]">
                  <div className="min-w-0">
                    <TrackedLink
                      href={repo.url}
                      event={ANALYTICS_EVENTS.projectOutbound}
                      eventProps={{ target: "github-repo" }}
                      external
                      ariaLabel={`${repo.name} on GitHub`}
                      className="group inline-flex min-w-0 items-center gap-2 text-sm font-medium text-ink"
                    >
                      <Icon name="GithubLogo" size={16} className="shrink-0" />
                      <span className="truncate underline decoration-transparent decoration-2 underline-offset-4 group-hover:decoration-signal">
                        {repo.name}
                      </span>
                      <Icon
                        name="ArrowUpRight"
                        size={14}
                        className="nudge shrink-0 text-ink-muted"
                      />
                    </TrackedLink>
                    <p className="mt-0.5 truncate text-xs text-ink-muted md:hidden">
                      {repo.description}
                    </p>
                  </div>

                  <p className="hidden truncate text-xs text-ink-muted md:block">
                    {repo.description}
                  </p>

                  <span className="num hidden text-[0.7rem] uppercase tracking-[0.12em] text-ink-muted md:block">
                    {repo.language ?? "Repo"}
                  </span>

                  <span className="num hidden text-xs text-ink-muted md:block">
                    {pushed || "Not pushed"}
                  </span>

                  <div className="flex items-center justify-end gap-3">
                    {repo.homepage ? (
                      <TrackedLink
                        href={repo.homepage}
                        event={ANALYTICS_EVENTS.projectOutbound}
                        eventProps={{ target: "github-repo-live" }}
                        external
                        ariaLabel={`${repo.name} live site`}
                        className="text-ink-muted transition-colors hover:text-signal"
                      >
                        <Icon name="Globe" size={16} />
                      </TrackedLink>
                    ) : null}

                    {repo.projectSlug ? (
                      <Link
                        href={`/work/${repo.projectSlug}`}
                        className="whitespace-nowrap text-xs font-medium text-ink underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4"
                      >
                        Case study
                      </Link>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {moreCaseStudies.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <p className="num text-[0.65rem] uppercase tracking-[0.16em] text-ink-muted">
              More case studies
            </p>
            <ul className="flex flex-wrap gap-x-4 gap-y-2">
              {moreCaseStudies.map((project) => (
                <li key={project.slug}>
                  <Link
                    href={`/work/${project.slug}`}
                    className="text-sm text-ink underline decoration-line decoration-2 underline-offset-4 transition-colors hover:decoration-signal"
                  >
                    {project.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
          <TrackedLink
            href={SITE.github}
            event={ANALYTICS_EVENTS.projectOutbound}
            eventProps={{ target: "github-profile" }}
            external
            className="touch-target group inline-flex items-center gap-1.5 text-base font-medium text-ink underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4"
          >
            All repositories on GitHub
            <Icon name="ArrowUpRight" size={18} className="nudge" />
          </TrackedLink>

          <p className="num text-xs uppercase tracking-[0.14em] text-ink-muted">
            Synced from GitHub / cached daily
            {stats.latestPush ? ` / latest push ${formatMonthYear(stats.latestPush)}` : ""}
          </p>
        </div>
      </div>
    </section>
  );
}
