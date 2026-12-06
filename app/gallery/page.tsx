import type { Metadata } from "next";
import { GalleryPage } from "@/components/gallery/GalleryPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Gallery",
  description: "Photos of InsureLeague's recognition, training sessions and events.",
  path: "/gallery",
});

export default function GalleryAllPage() {
  return <GalleryPage />;
}
