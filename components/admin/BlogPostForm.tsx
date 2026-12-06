"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ImagePlus, Loader2, X, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { createBlogImageUploadUrl, saveBlogPost } from "@/app/admin/blog-actions";
import { cn } from "@/lib/utils";

const BUCKET = "blog-images";
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const ACCEPTED = "image/jpeg,image/png,image/webp";

export interface BlogPostFormValues {
  id?: string;
  slug?: string;
  title: string;
  excerpt: string;
  content: string;
  coverImageUrl: string | null;
  imageUrls: string[];
  published: boolean;
}

const EMPTY: BlogPostFormValues = {
  title: "",
  excerpt: "",
  content: "",
  coverImageUrl: null,
  imageUrls: [],
  published: true,
};

export function BlogPostForm({ initial = EMPTY }: { initial?: BlogPostFormValues }) {
  const router = useRouter();
  const [values, setValues] = useState<BlogPostFormValues>(initial);
  const [uploading, setUploading] = useState<"cover" | "photos" | null>(null);
  const [isSaving, startSaving] = useTransition();
  const coverInput = useRef<HTMLInputElement>(null);
  const photosInput = useRef<HTMLInputElement>(null);

  const set = <K extends keyof BlogPostFormValues>(key: K, value: BlogPostFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  async function uploadPhoto(file: File): Promise<string | null> {
    if (!ACCEPTED.split(",").includes(file.type)) {
      toast.error(`${file.name}: only JPG, PNG or WebP photos can be uploaded.`);
      return null;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      toast.error(`${file.name} is larger than 10 MB.`);
      return null;
    }
    const signed = await createBlogImageUploadUrl(file.type).catch(() => null);
    if (!signed?.ok) {
      toast.error(signed?.error ?? "Could not prepare the upload. Please log in again.");
      return null;
    }
    const { error } = await createClient()
      .storage.from(BUCKET)
      .uploadToSignedUrl(signed.path, signed.token, file, { contentType: file.type });
    if (error) {
      toast.error(`${file.name} failed to upload.`);
      return null;
    }
    return signed.publicUrl;
  }

  async function handleCover(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploading("cover");
    const url = await uploadPhoto(file);
    if (url) set("coverImageUrl", url);
    setUploading(null);
    if (coverInput.current) coverInput.current.value = "";
  }

  async function handlePhotos(files: FileList | null) {
    if (!files?.length) return;
    setUploading("photos");
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      const url = await uploadPhoto(file);
      if (url) urls.push(url);
    }
    setValues((v) => ({ ...v, imageUrls: [...v.imageUrls, ...urls] }));
    setUploading(null);
    if (photosInput.current) photosInput.current.value = "";
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startSaving(async () => {
      const result = await saveBlogPost({
        id: values.id,
        title: values.title,
        excerpt: values.excerpt,
        content: values.content,
        coverImageUrl: values.coverImageUrl,
        imageUrls: values.imageUrls,
        published: values.published,
      }).catch(() => null);
      if (!result?.ok) {
        toast.error(result?.error ?? "Could not save the post. Please try again.");
        return;
      }
      toast.success(values.published ? "Post published." : "Draft saved.");
      router.push("/admin/blogs");
      router.refresh();
    });
  }

  const busy = isSaving || uploading !== null;

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5 rounded-2xl border border-border bg-white p-6 lg:col-span-2">
        <Field label="Title">
          <input
            value={values.title}
            onChange={(e) => set("title", e.target.value)}
            required
            maxLength={200}
            placeholder="e.g. Why every MSME needs Keyman Insurance"
            className={inputClass}
          />
        </Field>

        <Field label="Short summary (optional)" hint="Shown on the blog list. Leave empty to use the start of the post.">
          <textarea
            value={values.excerpt}
            onChange={(e) => set("excerpt", e.target.value)}
            maxLength={300}
            rows={2}
            className={inputClass}
          />
        </Field>

        <Field
          label="Post content"
          hint="Leave an empty line between paragraphs. Formatting: # Heading, **bold**, *italic*, and start lines with - for bullet points. Text pasted from ChatGPT keeps its formatting."
        >
          <textarea
            value={values.content}
            onChange={(e) => set("content", e.target.value)}
            required
            rows={18}
            maxLength={50000}
            className={cn(inputClass, "font-mono text-[13px] leading-relaxed")}
          />
        </Field>
      </div>

      <div className="space-y-6">
        <div className="rounded-2xl border border-border bg-white p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Cover photo</h2>
          <p className="mt-1 text-xs text-muted-foreground">Shown at the top of the post and on the blog list.</p>
          <div className="mt-4">
            {values.coverImageUrl ? (
              <PhotoThumb url={values.coverImageUrl} onRemove={() => set("coverImageUrl", null)} wide />
            ) : (
              <UploadButton
                label="Add cover photo"
                loading={uploading === "cover"}
                disabled={busy}
                onClick={() => coverInput.current?.click()}
              />
            )}
            <input
              ref={coverInput}
              type="file"
              accept={ACCEPTED}
              hidden
              onChange={(e) => handleCover(e.target.files)}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-white p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">More photos</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Shown as a swipeable gallery below the post. JPG, PNG or WebP, up to 10 MB each.
          </p>
          {values.imageUrls.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {values.imageUrls.map((url) => (
                <PhotoThumb
                  key={url}
                  url={url}
                  onRemove={() => set("imageUrls", values.imageUrls.filter((u) => u !== url))}
                />
              ))}
            </div>
          )}
          <div className="mt-4">
            <UploadButton
              label="Add photos"
              loading={uploading === "photos"}
              disabled={busy}
              onClick={() => photosInput.current?.click()}
            />
            <input
              ref={photosInput}
              type="file"
              accept={ACCEPTED}
              multiple
              hidden
              onChange={(e) => handlePhotos(e.target.files)}
            />
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-border bg-white p-6">
          <label className="flex items-start gap-2.5 text-sm text-foreground">
            <input
              type="checkbox"
              checked={values.published}
              onChange={(e) => set("published", e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-primary"
            />
            <span>
              <span className="font-semibold">Published</span>
              <span className="block text-xs text-muted-foreground">Untick to save as a draft that only admins can see.</span>
            </span>
          </label>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            {values.id ? "Save changes" : values.published ? "Publish post" : "Save draft"}
          </button>
          {values.id && values.slug && initial.published ? (
            <Link
              href={`/blogs/${values.slug}`}
              target="_blank"
              className="inline-flex w-full items-center justify-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              View on site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </div>
      </div>
    </form>
  );
}

const inputClass =
  "w-full rounded-xl border border-input bg-white px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-foreground">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

function UploadButton({
  label,
  loading,
  disabled,
  onClick,
}: {
  label: string;
  loading: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border px-4 py-6 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
      {loading ? "Uploading..." : label}
    </button>
  );
}

function PhotoThumb({ url, onRemove, wide }: { url: string; onRemove: () => void; wide?: boolean }) {
  return (
    <div className={cn("relative overflow-hidden rounded-xl bg-muted", wide ? "aspect-[16/9]" : "aspect-square")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="" className="h-full w-full object-cover" />
      <button
        type="button"
        onClick={onRemove}
        className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
        aria-label="Remove photo"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
