"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/audit-log";
import { requireAdmin } from "@/lib/admin-auth";
import { BLOG_IMAGE_BUCKET, slugify, storagePathFromUrl } from "@/lib/blog";

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export type ActionResult<T = object> = ({ ok: true } & T) | { ok: false; error: string };

// Step 1 of a photo upload: hand the logged-in admin a one-time signed URL. The browser then
// uploads straight to Supabase Storage, so large photos never pass through our server.
export async function createBlogImageUploadUrl(
  contentType: string
): Promise<ActionResult<{ path: string; token: string; publicUrl: string }>> {
  await requireAdmin();
  const ext = ALLOWED_IMAGE_TYPES[contentType];
  if (!ext) return { ok: false, error: "Only JPG, PNG or WebP photos can be uploaded." };

  const now = new Date();
  const path = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${randomUUID()}.${ext}`;
  const storage = createServiceRoleClient().storage.from(BLOG_IMAGE_BUCKET);
  const { data, error } = await storage.createSignedUploadUrl(path);
  if (error || !data) {
    console.error("Signed upload URL error:", error);
    return { ok: false, error: "Could not prepare the upload. Please try again." };
  }
  return { ok: true, path: data.path, token: data.token, publicUrl: storage.getPublicUrl(data.path).data.publicUrl };
}

// Only photos stored in our own bucket may be attached to a post.
const ownImageUrl = z
  .string()
  .url()
  .refine(
    (url) => url.startsWith(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "") && storagePathFromUrl(url) !== null,
    "Invalid photo"
  );

const blogPostSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200, "Title is too long"),
  excerpt: z.string().trim().max(300, "Summary must be under 300 characters").optional(),
  content: z.string().trim().min(1, "Write the post content").max(50000, "Post is too long"),
  coverImageUrl: ownImageUrl.nullable(),
  imageUrls: z.array(ownImageUrl).max(30, "Up to 30 photos per post"),
  published: z.boolean(),
});

export type BlogPostInput = z.infer<typeof blogPostSchema>;

export async function saveBlogPost(input: BlogPostInput): Promise<ActionResult<{ id: string; slug: string }>> {
  const user = await requireAdmin();
  const parsed = blogPostSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.errors[0]?.message ?? "Please check the form." };
  }
  const { id, title, excerpt, content, coverImageUrl, imageUrls, published } = parsed.data;
  const supabase = createServiceRoleClient();

  const row = {
    title,
    excerpt: excerpt || null,
    content,
    cover_image_url: coverImageUrl,
    image_urls: imageUrls,
    published,
  };

  if (id) {
    const { data: existing } = await supabase
      .from("blog_posts")
      .select("slug, published, cover_image_url, image_urls")
      .eq("id", id)
      .maybeSingle();
    if (!existing) return { ok: false, error: "This post no longer exists." };

    const { error } = await supabase
      .from("blog_posts")
      .update({
        ...row,
        // A draft that goes live now is dated today, so it appears at the top of the blog.
        ...(published && !existing.published ? { published_at: new Date().toISOString() } : {}),
      })
      .eq("id", id);
    if (error) {
      console.error("Blog update error:", error);
      return { ok: false, error: "Could not save the post. Please try again." };
    }

    const kept = new Set([coverImageUrl, ...imageUrls]);
    await removeImages(
      [existing.cover_image_url, ...(existing.image_urls ?? [])].filter(
        (url): url is string => !!url && !kept.has(url)
      )
    );
    await logAdminAction({ action: "blog_updated", adminEmail: user.email ?? null, targetId: id, details: { title } });
    revalidateBlog(existing.slug);
    return { ok: true, id, slug: existing.slug };
  }

  const slug = await uniqueSlug(slugify(title));
  const { data, error } = await supabase.from("blog_posts").insert({ ...row, slug }).select("id").single();
  if (error || !data) {
    console.error("Blog insert error:", error);
    return { ok: false, error: "Could not save the post. Please try again." };
  }
  await logAdminAction({ action: "blog_created", adminEmail: user.email ?? null, targetId: data.id, details: { title } });
  revalidateBlog(slug);
  return { ok: true, id: data.id, slug };
}

export async function deleteBlogPost(id: string): Promise<ActionResult> {
  const user = await requireAdmin();
  const supabase = createServiceRoleClient();
  const { data: post } = await supabase
    .from("blog_posts")
    .select("slug, title, cover_image_url, image_urls")
    .eq("id", id)
    .maybeSingle();
  if (!post) return { ok: false, error: "This post no longer exists." };

  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  if (error) return { ok: false, error: "Could not delete the post. Please try again." };

  await removeImages([post.cover_image_url, ...(post.image_urls ?? [])].filter((u): u is string => !!u));
  await logAdminAction({ action: "blog_deleted", adminEmail: user.email ?? null, targetId: id, details: { title: post.title } });
  revalidateBlog(post.slug);
  return { ok: true };
}

async function uniqueSlug(base: string) {
  const { data } = await createServiceRoleClient()
    .from("blog_posts")
    .select("slug")
    .like("slug", `${base}%`);
  const taken = new Set((data ?? []).map((r) => r.slug));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

// Best effort: a leftover photo in storage is harmless, so failures are only logged.
async function removeImages(urls: string[]) {
  const paths = urls.map(storagePathFromUrl).filter((p): p is string => !!p);
  if (paths.length === 0) return;
  const { error } = await createServiceRoleClient().storage.from(BLOG_IMAGE_BUCKET).remove(paths);
  if (error) console.error("Failed to remove blog photos:", error);
}

function revalidateBlog(slug: string) {
  revalidatePath("/blogs");
  revalidatePath(`/blogs/${slug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/blogs");
}
