import type { MetadataRoute } from "next";

import { getWorkProjects } from "@/lib/work.server";
import { SITE_URL } from "@/lib/constants";

const baseUrl = SITE_URL;

/**
 * Omitted `lastModified` on purpose: this route has no per-URL modification
 * date to report, and stamping every entry with the request time tells crawlers
 * every page changed on every crawl.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getWorkProjects();

  return [
    {
      url: `${baseUrl}/`,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${baseUrl}/cv`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...projects.map((project) => ({
      url: `${baseUrl}/work/${project.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
  ];
}
