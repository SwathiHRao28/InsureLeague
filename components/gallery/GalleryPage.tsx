import Link from "next/link";
import { Award, Images, Presentation, type LucideIcon } from "lucide-react";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { galleryCategories, getGalleryPhotos, type GalleryCategory } from "@/lib/gallery";
import { cn } from "@/lib/utils";

const tabIcons: Record<string, LucideIcon> = { all: Images, recognition: Award, training: Presentation };

export function GalleryPage({ category }: { category?: GalleryCategory }) {
  const all = getGalleryPhotos();
  const photos = category ? all.filter((p) => p.category === category) : all;
  const tabs = [
    { key: "all", slug: undefined as GalleryCategory | undefined, label: "All", href: "/gallery", count: all.length },
    ...galleryCategories.map((c) => ({
      key: c.slug,
      slug: c.slug as GalleryCategory | undefined,
      label: c.label,
      href: `/gallery/${c.slug}`,
      count: all.filter((p) => p.category === c.slug).length,
    })),
  ];

  return (
    <>
      <section className="section-tint relative overflow-hidden">
        {/* Soft teal glows behind the heading. */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="container-page relative py-10 text-center sm:py-14">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-primary shadow-sm">
            <Images className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-4xl sm:text-5xl">Gallery</h1>
          <p className="mt-3 text-sm font-medium text-muted-foreground">
            {all.length} photos · {galleryCategories.map((c) => c.label).join(" & ")}
          </p>

          <nav
            aria-label="Gallery categories"
            className="mx-auto mt-7 inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-border bg-white p-1.5 shadow-sm"
          >
            {tabs.map((tab) => {
              const active = tab.slug === category;
              const Icon = tabIcons[tab.key];
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors sm:gap-2 sm:px-5",
                    active ? "bg-primary text-primary-foreground shadow" : "text-foreground/75 hover:bg-accent hover:text-primary"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                  <span
                    className={cn(
                      "hidden rounded-full px-2 py-0.5 text-xs sm:inline",
                      active ? "bg-white/20 text-primary-foreground" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {tab.count}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-page">
          {photos.length > 0 ? (
            <GalleryGrid photos={photos} />
          ) : (
            <div className="mx-auto max-w-md rounded-3xl border border-dashed border-border p-10 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent text-primary">
                <Images className="h-5 w-5" />
              </span>
              <p className="mt-4 font-semibold text-foreground">Photos coming soon</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
