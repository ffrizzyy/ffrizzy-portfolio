import Link from "next/link";
import type { ReactNode } from "react";

import { KhaleevWordmark } from "@/components/home/KhaleevWordmark";
import { CoverImage } from "@/components/shared/CoverImage";
import { Icon } from "@/components/shared/Icon";
import { SectionHeading } from "@/components/shared/decor";
import { TrackedLink } from "@/components/shared/TrackedLink";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { LAYOUT, SITE } from "@/lib/constants";
import { projectList } from "@/lib/content";
import { summarizeRepos } from "@/lib/github.server";
import { getRepoCards } from "@/lib/work.server";
import { formatMonthYear } from "@/lib/utils";

/**
 * Selected work, as six shipped repositories.
 *
 * The six are chosen for one of two reasons: they have a live deployment a
 * reader can open, or they make the AI engineering claim concrete (an agent,
 * a RAG system with citations, a local model pipeline). Every card links to its
 * case study and, where one exists, to the deployment. The full public list
 * stays below in Open source, minus the six already shown.
 *
 * Covers: live apps use a screenshot of the deployed page; offline tools use
 * their own mark, centred on the plate. A card with neither falls back to an
 * initials plate rather than a fabricated image.
 */
const SELECTED: {
  name: string;
  title: string;
  kicker: string;
  cover?: string;
  logo?: string;
  logoNode?: ReactNode;
}[] = [
  {
    name: "djournl",
    title: "Djournl",
    kicker: "AI journaling app",
    cover: "/images/shots/djournl-live.webp",
  },
  { name: "prepo", title: "Prepo", kicker: "AI meeting agent" },
  {
    name: "aim-with-purpose",
    title: "Aim with Purpose",
    kicker: "Local media downloader",
    logo: "/images/logos/aim-with-purpose.svg",
  },
  {
    name: "khaleev",
    title: "Khaleev",
    kicker: "RAG with citations",
    logoNode: <KhaleevWordmark className="h-10 w-auto text-ink sm:h-11" />,
  },
  { name: "kerinci-lang", title: "KerinciLang", kicker: "Programming language" },
  {
    name: "ayo-sudoku",
    title: "Ayo Sudoku",
    kicker: "Offline game PWA",
    cover: "/images/shots/ayo-sudoku.webp",
  },
];

const initialsOf = (title: string) =>
  title
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 3)
    .toUpperCase();

export async function WorkSection() {
  const allRepos = await getRepoCards();
  const stats = summarizeRepos(allRepos);
  const byName = new Map(allRepos.map((repo) => [repo.name, repo]));
  const selected = SELECTED.flatMap((item) => {
    const repo = byName.get(item.name);
    return repo ? [{ ...item, repo }] : [];
  });
  const selectedNames = new Set(selected.map((item) => item.repo.name));
  const repos = allRepos.filter((repo) => !selectedNames.has(repo.name));
  const repoSources = new Set(
    allRepos.map((repo) => repo.projectSlug).filter((slug): slug is string => Boolean(slug)),
  );
  const moreCaseStudies = projectList.filter(
    (project) =>
      !repoSources.has(project.slug) &&
      !selected.some((item) => item.repo.projectSlug === project.slug),
  );
  const coverFor = (slug: string | undefined) =>
    slug ? projectList.find((project) => project.slug === slug)?.cover : undefined;

  return (
    <section id="work" className={`${LAYOUT.section} border-t border-line`}>
      <div className={LAYOUT.container}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading>Selected work.</SectionHeading>
          <p className="num text-xs uppercase tracking-[0.16em] text-ink-muted">
            {selected.length} selected / {allRepos.length} open source
          </p>
        </div>

        <p className="mt-4 max-w-[62ch] text-sm text-ink-muted">
          Deployed apps and the AI systems behind them. Every card opens the case study;
          the live ones open the product.
        </p>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {selected.map(({ name, title, kicker, cover: itemCover, logo, logoNode, repo }, index) => {
            const cover = itemCover ?? coverFor(repo.projectSlug);
            const caseHref = repo.projectSlug ? `/work/${repo.projectSlug}` : undefined;

            return (
              <li
                key={name}
                className="group flex h-full flex-col overflow-hidden border border-line bg-paper-raised transition-[transform,box-shadow,border-color] duration-200 ease-zine hover:-translate-y-1 hover:border-ink hover:shadow-hard"
              >
                {caseHref ? (
                  <Link
                    href={caseHref}
                    aria-label={`${title} case study`}
                    className="relative block aspect-[16/10] overflow-hidden border-b border-line bg-paper-sunken"
                  >
                    {cover ? (
                      <CoverImage
                        src={cover}
                        alt={`${title} case study cover`}
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                        className="transition-transform duration-300 ease-zine group-hover:scale-[1.03]"
                      />
                    ) : logo || logoNode ? (
                      <span className="flex h-full flex-col justify-between p-4">
                        <span className="num self-end text-[0.65rem] uppercase tracking-[0.16em] text-ink-muted">
                          {String(index + 1).padStart(2, "0")} / Selected
                        </span>
                        <span className="flex flex-1 items-center justify-center">
                          {/* The tool's own mark, not a fabricated screenshot. */}
                          {logoNode ??
                            (logo ? (
                              <img
                                src={logo}
                                alt=""
                                loading="lazy"
                                className="max-h-24 w-auto max-w-[14rem] object-contain"
                              />
                            ) : null)}
                        </span>
                        <span className="num truncate text-[0.65rem] uppercase tracking-[0.14em] text-ink-muted">
                          {repo.topics.slice(0, 3).join(" / ") || repo.language}
                        </span>
                      </span>
                    ) : (
                      <span className="flex h-full flex-col justify-between p-4">
                        <span className="num self-end text-[0.65rem] uppercase tracking-[0.16em] text-ink-muted">
                          {String(index + 1).padStart(2, "0")} / Selected
                        </span>
                        <span
                          aria-hidden
                          className="font-display text-[4.5rem] font-extrabold uppercase leading-none tracking-[-0.05em] text-ink/10"
                        >
                          {initialsOf(title)}
                        </span>
                        <span className="num truncate text-[0.65rem] uppercase tracking-[0.14em] text-ink-muted">
                          {repo.topics.slice(0, 3).join(" / ") || repo.language}
                        </span>
                      </span>
                    )}

                    <span className="absolute left-3 top-3 border border-ink bg-signal px-2 py-1 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-on-signal">
                      {kicker}
                    </span>
                  </Link>
                ) : null}

                <div className="flex flex-1 flex-col gap-2 p-4 md:p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-xl font-extrabold tracking-tight text-ink">
                      {title}
                    </h3>
                    <span className="num shrink-0 text-[0.65rem] uppercase tracking-[0.14em] text-ink-muted">
                      {repo.language ?? "Code"}
                    </span>
                  </div>

                  <p className="line-clamp-3 text-sm text-ink-muted">{repo.description}</p>

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-3">
                    {repo.homepage ? (
                      <TrackedLink
                        href={repo.homepage}
                        event={ANALYTICS_EVENTS.projectOutbound}
                        eventProps={{ target: "selected-repo-live" }}
                        external
                        ariaLabel={`${title} live site`}
                        className="touch-target inline-flex items-center gap-1.5 text-[0.7rem] font-medium text-ink transition-colors hover:text-signal"
                      >
                        <Icon name="Globe" size={14} />
                        Live
                        <Icon name="ArrowUpRight" size={12} className="nudge" />
                      </TrackedLink>
                    ) : (
                      <TrackedLink
                        href={repo.url}
                        event={ANALYTICS_EVENTS.projectOutbound}
                        eventProps={{ target: "selected-repo-github" }}
                        external
                        ariaLabel={`${title} on GitHub`}
                        className="touch-target inline-flex items-center gap-1.5 text-[0.7rem] font-medium text-ink-muted transition-colors hover:text-ink"
                      >
                        <Icon name="GithubLogo" size={14} />
                        GitHub
                      </TrackedLink>
                    )}

                    {caseHref ? (
                      <Link
                        href={caseHref}
                        className="touch-target whitespace-nowrap text-[0.7rem] font-medium text-ink underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4"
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

        <div id="open-source" className="mt-20 flex flex-wrap items-end justify-between gap-4">
          <h3 className="text-2xl md:text-3xl">Open source.</h3>
          <p className="num text-xs uppercase tracking-[0.16em] text-ink-muted">
            {repos.length} of {stats.total} public repositories / {stats.languages.length}{" "}
            {stats.languages.length === 1 ? "language" : "languages"}
          </p>
        </div>

        <p className="mt-3 max-w-[65ch] text-sm text-ink-muted">
          The rest of the public repositories, newest push first. Each links to its case
          study where one exists.
        </p>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {repos.map((repo) => {
            const pushed = formatMonthYear(repo.pushedAt);

            return (
              <li
                key={repo.name}
                className="group flex h-full flex-col gap-2 border border-line bg-paper-raised p-3 transition-[transform,box-shadow,border-color] duration-200 ease-zine hover:-translate-y-0.5 hover:border-ink hover:shadow-hard sm:gap-3 sm:p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <TrackedLink
                    href={repo.url}
                    event={ANALYTICS_EVENTS.projectOutbound}
                    eventProps={{ target: "github-repo" }}
                    external
                    ariaLabel={`${repo.name} on GitHub`}
                    className="touch-target inline-flex min-w-0 items-center gap-2 text-sm font-semibold text-ink"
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
                    <span className="num inline-flex shrink-0 items-center gap-1 text-[0.65rem] text-ink-muted">
                      <Icon name="Star" size={12} />
                      {repo.stars}
                    </span>
                  ) : null}
                </div>

                {/* The phone keeps a compact row: name, metadata, actions.
                    The description returns at sm where the cards sit two up. */}
                <p className="line-clamp-2 max-sm:hidden text-xs leading-5 text-ink-muted">
                  {repo.description}
                </p>

                <div className="num mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.65rem] uppercase tracking-[0.12em] text-ink-muted">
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
                      className="touch-target inline-flex items-center gap-1.5 text-[0.7rem] font-medium text-ink-muted transition-colors hover:text-signal"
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
                      className="touch-target whitespace-nowrap text-[0.7rem] font-medium text-ink underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4"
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
                    className="touch-target text-sm text-ink underline decoration-line decoration-2 underline-offset-4 transition-colors hover:decoration-signal"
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
