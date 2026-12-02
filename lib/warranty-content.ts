// /warranty (brief §7): what's covered, for how long, what isn't, how to make a claim.
// All terms wait on EFS ([TODO: terms]). The page stays unlisted (lib/content-readiness.ts)
// until every section is filled; then it links from the footer and the product pages.

import { isTodo, todo, type Fact } from "@/lib/facts";

export interface WarrantySection {
  title: string;
  body: Fact;
}

export const WARRANTY_SECTIONS: WarrantySection[] = [
  { title: "What's covered", body: todo("what the warranty covers, per product line") },
  { title: "For how long", body: todo("warranty length per product line") },
  { title: "What isn't covered", body: todo("exclusions, e.g. DIY installation errors") },
  { title: "How to make a claim", body: todo("claim steps and contact") },
];

/** Warranty years for "Backed by a [N]-year warranty" (brief §3), once confirmed. */
export const WARRANTY_YEARS: Fact = todo("warranty years");

export const WARRANTY_READY = WARRANTY_SECTIONS.every((s) => !isTodo(s.body));
