import type { MetadataRoute } from "next";
import { listAllDevotionals } from "@/lib/devotionals";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ggrcglobal.org";
  const published = await listAllDevotionals(false);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/archive`, changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/join`, changeFrequency: "monthly", priority: 0.7 },
  ];

  const devotionalRoutes: MetadataRoute.Sitemap = published.map((d) => ({
    url: `${baseUrl}/devotional/${d.slug}`,
    lastModified: d.updatedAt ? new Date(d.updatedAt) : new Date(d.date),
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  return [...staticRoutes, ...devotionalRoutes];
}
