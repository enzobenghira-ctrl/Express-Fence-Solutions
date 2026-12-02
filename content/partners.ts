// Builder partners (brief §8). Data-driven so EFS can add a partner without touching
// components: add an entry to PARTNERS (and its logo to public/partners/).
//
// Facts here are the ones EFS confirmed in the brief: partner names, websites and the
// relationship lines. Never add project names, scope per project, project counts or a
// partner quote without EFS confirming them — use todo(...) until then. A quote block shows
// only when `quote` holds real, approved text (brief §8).

import { todo, type Fact } from "@/lib/facts";

export interface Partner {
  slug: string;
  name: string;
  href: string;
  /** One short line under the logo (brief §8, confirmed by EFS). */
  relationship: string;
  /**
   * Strip logo in public/partners/: a transparent PNG in the site's dark color, made from the
   * partner's official file by scripts/make-strip-logos.cjs (background and color only; shapes
   * untouched). width/height are the file's pixels; inkHeight is the height of the logo itself
   * inside the 2 px transparent padding, used to match the logos' visual height in the strip.
   */
  logo: { src: string; width: number; height: number; inkHeight: number };
}

export const PARTNERS: Partner[] = [
  {
    slug: "blanco-design-build",
    name: "Blanco Design + Build",
    href: "https://blancodesignbuild.com",
    relationship: "WPC in their new luxury homes",
    // Official logo from EFS (original: blanco-logo.jpg, 200×200).
    logo: { src: "/partners/blanco-logo-strip.png", width: 204, height: 69, inkHeight: 65 },
  },
  {
    slug: "coastal-signature-homes",
    name: "Coastal Signature Homes",
    href: "https://coastalsignaturehomes.net",
    relationship: "WPC upgrades in renovated homes",
    // Official logo from EFS (original: coastal-signature-homes-logo.jpg, 150×150, low resolution).
    // Only 88 px of logo height, so it's shown at 44 px: pixel for pixel on 2x phone screens.
    // Don't enlarge it until a higher-resolution file arrives.
    logo: { src: "/partners/coastal-signature-homes-logo-strip.png", width: 108, height: 92, inkHeight: 88 },
  },
];

export interface CaseStudy {
  partner: string;
  headline: string;
  summary: string;
  /** 1–2 named homes with city and scope. */
  homes: Fact;
  /** 4–6 real photos: { src, alt } in public/images/. */
  photos: { src: string; alt: string }[];
  photosTodo: Fact;
  /** Approved quote text only. null hides the quote block. */
  quote: { text: string; author: string } | null;
}

/** Featured on /builders; a teaser card on the homepage. */
export const FEATURED_CASE_STUDY: CaseStudy = {
  partner: "blanco-design-build",
  headline: "WPC in Blanco Design + Build's new luxury homes",
  summary:
    "An ongoing developer partnership: EFS WPC products are installed across many of Blanco Design + Build's new luxury homes in Miami, and in each new project they launch.",
  homes: todo("1–2 named Blanco homes with city and scope supplied"),
  photos: [],
  photosTodo: todo("4–6 real photos of Blanco homes"),
  quote: null, // [TODO: approved 1–2 sentence quote from Sebastian Blanco]
};

/** Secondary card on /builders: the value-add angle for builders who renovate to resell or rent. */
export const SECONDARY_CASE_STUDY: CaseStudy = {
  partner: "coastal-signature-homes",
  headline: "WPC upgrades in renovated homes",
  summary:
    "Coastal Signature Homes, a Fort Myers luxury custom builder and remodeler, installs EFS WPC products in the homes they renovate to resell or rent, upgrading them and raising their value.",
  homes: todo("one Coastal Signature Homes project"),
  photos: [],
  photosTodo: todo("before/after photos, if available"),
  quote: null,
};

export const partnerBySlug = (slug: string) => PARTNERS.find((p) => p.slug === slug)!;

/**
 * Looping video of partner work under the logos (homepage and /builders). The owner
 * confirmed on 2026-12-02 that it is real footage of a real job, shown with no caption.
 * The loop starts on the wide pergola shot, so it restarts on one of the edit's own cuts.
 */
export const PARTNERS_PROOF_VIDEO = {
  poster: "/videos/partners-proof-poster.webp",
  desktop: { webm: "/videos/partners-proof-desktop.webm", mp4: "/videos/partners-proof-desktop.mp4" },
  mobile: { webm: "/videos/partners-proof-phone.webm", mp4: "/videos/partners-proof-phone.mp4" },
};
