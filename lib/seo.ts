import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

// One place that builds a page's search and link-preview tags, so every page gets
// a canonical URL and matching Open Graph / Twitter titles and descriptions.
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  modifiedTime,
  image,
}: {
  title?: string;
  description: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  image?: string | null;
}): Metadata {
  const ogTitle = title ? `${title} | InsureLeague` : "InsureLeague | Corporate & Individual Insurance Advisory";
  const images = image ? [{ url: image }] : undefined;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path || "/" },
    openGraph: {
      type,
      siteName: "InsureLeague",
      locale: "en_IN",
      url: path || "/",
      title: ogTitle,
      description,
      ...(images ? { images } : {}),
      ...(type === "article" ? { publishedTime, modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: ogTitle, description, ...(images ? { images } : {}) },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
