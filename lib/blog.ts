// Server-side only: uses the service-role key. Never import from a client component.
import { createServiceRoleClient } from "@/lib/supabase/server";
import { plainText } from "@/components/blog/BlogContent";

export const BLOG_IMAGE_BUCKET = "blog-images";

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  image_urls: string[];
  published: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export type BlogPostSummary = Pick<
  BlogPost,
  "id" | "slug" | "title" | "excerpt" | "content" | "cover_image_url" | "image_urls" | "published_at" | "updated_at"
>;

const SUMMARY_COLUMNS = "id, slug, title, excerpt, content, cover_image_url, image_urls, published_at, updated_at";

// Public reads never throw: if the database is unreachable (or not configured during a build),
// the blog shows as empty instead of taking the page down.
export async function getPublishedPosts(): Promise<BlogPostSummary[]> {
  try {
    const { data, error } = await createServiceRoleClient()
      .from("blog_posts")
      .select(SUMMARY_COLUMNS)
      .eq("published", true)
      .order("published_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  } catch (error) {
    console.error("Failed to load blog posts:", error);
    return [];
  }
}

export async function getPublishedPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const { data, error } = await createServiceRoleClient()
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Failed to load blog post:", error);
    return null;
  }
}

// A short plain-text preview: the admin's own summary if given, otherwise the start of the post.
export function postPreview(post: Pick<BlogPost, "excerpt" | "content">, length = 180) {
  if (post.excerpt?.trim()) return post.excerpt.trim();
  const text = plainText(post.content).replace(/\s+/g, " ");
  return text.length > length ? `${text.slice(0, length).replace(/\s+\S*$/, "")}…` : text;
}

export function slugify(title: string) {
  return (
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/[\s-]+/g, "-")
      .slice(0, 80)
      .replace(/-+$/, "") || "post"
  );
}

// Storage object path from one of our public photo URLs (null for anything else).
export function storagePathFromUrl(url: string) {
  const marker = `/storage/v1/object/public/${BLOG_IMAGE_BUCKET}/`;
  const index = url.indexOf(marker);
  return index === -1 ? null : decodeURIComponent(url.slice(index + marker.length));
}
