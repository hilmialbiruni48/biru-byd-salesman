import type { MetadataRoute } from "next";
import { VEHICLES } from "@/lib/vehicles";
import { getPublishedArticles } from "@/lib/articles-repo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://biru-hakaauto.vercel.app";
  const { articles } = await getPublishedArticles();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/perbandingan`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/simulasi-kredit`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/artikel`, changeFrequency: "weekly", priority: 0.85 },
  ];

  const modelRoutes: MetadataRoute.Sitemap = VEHICLES.map((v) => ({
    url: `${baseUrl}/model/${v.slug}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const articleRoutes: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${baseUrl}/artikel/${a.slug}`,
    lastModified: new Date(a.updated_at || a.published_at || a.created_at),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...modelRoutes, ...articleRoutes];
}
