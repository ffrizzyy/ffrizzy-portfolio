import { z } from "zod";

import {
  awardSchema,
  certIssuerSchema,
  educationSchema,
  eventSchema,
  growthAccountSchema,
  growthSlideSchema,
  mediumArticleSchema,
  projectSchema,
  repoSchema,
  skillCategorySchema,
  statSchema,
  timelineEntrySchema,
  toolSchema,
  writingItemSchema,
  type Award,
  type CertIssuer,
  type Education,
  type GrowthAccount,
  type MediumArticle,
  type PortfolioEvent,
  type Project,
  type Repo,
  type SkillCategory,
  type Stat,
  type TimelineEntry,
  type Tool,
  type WritingItem,
} from "@/content/schema";
import { FEATURED_ORDER, projects } from "@/content/projects";
import { repoFallback } from "@/content/repos";
import {
  awards as rawAwards,
  certifications as rawCerts,
  education as rawEducation,
  eventTotals,
  events as rawEvents,
  experience as rawExperience,
  growthAccounts as rawGrowthAccounts,
  growthSlides as rawGrowth,
  languages as rawLanguages,
  leadership as rawLeadership,
  mediumArticles as rawMedium,
  skillCategories as rawSkillCategories,
  stats as rawStats,
  summary as rawSummary,
  tools as rawTools,
  writing as rawWriting,
} from "@/content/site";

/* ------------------------------------------------------------------ *
 * Validation. Spec 5.5: an invalid record must fail the build with a  *
 * field-level error rather than render an empty box.                  *
 * ------------------------------------------------------------------ */

export const projectList: Project[] = z.array(projectSchema).parse(projects);
export const experienceList: TimelineEntry[] = z.array(timelineEntrySchema).parse(rawExperience);
export const leadershipList: TimelineEntry[] = z.array(timelineEntrySchema).parse(rawLeadership);
export const summary: string = rawSummary;
export const skillCategoryList: SkillCategory[] = z
  .array(skillCategorySchema)
  .parse(rawSkillCategories);
export const eventList: PortfolioEvent[] = z.array(eventSchema).parse(rawEvents);
export const awardList: Award[] = z.array(awardSchema).parse(rawAwards);
export const educationList: Education[] = z.array(educationSchema).parse(rawEducation);
export const certList: CertIssuer[] = z.array(certIssuerSchema).parse(rawCerts);
export const languages = rawLanguages;
export const growthList = z.array(growthSlideSchema).parse(rawGrowth);
export const growthAccountList: GrowthAccount[] = z
  .array(growthAccountSchema)
  .parse(rawGrowthAccounts);
export const writingList: WritingItem[] = z.array(writingItemSchema).parse(rawWriting);
export const mediumArticleList: MediumArticle[] = z
  .array(mediumArticleSchema)
  .parse(rawMedium);
export const toolList: Tool[] = z.array(toolSchema).parse(rawTools);
export const repoList: Repo[] = z.array(repoSchema).parse(repoFallback);

/** Slug uniqueness, so two records cannot quietly shadow each other. */
const slugs = projectList.map((p) => p.slug);
const duplicateSlugs = slugs.filter((slug, index) => slugs.indexOf(slug) !== index);
if (duplicateSlugs.length > 0) {
  throw new Error(`Duplicate project slugs: ${[...new Set(duplicateSlugs)].join(", ")}`);
}

/**
 * A repository card that names a case study must name one that exists, so a
 * rename in projects.ts cannot leave a dead "Case study" link behind.
 */
const missingRepoCaseStudies = repoList
  .map((repo) => repo.projectSlug)
  .filter((slug): slug is string => Boolean(slug))
  .filter((slug) => !projectList.some((project) => project.slug === slug));
if (missingRepoCaseStudies.length > 0) {
  throw new Error(
    `Repository cards reference missing case studies: ${[
      ...new Set(missingRepoCaseStudies),
    ].join(", ")}. Fix the projectSlug in content/repos.ts.`,
  );
}

/**
 * The owner's stated total: 2 flagship festivals, 1 national conference, and 20
 * or more webinars, seminars, and sharing sessions. The last figure is a floor,
 * so the sum is a floor too, which is why the stat keeps its lower-bound plus.
 */
export const eventsValue =
  eventTotals.festivals + eventTotals.conferences + eventTotals.smallerEvents;

// A named event cannot outnumber the stated total, which would mean one of the
// two numbers is stale.
if (eventList.length > eventsValue) {
  throw new Error(
    `More named events (${eventList.length}) than the stated total (${eventsValue}). ` +
      "Update eventTotals in content/site.ts.",
  );
}

/**
 * Computed stats. Spec 4.2: the events and projects numbers are
 * computed, never typed. The repository count joins them because the Open
 * source section reads the same GitHub list.
 *
 * This takes the live counts as arguments rather than reading a module-level
 * constant, so a failed fetch cannot leave a stale number in the grid. The
 * project count defaults to the curated list so a caller without the GitHub
 * layer still gets a valid stat.
 */

export function resolveStats(repoCount: number, projectCount: number = projectList.length): Stat[] {
  return z.array(statSchema).parse(
    rawStats.map((stat) => {
      if (stat.computedFrom === "events") return { ...stat, value: eventsValue };
      if (stat.computedFrom === "projects") return { ...stat, value: projectCount };
      if (stat.computedFrom === "repos") return { ...stat, value: repoCount };
      return stat;
    }),
  );
}

/* ------------------------------------------------------------------ *
 * Featured case studies. Exactly five, in a fixed order.              *
 * ------------------------------------------------------------------ */

export const featuredProjects: Project[] = FEATURED_ORDER.map((slug) => {
  const match = projectList.find((project) => project.slug === slug);
  if (!match) throw new Error(`Featured order references a missing project: ${slug}`);
  return match;
});

if (featuredProjects.length !== 5) {
  throw new Error(`The home page requires exactly 5 featured projects, found ${featuredProjects.length}`);
}

/* ------------------------------------------------------------------ *
 * Lookups                                                             *
 * ------------------------------------------------------------------ */

export function getFeaturedWriting(): WritingItem | undefined {
  return writingList.find((item) => item.featured);
}

export function getInstagramSeries(): WritingItem[] {
  return writingList.filter((item) => item.platform === "instagram");
}

/** The events axis for the tick illustration: 2022 to 2026, spec 4.2. */
export const EVENTS_AXIS = { from: 2022, to: 2026 } as const;
