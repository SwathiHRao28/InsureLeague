import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BlogPostCard } from "@/components/blog/BlogPostCard";
import { JsonLd } from "@/components/JsonLd";
import { getPublishedPostBySlug, postPreview } from "@/lib/blog";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { BUSINESS, SITE_URL } from "@/lib/site";

export const revalidate = 300;

// Posts are rendered on first visit and then cached; nothing is fetched at build time.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) return {};
  return pageMetadata({
    title: post.title,
    description: postPreview(post, 155),
    path: `/blogs/${post.slug}`,
    type: "article",
    publishedTime: post.published_at,
    modifiedTime: post.updated_at,
    image: post.cover_image_url,
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) notFound();

  const url = `${SITE_URL}/blogs/${post.slug}`;

  return (
    <section className="section-tint py-8 sm:py-12">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: postPreview(post, 155),
            datePublished: post.published_at,
            dateModified: post.updated_at,
            mainEntityOfPage: url,
            url,
            ...(post.cover_image_url || post.image_urls.length
              ? { image: [post.cover_image_url, ...post.image_urls].filter(Boolean) }
              : {}),
            author: { "@type": "Organization", name: BUSINESS.name, url: SITE_URL },
            publisher: { "@id": `${SITE_URL}/#business` },
          },
          breadcrumbJsonLd([
            { name: "Home", path: "" },
            { name: "Blogs", path: "/blogs" },
            { name: post.title, path: `/blogs/${post.slug}` },
          ]),
        ]}
      />
      <div className="mx-auto max-w-5xl px-3 sm:px-6">
        <Link href="/blogs" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" /> All blogs
        </Link>
        <BlogPostCard post={post} titleAs="h1" priorityImage />
      </div>
    </section>
  );
}
