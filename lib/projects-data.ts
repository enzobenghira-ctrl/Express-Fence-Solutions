// Real projects only. Each project is tagged Residential or Trade so its card ends with the
// matching funnel button; untagged (null) projects show both until the owner tags them.

import { todo, type Fact } from "@/lib/facts";
import { REAL_INSTALL_PHOTOS } from "@/lib/images";

export type ProjectCategory = "fences" | "gates" | "pergolas" | "cladding" | "builder";

export interface Project {
  photo: { src: string; alt: string };
  /** Brief §7 caption is "City · scope", e.g. "Pinecrest · WPC privacy fence + driveway gate". [TODO: EFS to supply per photo] */
  city: Fact;
  /** Scope as the owner labelled it (e.g. "WPC Fence and Gate"). */
  product: string;
  tag: "Residential" | "Trade" | null;
  /** Builder's name, shown with a "Builder project" tag — only where the builder permits it. */
  builder: string | null;
  categories: ProjectCategory[];
}

const PRODUCT_BY_PHOTO: Record<string, string> = {
  "/images/fence-black-pool-patio.jpg": "WPC Fence",
  "/images/fence-light-grey-white-frame-turf.jpg": "WPC Fence",
  "/images/fence-light-grey-decorative-patio.webp": "WPC Fence",
  "/images/gate-black-sliding-driveway.jpg": "WPC Gate",
  "/images/fence-dark-brown-garden-path.jpg": "WPC Fence",
  "/images/gate-wood-look-black-frame-path.jpg": "WPC Gate",
  "/images/pergola-wood-look-waterfront.jpg": "WPC Pergola",
  "/images/pergola-brown-covered-patio.jpg": "WPC Pergola",
  "/images/gate-black-slat-double-turf.jpg": "WPC Gate",
  "/images/decking-grey-closeup.webp": "WPC Deck",
  "/images/deck-grey-waterfront-dock.jpg": "WPC Pergola and Deck",
  "/images/pergola-wood-look-garden-dining.jpg": "WPC Pergola",
  "/images/fence-waterway-turf.jpg": "WPC Fence",
  "/images/fence-black-modern-home.jpg": "WPC Fence and Gate",
  "/images/fence-charcoal-white-frame.jpg": "WPC Fence",
  "/images/gate-charcoal-single.jpg": "WPC Gate",
  "/images/gate-wood-black-miami.jpg": "WPC Gate",
};

// Filter chips (brief §7: All · Fences · Gates · Pergolas · Cladding · Builder projects).
const CATEGORIES_BY_PRODUCT: Record<string, ProjectCategory[]> = {
  "WPC Fence": ["fences"],
  "WPC Fence and Gate": ["fences", "gates"],
  "WPC Gate": ["gates"],
  "WPC Pergola": ["pergolas"],
  "WPC Pergola and Deck": ["pergolas"],
  "WPC Cladding": ["cladding"],
};

/** Builder name per photo, where the builder permits it. Empty until EFS confirms one. */
const BUILDER_BY_PHOTO: Record<string, string> = {};

export const PROJECTS: Project[] = REAL_INSTALL_PHOTOS.map((photo) => {
  const product = PRODUCT_BY_PHOTO[photo.src] ?? "WPC";
  const builder = BUILDER_BY_PHOTO[photo.src] ?? null;
  return {
    photo,
    city: todo("city"),
    product,
    tag: null,
    builder,
    categories: [...(CATEGORIES_BY_PRODUCT[product] ?? []), ...(builder ? (["builder"] as const) : [])],
  };
});
