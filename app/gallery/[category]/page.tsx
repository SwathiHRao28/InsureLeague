import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GalleryPage } from "@/components/gallery/GalleryPage";
import { galleryCategories, type GalleryCategory } from "@/lib/gallery";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return galleryCategories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const match = galleryCategories.find((c) => c.slug === category);
  if (!match) return {};
  return pageMetadata({
    title: `${match.label} | Gallery`,
    description: `InsureLeague gallery: ${match.label.toLowerCase()} photos.`,
    path: `/gallery/${match.slug}`,
  });
}

export default async function GalleryCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!galleryCategories.some((c) => c.slug === category)) notFound();
  return <GalleryPage category={category as GalleryCategory} />;
}
