import type { Metadata } from "next";
import { SITE } from "@/lib/site-config";

// Brief §9 Meta: every page gets its own title (≤ 60 characters) and description
// (≤ 155), a canonical URL, and og/twitter tags built from that page's own copy — not the
// homepage's text copied everywhere. Keep titles short: " | Express Fence Solutions" is 26.

const DEFAULT_IMAGE = { url: "/images/fence-waterway-turf.jpg", alt: "Charcoal WPC privacy fence along a South Florida waterway" };

export interface PageMetaInput {
  title: string;
  description: string;
  /** Path for the canonical and og:url, e.g. "/builders". */
  path: string;
  /** Social image (defaults to the site image). */
  image?: { url: string; alt: string };
  robots?: Metadata["robots"];
}

export function pageMeta({ title, description, path, image = DEFAULT_IMAGE, robots }: PageMetaInput): Metadata {
  const url = path === "/" ? SITE.url : `${SITE.url}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE.name, locale: "en_US", type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
    ...(robots ? { robots } : {}),
  };
}
