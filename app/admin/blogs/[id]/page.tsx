import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { BlogPostForm } from "@/components/admin/BlogPostForm";
import { DeleteBlogPostButton } from "@/components/admin/DeleteBlogPostButton";
import type { BlogPost } from "@/lib/blog";

export default async function EditBlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const { data } = await createServiceRoleClient().from("blog_posts").select("*").eq("id", id).maybeSingle();
  const post = data as BlogPost | null;
  if (!post) notFound();

  return (
    <div>
      <Link href="/admin/blogs" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" />
        Back to blogs
      </Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl">Edit post</h1>
        <DeleteBlogPostButton id={post.id} redirectOnDelete="/admin/blogs" />
      </div>
      <div className="mt-6">
        <BlogPostForm
          initial={{
            id: post.id,
            slug: post.slug,
            title: post.title,
            excerpt: post.excerpt ?? "",
            content: post.content,
            coverImageUrl: post.cover_image_url,
            imageUrls: post.image_urls ?? [],
            published: post.published,
          }}
        />
      </div>
    </div>
  );
}
