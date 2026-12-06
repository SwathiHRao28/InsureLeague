import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BlogPostForm } from "@/components/admin/BlogPostForm";

export default function NewBlogPostPage() {
  return (
    <div>
      <Link href="/admin/blogs" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" />
        Back to blogs
      </Link>
      <h1 className="mt-4 text-2xl">New post</h1>
      <div className="mt-6">
        <BlogPostForm />
      </div>
    </div>
  );
}
