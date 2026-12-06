// Gallery photos come straight from folders: drop a photo into public/gallery/<category>/
// and it appears on the site after the next deploy. Photos are shown in filename order,
// so naming them 01-..., 02-... controls the order.
import fs from "node:fs";
import path from "node:path";

export const galleryCategories = [
  { slug: "recognition", label: "Recognition" },
  { slug: "training", label: "Training" },
] as const;

export type GalleryCategory = (typeof galleryCategories)[number]["slug"];

export interface GalleryPhoto {
  src: string;
  category: GalleryCategory;
  alt: string;
}

const PHOTO_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

export function getGalleryPhotos(category?: GalleryCategory): GalleryPhoto[] {
  const categories = category ? galleryCategories.filter((c) => c.slug === category) : galleryCategories;
  return categories.flatMap(({ slug, label }) => {
    const dir = path.join(process.cwd(), "public", "gallery", slug);
    let files: string[] = [];
    try {
      files = fs.readdirSync(dir);
    } catch {
      return [];
    }
    return files
      .filter((file) => PHOTO_EXTENSIONS.has(path.extname(file).toLowerCase()))
      .sort(collator.compare)
      .map((file, index) => ({
        src: `/gallery/${slug}/${encodeURIComponent(file)}`,
        category: slug,
        alt: `InsureLeague ${label.toLowerCase()} photo ${index + 1}`,
      }));
  });
}
