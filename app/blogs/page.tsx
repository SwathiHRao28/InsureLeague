import type { Metadata } from "next";
import { Newspaper } from "lucide-react";
import { BlogPostCard } from "@/components/blog/BlogPostCard";
import { getPublishedPosts } from "@/lib/blog";
import { pageMetadata } from "@/lib/seo";

// New posts from the admin appear immediately (the admin save refreshes this page);
// this is only a fallback refresh.
export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "Blogs",
  description: "Insights on insurance planning, regulatory updates, and product launches from InsureLeague.",
  path: "/blogs",
});

export default async function BlogsPage() {
  const posts = await getPublishedPosts();

  return (
    <section className="section-tint py-8 sm:py-12">
      <div className="mx-auto max-w-5xl px-3 sm:px-6">
        <h1 className="sr-only">Blogs</h1>
        {posts.length > 0 ? (
          <div className="space-y-8">
            {posts.map((post, i) => (
              <BlogPostCard key={post.id} post={post} priorityImage={i === 0} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent text-primary">
              <Newspaper className="h-5 w-5" />
            </span>
            <p className="mt-4 font-semibold text-foreground">No posts yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Check back soon for our first post.</p>
          </div>
        )}
      </div>
    </section>
  );
}
