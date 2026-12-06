import { existsSync } from "node:fs";
import path from "node:path";

import Link from "next/link";
import type { ReactNode } from "react";

import { CoverImage } from "@/components/shared/CoverImage";
import { Icon } from "@/components/shared/Icon";
import { Reveal } from "@/components/shared/Reveal";
import { TrackedLink } from "@/components/shared/TrackedLink";
import { EvDciPanelDeferred } from "@/components/work/EvDciPanelDeferred";
import { ReportMap } from "@/components/work/ReportMap";
import { TagChip } from "@/components/ui/Chip";
import type { Project } from "@/content/schema";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { LAYOUT } from "@/lib/constants";

/**
 * Whether an extra gallery shot is actually on disk.
 *
 * The route is dynamic, so reading the filesystem here is safe, and it is what
 * lets the gallery show a real screenshot when one exists without inventing a
 * filename that would 404.
 */
function galleryAssetExists(src: string): boolean {
  return existsSync(path.join(process.cwd(), "public", src));
}

/** Two-digit section number for the label rail. */
function sectionNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

type Block = {
  label: string;
  content: ReactNode;
  /** Interactive and gallery blocks use the full measure, not 65ch. */
  wide?: boolean;
};

/**
 * Spec 5.1 case study template. Every section is optional in the data, so a
 * featured project renders the full structure while a smaller project renders
 * the short variant from the same component.
 *
 * The body is one numbered list of blocks rather than a stack of loose
 * headings: the narrative sections, the detail list, the interactive panel,
 * and the gallery all share the same label rail. That keeps the reading
 * rhythm steady and makes the optional pieces fall into place without their
 * own layout rules.
 */
export function CaseStudyLayout({ project, next }: { project: Project; next: Project }) {
  const detail = project.caseStudy;
  const cover = project.cover;

  const blocks: Block[] = [];

  const narrative: { label: string; body?: string }[] = [
    { label: "Summary", body: detail?.summary },
    { label: "Problem", body: detail?.problem },
    { label: "Approach", body: detail?.approach },
    { label: "Outcome", body: detail?.outcome },
    { label: "Honest limitations", body: detail?.limitations },
  ];

  for (const section of narrative) {
    if (!section.body) continue;
    blocks.push({
      label: section.label,
      content: <p className="text-base text-ink-muted">{section.body}</p>,
    });
  }

  if (detail?.bullets && detail.bullets.length > 0) {
    blocks.push({
      label: "Detail",
      content: (
        <dl className="flex flex-col gap-4">
          {detail.bullets.map((bullet) => (
            <div key={bullet.label} className="border-t border-line pt-4 first:border-t-0 first:pt-0">
              <dt className="font-mono text-xs uppercase tracking-[0.14em] text-ink-muted">
                {bullet.label}
              </dt>
              <dd className="mt-2 text-base text-ink-muted">{bullet.text}</dd>
            </div>
          ))}
        </dl>
      ),
    });
  }

  // Interactive pieces are declared by name in the content module and resolved
  // here, so the content stays data and the heavy libraries load only on the
  // case study that asks for them. Both are wrapped: ReportMap for Leaflet and
  // EvDciPanelDeferred for Recharts, because a Server Component cannot call
  // next/dynamic with ssr: false itself.
  if (detail?.interactive === "kito-report-map") {
    blocks.push({
      label: "The map, on sample data",
      content: <ReportMap />,
      wide: true,
    });
  }

  if (detail?.interactive === "sdc-ev-dci") {
    blocks.push({
      label: "The data behind the concept",
      content: <EvDciPanelDeferred />,
      wide: true,
    });
  }

  blocks.push({
    label: "Gallery",
    wide: true,
    content: (
      <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4">
        {/* The cover always leads the row. A repository-derived record has no
            artwork yet, so it leads with a typographic card instead of a
            broken image. */}
        {cover ? (
          <div className="relative aspect-[16/10] w-[min(85vw,520px)] shrink-0 snap-start border-2 border-ink">
            <CoverImage src={cover} alt={`${project.title} cover artwork`} sizes="520px" />
          </div>
        ) : (
          <div className="flex aspect-[16/10] w-[min(85vw,520px)] shrink-0 snap-start flex-col justify-between border-2 border-ink bg-paper-sunken p-6">
            <span className="num text-xs uppercase tracking-[0.16em] text-ink-muted">
              Public repository
            </span>
            <span className="font-display text-3xl font-extrabold leading-none tracking-tight text-ink md:text-4xl">
              {project.title}
            </span>
            <span className="num text-xs uppercase tracking-[0.14em] text-ink-muted">
              {project.stack.slice(0, 3).join(" / ")}
            </span>
          </div>
        )}

        {/* Extra shots are read from disk rather than assumed. A slot renders a
            real image the moment one is dropped at <slug>-2.webp or
            <slug>-3.webp; while the file is absent the slot renders nothing at
            all, so the row is the cover plus only the shots that exist. */}
        {cover
          ? [2, 3].map((slot) => {
              const src = cover.replace(".webp", `-${slot}.webp`);
              if (!galleryAssetExists(src)) return null;
              return (
                <div
                  key={slot}
                  className="relative aspect-[16/10] w-[min(85vw,520px)] shrink-0 snap-start border-2 border-ink"
                >
                  <CoverImage
                    src={src}
                    alt={`${project.title} screenshot ${slot}`}
                    sizes="520px"
                  />
                </div>
              );
            })
          : null}
      </div>
    ),
  });

  return (
    <article className={LAYOUT.section}>
      <div className={LAYOUT.container}>
        <Reveal className="mb-8">
          <Link
            href="/#work"
            className="group inline-flex min-h-11 items-center gap-2 rounded-pill border-2 border-ink bg-paper px-4 py-2 text-sm font-medium text-ink transition-[background-color,transform,box-shadow] duration-200 ease-zine hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-paper-raised hover:shadow-hard active:translate-x-0 active:translate-y-0 active:shadow-none"
          >
            <Icon name="ArrowLeft" size={18} className="nudge-left" />
            All work
          </Link>
        </Reveal>

        {/* Header. The cover sits beside the title on desktop and drops below it
            on a phone, so the first screen still reads as one piece. */}
        <Reveal className="grid gap-10 border-b-2 border-ink pb-12 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:items-end">
          <div className="flex flex-col gap-5">
            <p className="num text-xs uppercase tracking-[0.16em] text-ink-muted">
              {project.type} / {project.period}
              {project.generated ? " / Generated from GitHub" : ""}
            </p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl">{project.title}</h1>
            <p className="max-w-[60ch] text-base text-ink-muted">{project.role}</p>

            <ul className="flex flex-wrap gap-2">
              {project.stack.map((item) => (
                <li key={item}>
                  <TagChip>{item}</TagChip>
                </li>
              ))}
            </ul>

            {project.links.length > 0 ? (
              <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {project.links.map((link) => (
                  <li key={link.href}>
                    <TrackedLink
                      href={link.href}
                      event={ANALYTICS_EVENTS.projectOutbound}
                      eventProps={{ project: project.slug, label: link.label }}
                      external={link.href.startsWith("http")}
                      className="touch-target inline-flex items-center gap-1.5 text-base font-medium text-ink underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4"
                    >
                      {link.label}
                      {link.href.startsWith("http") ? <Icon name="ArrowUpRight" size={18} /> : null}
                    </TrackedLink>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="relative aspect-[16/10] overflow-hidden border-2 border-ink bg-paper-raised shadow-hard">
            {cover ? (
              <CoverImage
                src={cover}
                alt={`${project.title} cover artwork`}
                sizes="(min-width: 768px) 38vw, 92vw"
              />
            ) : (
              <div className="flex h-full flex-col justify-between p-6">
                <span className="num text-xs uppercase tracking-[0.16em] text-ink-muted">
                  Public repository
                </span>
                <span className="font-display text-3xl font-extrabold leading-none tracking-tight text-ink md:text-4xl">
                  {project.title}
                </span>
                <span className="num text-xs uppercase tracking-[0.14em] text-ink-muted">
                  {project.stack.slice(0, 3).join(" / ")}
                </span>
              </div>
            )}
          </div>
        </Reveal>

        <ol className="border-b border-line">
          {blocks.map((block, index) => (
            <Reveal
              as="li"
              key={block.label}
              delay={Math.min(index, 5) * 0.04}
              className="grid grid-cols-1 gap-3 border-t border-line py-9 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-12 md:py-11"
            >
              <div className="flex items-baseline gap-3 md:flex-col md:gap-1.5">
                <span className="num text-[0.65rem] tracking-[0.16em] text-ink-muted">
                  {sectionNumber(index)}
                </span>
                <h2 className="text-xl md:text-2xl">{block.label}</h2>
              </div>
              <div className={block.wide ? undefined : "max-w-[65ch]"}>
                {block.content}
              </div>
            </Reveal>
          ))}
        </ol>

        <div className="mt-16 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink-muted">
              Next project
            </p>
            <Link
              href={`/work/${next.slug}`}
              className="group mt-3 inline-flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight text-ink underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4 md:text-3xl"
            >
              {next.title}
              <Icon name="ArrowUpRight" size={22} className="nudge" />
            </Link>
          </div>

          <Link
            href="/#work"
            className="touch-target text-sm font-medium text-ink underline decoration-signal decoration-2 underline-offset-4 hover:decoration-4"
          >
            All work
          </Link>
        </div>
      </div>
    </article>
  );
}
