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
  /** Logo file in public/partners/. Shown beside the name. Official SVG/PNG files preferred. */
  logo?: { src: string; width: number; height: number };
  /** Text wordmark for partners without a logo file; `italic` is set in italics. */
  wordmark?: { before: string; italic: string; after: string };
}

export const PARTNERS: Partner[] = [
  {
    slug: "blanco-design-build",
    name: "Blanco Design + Build",
    href: "https://blancodesignbuild.com",
    relationship: "WPC in their new luxury homes",
    // From blancodesignbuild.com (brand icon), until the official file arrives. [TODO: request SVG/PNG]
    logo: { src: "/partners/blanco-b-icon.png", width: 100, height: 100 },
  },
  {
    slug: "coastal-signature-homes",
    name: "Coastal Signature Homes",
    href: "https://coastalsignaturehomes.net",
    relationship: "WPC upgrades in renovated homes",
    // Their brand is a text wordmark (no logo file on their site).
    wordmark: { before: "Coastal ", italic: "Signature", after: " Homes" },
  },
];

/** Placeholder until EFS requests the official logo files from both partners. */
export const PARTNER_LOGO_TODO = todo("request official SVG/PNG logos from both partners");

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
