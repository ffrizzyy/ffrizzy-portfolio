import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { CopyNameButton } from "@/components/shared/CopyNameButton";
import { Icon, type IconName } from "@/components/shared/Icon";
import { TrackedLink } from "@/components/shared/TrackedLink";
import { CvDownloadLink } from "@/components/shared/CvDownloadLink";
import { TagChip } from "@/components/ui/Chip";
import type { TimelineEntry } from "@/content/schema";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { findMissingAssets } from "@/lib/assets.server";
import { LAYOUT, SITE } from "@/lib/constants";
import { summarizeRepos } from "@/lib/github.server";
import { getRepoCards, getWorkProjects } from "@/lib/work.server";
import { formatMonthYear } from "@/lib/utils";
import {
  awardList,
  certList,
  educationList,
  experienceList,
  featuredProjects,
  leadershipList,
  skillCategoryList,
  summary,
  languages,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "CV",
  description: `Curriculum vitae for ${SITE.name}: experience, education, selected work, and certifications.`,
  alternates: { canonical: "/cv" },
  openGraph: { title: `CV | ${SITE.shortName}`, type: "profile" },
};

/**
 * The CV page, structured to mirror the CV document itself: professional
 * experience and leadership experience as two separate sections, then
 * education, selected work, certifications, skills, awards, and languages.
 *
 * All of this content is transcribed from the CV. The one deliberate omission
 * is the phone number in the CV header: the spec (section 9.1) says it is not
 * published, this repository is public, and the downloadable PDFs carry the
 * same omission, so email, LinkedIn, GitHub, and the deployed site are the
 * contact routes.
 *
 * The page is long, so it carries its own section index: a sticky rail on
 * desktop and a scrollable pill row on a phone. One list drives the index and
 * the sections, so an anchor cannot point at a section that moved.
 *
 * The English and Indonesian PDFs sit in public/ and are offered as downloads
 * above; the page also exports itself through the browser print pipeline.
 */
const CV_SECTIONS = [
  { id: "summary", label: "Professional summary", icon: "PenNib" },
  { id: "experience", label: "Professional experience", icon: "Briefcase" },
  { id: "leadership", label: "Leadership and organizational experience", icon: "UsersThree" },
  { id: "education", label: "Education", icon: "GraduationCap" },
  { id: "projects", label: "Selected projects", icon: "Code" },
  { id: "open-source", label: "Open source", icon: "GithubLogo" },
  { id: "certifications", label: "Certifications", icon: "Certificate" },
  { id: "skills", label: "Skills", icon: "Wrench" },
  { id: "awards", label: "Awards", icon: "Trophy" },
  { id: "languages", label: "Languages", icon: "Globe" },
] as const satisfies ReadonlyArray<{ id: string; label: string; icon: IconName }>;

type CvSectionMeta = (typeof CV_SECTIONS)[number];
type CvSectionId = CvSectionMeta["id"];

function sectionNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

/** One indexed section: a number and display heading above the content. */
function CvSection({
  section,
  index,
  children,
}: {
  section: CvSectionMeta;
  index: number;
  children: ReactNode;
}) {
  return (
    <section id={section.id} className="reveal">
      <div
        className={
          index === 0
            ? "flex items-baseline gap-4"
            : "flex items-baseline gap-4 border-t-2 border-ink pt-7"
        }
      >
        <span className="num text-xs tracking-[0.16em] text-ink-muted">
          {sectionNumber(index)}
        </span>
        <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">
          {section.label}
        </h2>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** One role: title and dates on a line, org and place beneath, then the bullets. */
function RoleEntry({ entry }: { entry: TimelineEntry }) {
  return (
    <li className="flex flex-col gap-1.5">
      {/* On a phone every date sits under its title, so a long role no longer
          pushes its date to a different alignment than a short one. */}
      <div className="flex flex-col gap-0.5 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-4">
        <span className="text-base font-medium text-ink">{entry.title}</span>
        <span className="num text-xs text-ink-muted">{entry.display}</span>
      </div>
      <span className="text-sm text-ink-muted">
        {entry.org}
        {entry.location ? `, ${entry.location}` : ""}
      </span>
      {entry.bullets.length > 0 ? (
        <ul className="mt-1 flex flex-col gap-1">
          {entry.bullets.map((bullet) => (
            <li key={bullet} className="flex gap-2.5 text-sm text-ink-muted">
              <span aria-hidden className="mt-2 size-1 shrink-0 bg-signal" />
              <span className="max-w-[68ch]">{bullet}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export default async function CvPage() {
  // Both CVs are optional assets, so each download button appears on its own once
  // someone drops the file into public/. No dead links until then.
  const missing = findMissingAssets([SITE.cvPath, SITE.cvPathId]);
  const downloads = [
    {
      href: SITE.cvPath,
      ready: !missing.includes(SITE.cvPath),
      badge: "EN",
      label: "Download CV, English",
    },
    {
      href: SITE.cvPathId,
      ready: !missing.includes(SITE.cvPathId),
      badge: "ID",
      label: "Download CV, Indonesian",
    },
  ];

  const [repos, projects] = await Promise.all([getRepoCards(), getWorkProjects()]);
  const repoStats = summarizeRepos(repos);

  // The five featured projects lead, then any repository that has no written
  // entry and therefore gets a generated case study. A new repository appears
  // here on the next daily sync without an edit to this page.
  const selectedProjects = [
    ...featuredProjects,
    ...projects.filter((project) => project.generated),
  ];

  const contact: { label: string; href: string; external: boolean; icon: IconName }[] = [
    { label: SITE.email, href: `mailto:${SITE.email}`, external: false, icon: "EnvelopeSimple" },
    { label: "LinkedIn", href: SITE.linkedin, external: true, icon: "LinkedinLogo" },
    { label: "GitHub", href: SITE.github, external: true, icon: "GithubLogo" },
    {
      // The CV header carries the deployed site, shown here as a bare domain.
      label: SITE.website.replace(/^https?:\/\//, ""),
      href: SITE.website,
      external: true,
      icon: "Globe",
    },
  ];

  // Keyed by section id so the index and the rendered sections cannot drift.
  // The Record type makes a section without content a compile error.
  const sectionContent: Record<CvSectionId, ReactNode> = {
    summary: <p className="max-w-[68ch] text-base text-ink-muted">{summary}</p>,

    experience: (
      <ol className="flex flex-col gap-6">
        {experienceList.map((entry) => (
          <RoleEntry key={entry.id} entry={entry} />
        ))}
      </ol>
    ),

    leadership: (
      <ol className="flex flex-col gap-6">
        {leadershipList.map((entry) => (
          <RoleEntry key={entry.id} entry={entry} />
        ))}
      </ol>
    ),

    education: (
      <ol className="flex flex-col gap-6">
        {educationList.map((entry) => (
          <li key={entry.id} className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <span className="text-base font-medium text-ink">{entry.institution}</span>
              <span className="num text-xs text-ink-muted">{entry.display}</span>
            </div>
            <span className="text-sm text-ink-muted">
              {entry.degree}
              {entry.location ? `, ${entry.location}` : ""}
            </span>
            {entry.detail ? <span className="num text-sm text-ink-muted">{entry.detail}</span> : null}
            {entry.bullets.length > 0 ? (
              <ul className="mt-1 flex flex-col gap-1">
                {entry.bullets.map((bullet) => (
                  <li key={bullet} className="flex gap-2.5 text-sm text-ink-muted">
                    <span aria-hidden className="mt-2 size-1 shrink-0 bg-signal" />
                    <span className="max-w-[68ch]">{bullet}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ol>
    ),

    projects: (
      <ol className="flex flex-col gap-5">
        {selectedProjects.map((project) => (
          <li key={project.slug} className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <Link
                href={`/work/${project.slug}`}
                className="touch-target group inline-flex items-center gap-1 text-base font-medium text-ink underline decoration-line decoration-2 underline-offset-4 hover:decoration-signal"
              >
                {project.title}
                <Icon name="ArrowUpRight" size={14} className="nudge shrink-0" />
              </Link>
              <span className="num text-xs text-ink-muted">{project.period}</span>
            </div>
            <p className="max-w-[68ch] text-sm text-ink-muted">{project.outcome}</p>
            <ul className="flex flex-wrap gap-2">
              {project.stack.slice(0, 4).map((item) => (
                <li key={item}>
                  <TagChip>{item}</TagChip>
                </li>
              ))}
            </ul>
            {project.generated ? (
              <p className="num text-xs uppercase tracking-[0.14em] text-ink-muted">
                Auto-generated from GitHub
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    ),

    "open-source": (
      <div className="flex flex-col gap-4">
        <p className="num text-xs uppercase tracking-[0.14em] text-ink-muted">
          {repoStats.total} public repositories on GitHub
        </p>

        <ol className="flex flex-col gap-4">
          {repos.map((repo) => (
            <li
              key={repo.name}
              className="flex flex-col gap-1.5 border-t border-line pt-4 first:border-t-0 first:pt-0"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="touch-target group inline-flex items-center gap-1 text-base font-medium text-ink underline decoration-line decoration-2 underline-offset-4 hover:decoration-signal"
                >
                  {repo.name}
                  <Icon name="ArrowUpRight" size={14} className="nudge shrink-0" />
                </a>
                <span className="num text-xs text-ink-muted">
                  {[
                    repo.language,
                    repo.pushedAt ? `updated ${formatMonthYear(repo.pushedAt)}` : undefined,
                  ]
                    .filter(Boolean)
                    .join(" / ")}
                </span>
              </div>

              <p className="max-w-[68ch] text-sm text-ink-muted">{repo.description}</p>

              {repo.projectSlug ? (
                <Link
                  href={`/work/${repo.projectSlug}`}
                  className="touch-target w-fit text-sm font-medium text-ink underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4"
                >
                  Case study
                </Link>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    ),

    certifications: (
      <div className="flex flex-col gap-4">
        {certList.map((group) => (
          <div key={group.issuer} className="flex flex-col gap-1.5">
            <p className="text-sm font-medium text-ink">{group.issuer}</p>
            <ul className="flex flex-col gap-1">
              {group.items.map((item) => (
                <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-x-4">
                  {/* A certificate with a public verification page links to it,
                      so the claim can be checked rather than trusted. */}
                  {item.credentialUrl ? (
                    <a
                      href={item.credentialUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="touch-target group inline-flex items-center gap-1 text-sm text-ink-muted underline decoration-signal decoration-2 underline-offset-4 hover:text-ink hover:decoration-4"
                    >
                      {item.name}
                      <Icon name="ArrowUpRight" size={12} className="nudge shrink-0" />
                    </a>
                  ) : (
                    <span className="text-sm text-ink-muted">{item.name}</span>
                  )}
                  <span className="num text-xs text-ink-muted">{item.date ?? item.year}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    ),

    skills: (
      <div className="flex flex-col gap-5">
        {skillCategoryList.map((category) => (
          <div key={category.id} className="flex flex-col gap-2">
            <p className="num text-xs uppercase tracking-[0.14em] text-ink-muted">
              {category.label}
            </p>
            <ul className="flex flex-wrap gap-2">
              {category.items.map((item) => (
                <li key={item}>
                  <TagChip>{item}</TagChip>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    ),

    awards: (
      <ol className="flex flex-col">
        {awardList.map((award) => (
          <li
            key={award.id}
            className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-line py-3 first:border-t-0"
          >
            <span className="text-base text-ink">{award.title}</span>
            <span className="num text-xs text-ink-muted">
              {award.org} {award.year}
            </span>
          </li>
        ))}
      </ol>
    ),

    languages: (
      <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
        {languages.map((language) => (
          <li key={language.name}>
            <span className="text-ink">{language.name}</span> ({language.level})
          </li>
        ))}
      </ul>
    ),
  };

  return (
    <div className="pb-24 pt-6 md:pt-12">
      <div className={`print-cv ${LAYOUT.container}`}>
        {/* Back control. The nav's About entry lands here from Home, so there
            has to be a way back that does not depend on the browser's back
            button, which is not there at all when this page was opened in a new
            tab or reached from a search result. Hidden in print. */}
        <div className="no-print mb-6 md:mb-8">
          <Link
            href="/"
            className="group inline-flex min-h-11 items-center gap-2 rounded-pill border-2 border-ink bg-paper px-4 py-2 text-sm font-medium text-ink transition-[background-color,transform,box-shadow] duration-200 ease-zine hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-paper-raised hover:shadow-hard active:translate-x-0 active:translate-y-0 active:shadow-none"
          >
            <Icon name="ArrowLeft" size={18} className="nudge-left" />
            Back to home
          </Link>
        </div>

        {/* Header. Chrome is hidden in print, so the contact details have to be
            part of the document itself. */}
        <header className="reveal flex flex-col gap-4 border-b-2 border-ink pb-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-muted">
                Curriculum vitae
              </p>
              <div className="relative mt-2">
                <span
                  aria-hidden
                  className="absolute -right-2 -top-3 hidden rotate-3 border-2 border-ink bg-paper px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-ink sm:block"
                >
                  CV / 2026
                </span>
                <h1
                  aria-label={SITE.name}
                  className="font-display text-[clamp(2.1rem,5.2vw,4.4rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.04em]"
                >
                  <span className="block text-ink">Muhammad Farrel</span>
                  <span className="block text-signal">Al-Wafi Frizzy</span>
                </h1>
                <div className="mt-3 flex items-center gap-3">
                  <span aria-hidden className="block h-1.5 w-24 bg-signal" />
                  {/* The name is long and hyphenated, so a form or an email
                      wants it copied verbatim rather than retyped. */}
                  <CopyNameButton name={SITE.name} className="no-print shrink-0" />
                </div>
              </div>
              <p className="mt-2 text-base text-ink-muted">
                {SITE.role} / AI web apps, data dashboards, and content
              </p>
              <p className="num mt-1 inline-flex items-center gap-1.5 text-sm text-ink-muted">
                <Icon name="MapPin" size={14} />
                {SITE.location}
              </p>
            </div>

            {/* The downloads now carry the primary treatment the print button
                used to own. With real English and Indonesian documents there is
                nothing left for a browser-generated PDF to add. */}
            <div className="no-print flex flex-wrap items-center gap-3">
              {downloads.map((item) =>
                item.ready ? (
                  <CvDownloadLink
                    key={item.badge}
                    href={item.href}
                    label={item.label}
                    badge={item.badge}
                  />
                ) : null,
              )}
            </div>
          </div>

          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            {contact.map((item) => (
              <li key={item.href}>
                {item.external ? (
                  <TrackedLink
                    href={item.href}
                    event={ANALYTICS_EVENTS.contactOutbound}
                    eventProps={{ target: "cv-contact" }}
                    external
                    className="touch-target inline-flex items-center gap-1.5 text-ink underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4"
                  >
                    <Icon name={item.icon} size={16} className="shrink-0" />
                    {item.label}
                  </TrackedLink>
                ) : (
                  <a
                    href={item.href}
                    className="touch-target inline-flex items-center gap-1.5 text-ink underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4"
                  >
                    <Icon name={item.icon} size={16} className="shrink-0" />
                    {item.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </header>

        {/* Phone index: a scrollable pill row under the header. The desktop
            rail takes over at lg, so only one of the two is ever exposed. */}
        <nav aria-label="CV sections" className="no-print mt-8 lg:hidden">
          <ol className="toc-scroll toc-fade flex gap-2 overflow-x-auto pb-2 pr-8">
            {CV_SECTIONS.map((section, index) => (
              <li key={section.id} className="shrink-0">
                <a
                  href={`#${section.id}`}
                  className="inline-flex items-baseline gap-2 rounded-pill border border-line px-3 py-1.5 text-xs text-ink-muted transition-colors duration-200 ease-zine hover:border-ink hover:text-ink"
                >
                  <span className="num text-[0.65rem] tracking-[0.14em]">
                    {sectionNumber(index)}
                  </span>
                  {section.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-12 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16">
          <aside className="no-print hidden lg:block">
            <nav aria-label="CV sections" className="sticky top-28">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-muted">
                On this page
              </p>
              <ol className="mt-4 flex flex-col border-b border-line">
                {CV_SECTIONS.map((section, index) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="group flex items-start gap-3 border-t border-line py-2.5 text-sm leading-snug text-ink-muted transition-colors duration-200 ease-zine hover:text-ink"
                    >
                      <Icon
                        name={section.icon}
                        size={15}
                        className="mt-0.5 shrink-0 text-ink-muted transition-colors group-hover:text-signal"
                      />
                      <span className="flex min-w-0 items-baseline gap-2">
                        <span className="num text-[0.65rem] tracking-[0.14em]">
                          {sectionNumber(index)}
                        </span>
                        <span>{section.label}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <div className="flex flex-col gap-12">
            {CV_SECTIONS.map((section, index) => (
              <CvSection key={section.id} section={section} index={index}>
                {sectionContent[section.id]}
              </CvSection>
            ))}
          </div>
        </div>

        <div className="no-print mt-12 flex flex-wrap items-center gap-6 border-t border-line pt-6">
          <Link
            href="/"
            className="touch-target group inline-flex items-center gap-1.5 text-base font-medium text-ink underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4"
          >
            <Icon name="ArrowLeft" size={18} className="nudge-left" />
            Back to the portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
