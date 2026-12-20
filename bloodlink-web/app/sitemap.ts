import type { MetadataRoute } from "next";
import { siteUrl } from "@/shared/config/site";

/**
 * Only public, indexable pages. Dashboard routes are excluded on purpose —
 * they are personal and gated.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "", priority: 1 },
    { path: "/blood-compatibility", priority: 0.8 },
    { path: "/privacy", priority: 0.5 },
    { path: "/help", priority: 0.5 },
    { path: "/contact", priority: 0.5 },
  ];

  return pages.map(({ path, priority }) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date("2026-12-11"),
    changeFrequency: "monthly" as const,
    priority,
  }));
}
