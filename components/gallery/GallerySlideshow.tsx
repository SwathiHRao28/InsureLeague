"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Photo = { src: string; alt: string };

// Shows one photo at a time and moves on every few seconds. Pauses while hovered or when the
// tab is hidden, and doesn't auto-advance for visitors who have asked for reduced motion.
export function GallerySlideshow({ photos, intervalMs = 3000 }: { photos: Photo[]; intervalMs?: number }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = photos.length;

  const go = useCallback((step: number) => setIndex((i) => (i + step + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) go(1);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, paused, intervalMs, go]);

  if (count === 0) return null;

  return (
    <div
      className="relative overflow-hidden rounded-3xl bg-slate-900 shadow-[0_24px_60px_rgba(15,23,42,0.12)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Photo gallery"
    >
      <div className="relative aspect-[4/3] sm:aspect-[16/9]">
        {photos.map((photo, i) => {
          // Only the current photo and its neighbours are loaded; the rest wait their turn.
          const near = i === index || i === (index + 1) % count || i === (index - 1 + count) % count;
          if (!near) return null;
          return (
            <div
              key={photo.src}
              className={cn(
                "absolute inset-0 transition-opacity duration-700",
                i === index ? "opacity-100" : "opacity-0"
              )}
              aria-hidden={i !== index}
            >
              {/* Blurred copy fills the frame so portrait and landscape photos both look intentional. */}
              <Image src={photo.src} alt="" fill sizes="10vw" className="scale-110 object-cover opacity-60 blur-2xl" />
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1280px) 1200px, 100vw"
                className="object-contain"
                priority={i === 0}
              />
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <>
          <SlideButton side="left" label="Previous photo" onClick={() => go(-1)}>
            <ChevronLeft className="h-5 w-5" />
          </SlideButton>
          <SlideButton side="right" label="Next photo" onClick={() => go(1)}>
            <ChevronRight className="h-5 w-5" />
          </SlideButton>
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {photos.map((photo, i) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1} of ${count}`}
                aria-current={i === index}
                className={cn(
                  "h-2 rounded-full transition-all",
                  i === index ? "w-6 bg-white" : "w-2 bg-white/50 hover:bg-white/80"
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function SlideButton({
  side,
  label,
  onClick,
  children,
}: {
  side: "left" | "right";
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-foreground shadow transition hover:bg-white",
        side === "left" ? "left-3" : "right-3"
      )}
    >
      {children}
    </button>
  );
}
