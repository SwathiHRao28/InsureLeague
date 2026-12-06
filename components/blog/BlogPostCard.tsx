"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, MessageCircle, Share2 } from "lucide-react";
import { BlogContent } from "@/components/blog/BlogContent";
import { cn, formatDate } from "@/lib/utils";
import markImg from "@/public/images/logo/insureleague-mark.png";

export interface BlogPostCardData {
  slug: string;
  title: string;
  content: string;
  cover_image_url: string | null;
  image_urls: string[];
  published_at: string;
}

// A post as one framed card: title and text on the left (the text scrolls inside the card),
// photos on the right (swipe or use the arrows), name, date and actions along the bottom.
// On phones the photos sit on top and the text below.
export function BlogPostCard({
  post,
  titleAs: Title = "h2",
  priorityImage = false,
}: {
  post: BlogPostCardData;
  titleAs?: "h1" | "h2";
  priorityImage?: boolean;
}) {
  const photos = [post.cover_image_url, ...post.image_urls].filter((u): u is string => !!u);
  const href = `/blogs/${post.slug}`;

  async function share() {
    const url = `${window.location.origin}${href}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {
      // Closing the share sheet counts as an error; nothing to do.
    }
  }

  return (
    <article className="rounded-[1.75rem] border border-border bg-white p-3 shadow-[0_24px_60px_rgba(15,23,42,0.06)] sm:p-4">
      <div
        className={cn(
          "grid grid-cols-1 gap-3 sm:gap-4",
          photos.length > 0 && "md:h-[30rem] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
        )}
      >
        {photos.length > 0 && (
          <div className="min-w-0 md:order-2 md:h-full">
            <PostPhotos photos={photos} title={post.title} priority={priorityImage} />
          </div>
        )}

        <div className={cn("flex min-h-0 min-w-0 flex-col px-3 pb-2 pt-3 sm:px-5 sm:pt-5", photos.length === 0 && "md:h-[30rem]")}>
          <Title className="text-3xl leading-tight text-foreground sm:text-4xl">
            {Title === "h2" ? (
              <Link href={href} className="hover:text-primary">
                {post.title}
              </Link>
            ) : (
              post.title
            )}
          </Title>

          {/* The post text scrolls inside the card, so long posts don't stretch the page. */}
          <div className="relative mt-4 min-h-0 flex-1">
            <div className="max-h-[22rem] overflow-y-auto pb-6 pr-3 [scrollbar-color:hsl(var(--primary)/0.35)_transparent] [scrollbar-width:thin] md:h-full md:max-h-none">
              <BlogContent content={post.content} compact />
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent" />
          </div>

          <footer className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent">
                <Image src={markImg} alt="" className="h-6 w-auto" />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="text-sm font-semibold text-foreground">InsureLeague</p>
                <Link href={href} className="text-xs text-muted-foreground hover:text-primary hover:underline">
                  <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
                </Link>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <IconAction href="/consultation" label="Ask an advisor">
                <MessageCircle className="h-[18px] w-[18px]" />
              </IconAction>
              <IconAction onClick={share} label="Share">
                <Share2 className="h-[18px] w-[18px]" />
              </IconAction>
            </div>
          </footer>
        </div>
      </div>
    </article>
  );
}

const iconActionClass =
  "inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-primary transition-colors hover:bg-accent";

function IconAction({
  href,
  onClick,
  label,
  children,
}: {
  href?: string;
  onClick?: () => void;
  label: string;
  children: React.ReactNode;
}) {
  const content = (
    <>
      {children}
      <span className="hidden sm:inline">{label}</span>
    </>
  );
  return href ? (
    <Link href={href} className={iconActionClass} aria-label={label}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={iconActionClass} aria-label={label}>
      {content}
    </button>
  );
}

function PostPhotos({ photos, title, priority }: { photos: string[]; title: string; priority: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = photos.length;

  function goTo(i: number) {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }

  return (
    <div className="group relative h-full overflow-hidden rounded-2xl bg-accent">
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((src, i) => (
          <div key={src} className="relative aspect-[4/5] w-full shrink-0 snap-center overflow-hidden sm:aspect-[4/3] md:aspect-auto md:h-full">
            {/* Blurred fill behind the photo, so any shape of photo looks deliberate. */}
            <Image src={src} alt="" fill sizes="10vw" className="scale-110 object-cover opacity-60 blur-2xl" />
            <Image
              src={src}
              alt={count > 1 ? `${title}, photo ${i + 1} of ${count}` : title}
              fill
              sizes="(min-width: 768px) 520px, 100vw"
              className="object-contain"
              priority={priority && i === 0}
            />
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <span className="absolute right-3 top-3 rounded-full bg-primary/90 px-2.5 py-1 text-xs font-semibold text-white">
            {index + 1}/{count}
          </span>
          {index > 0 && (
            <ArrowButton side="left" onClick={() => goTo(index - 1)} label="Previous photo">
              <ChevronLeft className="h-5 w-5" />
            </ArrowButton>
          )}
          {index < count - 1 && (
            <ArrowButton side="right" onClick={() => goTo(index + 1)} label="Next photo">
              <ChevronRight className="h-5 w-5" />
            </ArrowButton>
          )}
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {photos.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show photo ${i + 1} of ${count}`}
                className={cn("h-1.5 rounded-full transition-all", i === index ? "w-4 bg-primary" : "w-1.5 bg-white/80")}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ArrowButton({
  side,
  onClick,
  label,
  children,
}: {
  side: "left" | "right";
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "absolute top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-foreground shadow transition-opacity hover:bg-white sm:flex sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100",
        side === "left" ? "left-3" : "right-3"
      )}
    >
      {children}
    </button>
  );
}
