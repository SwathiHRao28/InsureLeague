import type { MetadataRoute } from "next";
import { corporateProducts, individualProducts } from "@/data/products";
import { getPublishedPosts } from "@/lib/blog";
import { galleryCategories } from "@/lib/gallery";
import { SITE_URL } from "@/lib/site";

// Refreshed whenever a blog post is saved, and at least hourly.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const pages: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/corporate", priority: 0.9 },
    { path: "/individual", priority: 0.9 },
    { path: "/corporate/employee-benefits", priority: 0.9 },
    { path: "/services", priority: 0.8 },
    { path: "/consultation", priority: 0.8 },
    { path: "/contact", priority: 0.8 },
    { path: "/about", priority: 0.7 },
    { path: "/blogs", priority: 0.7 },
    { path: "/partners", priority: 0.6 },
    { path: "/gallery", priority: 0.5 },
    ...galleryCategories.map((c) => ({ path: `/gallery/${c.slug}`, priority: 0.4 })),
    ...corporateProducts.map((p) => ({ path: `/corporate/${p.slug}`, priority: 0.7 })),
    ...individualProducts.map((p) => ({ path: `/individual/${p.slug}`, priority: 0.7 })),
  ];

  const posts = await getPublishedPosts();

  return [
    ...pages.map(({ path, priority }) => ({
      url: `${SITE_URL}${path}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority,
    })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/blogs/${post.slug}`,
      lastModified: new Date(post.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
