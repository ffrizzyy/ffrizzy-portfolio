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
 * Selected work, as a bento and a card wall.
 *
 * The five featured case studies lead as a bento: the newest takes a wide
 * cell, the other four share the rest, and every card carries its cover, its
 * number, its type, and the outcome. Beneath them the public repositories sit
 * in a three-column card wall with the language, the fork count, and the last
 * push date, each card linking to the repository and to its case study where
 * one exists. The one duplicate the split would create is removed, so a
 * featured project does not appear again below.
 *
 * Four curated case studies have no public repository, so a single "more case
 * studies" line closes the section and keeps every project reachable from Home.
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

        <ul className="mt-10 grid gap-4 md:grid-cols-2">
          {featuredProjects.map((project, index) => {
            const lead = index === 0;

            return (
              <li key={project.slug} className={lead ? "md:col-span-2" : undefined}>
                <Link
                  href={`/work/${project.slug}`}
                  className={`group flex h-full flex-col overflow-hidden border border-line bg-paper-raised transition-[transform,box-shadow,border-color] duration-200 ease-zine hover:-translate-y-1 hover:border-ink hover:shadow-hard ${
                    lead ? "md:grid md:grid-cols-[1.15fr_1fr]" : ""
                  }`}
                >
                  <div
                    className={`relative overflow-hidden bg-paper-sunken ${
                      lead
                        ? "aspect-[16/9] border-b border-line md:aspect-auto md:h-full md:border-b-0 md:border-r"
                        : "aspect-[4/3] border-b border-line"
                    }`}
                  >
                    {project.cover ? (
                      <CoverImage
                        src={project.cover}
                        alt={`${project.title} case study cover`}
                        sizes={
                          lead
                            ? "(min-width: 768px) 55vw, 100vw"
                            : "(min-width: 768px) 50vw, 100vw"
                        }
                        className="transition-transform duration-300 ease-zine group-hover:scale-[1.03]"
                      />
                    ) : (
                      <span className="grid h-full place-items-center text-ink-muted">
                        <Icon name="Stack" size={28} />
                      </span>
                    )}

                    <span className="num absolute left-3 top-3 grid size-8 place-items-center border border-ink bg-paper text-[0.65rem] font-medium text-ink">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="absolute right-3 top-3 border border-ink bg-signal px-2 py-1 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-on-signal">
                      {TYPE_LABEL[project.type]}
                    </span>
                  </div>

                  <div
                    className={`flex flex-1 flex-col gap-2 p-4 md:p-5 ${
                      lead ? "md:justify-center md:p-8" : ""
                    }`}
                  >
                    <p className="num text-[0.62rem] uppercase tracking-[0.16em] text-ink-muted">
                      {project.period}
                    </p>
                    <h3
                      className={`font-display font-extrabold tracking-tight text-ink decoration-signal decoration-2 underline-offset-4 group-hover:underline ${
                        lead ? "text-2xl md:text-4xl" : "text-xl"
                      }`}
                    >
                      {project.title}
                    </h3>
                    <p className="line-clamp-3 text-sm text-ink-muted">{project.outcome}</p>
                    <span
                      className={`inline-flex items-center gap-1.5 pt-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink ${
                        lead ? "" : "mt-auto"
                      }`}
                    >
                      Read case study
                      <Icon name="ArrowUpRight" size={14} className="nudge" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <div id="open-source" className="mt-20 flex flex-wrap items-end justify-between gap-4">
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

        <ul className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {repos.map((repo) => {
            const pushed = formatMonthYear(repo.pushedAt);

            return (
              <li
                key={repo.name}
                className="group flex h-full flex-col gap-3 border border-line bg-paper-raised p-4 transition-[transform,box-shadow,border-color] duration-200 ease-zine hover:-translate-y-0.5 hover:border-ink hover:shadow-hard"
              >
                <div className="flex items-start justify-between gap-3">
                  <TrackedLink
                    href={repo.url}
                    event={ANALYTICS_EVENTS.projectOutbound}
                    eventProps={{ target: "github-repo" }}
                    external
                    ariaLabel={`${repo.name} on GitHub`}
                    className="inline-flex min-w-0 items-center gap-2 text-sm font-semibold text-ink"
                  >
                    <Icon name="GithubLogo" size={15} className="shrink-0" />
                    <span className="truncate underline decoration-transparent decoration-2 underline-offset-4 group-hover:decoration-signal">
                      {repo.name}
                    </span>
                    <Icon
                      name="ArrowUpRight"
                      size={13}
                      className="nudge shrink-0 text-ink-muted"
                    />
                  </TrackedLink>

                  {repo.stars > 0 ? (
                    <span className="num inline-flex shrink-0 items-center gap-1 text-[0.62rem] text-ink-muted">
                      <Icon name="Star" size={12} />
                      {repo.stars}
                    </span>
                  ) : null}
                </div>

                <p className="line-clamp-2 text-xs leading-5 text-ink-muted">
                  {repo.description}
                </p>

                <div className="num mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.62rem] uppercase tracking-[0.12em] text-ink-muted">
                  {repo.language ? (
                    <span className="inline-flex items-center gap-1.5">
                      <span aria-hidden className="size-1.5 rounded-full bg-signal" />
                      {repo.language}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1">
                    <Icon name="GitFork" size={12} />
                    {repo.forks}
                  </span>
                  {pushed ? (
                    <span className="inline-flex items-center gap-1">
                      <Icon name="Clock" size={12} />
                      {pushed}
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-line pt-2.5">
                  {repo.homepage ? (
                    <TrackedLink
                      href={repo.homepage}
                      event={ANALYTICS_EVENTS.projectOutbound}
                      eventProps={{ target: "github-repo-live" }}
                      external
                      ariaLabel={`${repo.name} live site`}
                      className="inline-flex items-center gap-1.5 text-[0.68rem] font-medium text-ink-muted transition-colors hover:text-signal"
                    >
                      <Icon name="Globe" size={14} />
                      Live
                    </TrackedLink>
                  ) : (
                    <span />
                  )}

                  {repo.projectSlug ? (
                    <Link
                      href={`/work/${repo.projectSlug}`}
                      className="whitespace-nowrap text-[0.68rem] font-medium text-ink underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4"
                    >
                      Case study
                    </Link>
                  ) : null}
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
