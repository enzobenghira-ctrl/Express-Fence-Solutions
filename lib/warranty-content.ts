// Warranty wording for /warranty, product pages, the trust strip and the FAQs (brief §7).
// Owner decisions 2026-12-02:
// - These are MANUFACTURER warranties: always say "manufacturer warranty" and keep each
//   product's conditions word for word.
// - Never name the manufacturers anywhere on the site (or in this repo).
// - Only WPC fence boards, pergolas and decking carry a warranty claim. Cladding, gates and
//   the other products have none yet: don't add one without EFS confirming it.
// - Claims go through EFS: "Contact EFS and we'll handle the claim with the manufacturer."

import type { Fact } from "@/lib/facts";

export interface ProductWarranty {
  /** Who it covers, e.g. "WPC fence boards". */
  name: string;
  /** Short line for the product page and spec table. */
  short: string;
  /** Full terms, conditions kept as EFS gave them. */
  terms: string;
}

const TEN_YEAR_TERMS =
  "10-year limited manufacturer warranty, covering manufacturing defects when installed per the manufacturer's instructions under normal service conditions.";

/** Products with a manufacturer warranty, by product slug. Every other product has none yet. */
export const PRODUCT_WARRANTY: Record<string, ProductWarranty> = {
  "wpc-fencing": { name: "WPC fence boards", short: "10-year limited manufacturer warranty", terms: TEN_YEAR_TERMS },
  "wpc-pergolas": { name: "WPC pergolas", short: "10-year limited manufacturer warranty", terms: TEN_YEAR_TERMS },
  "wpc-decking": {
    name: "WPC decking",
    short: "Manufacturer warranty: 10 years on hollow decking, 15 years on solid",
    terms: "Manufacturer warranty of 10 years on hollow flooring and 15 years on solid flooring, under normal conditions and when used as designed.",
  },
};

/** Trust strip item (owner's wording). */
export const TRUST_WARRANTY = "10-year manufacturer warranty on WPC fences & pergolas";

export const WARRANTY_EXCLUSIONS =
  "These are manufacturer warranties: they cover manufacturing defects. They don't cover installation workmanship or aluminum components.";

export const WARRANTY_CLAIM = "Contact EFS and we'll handle the claim with the manufacturer.";

/** Homeowner and builder FAQ answer. */
export const WARRANTY_FAQ_ANSWER: Fact = [
  `Our WPC fence boards and pergolas carry a ${TEN_YEAR_TERMS.replace(/\.$/, "")}.`,
  "Our WPC decking carries a manufacturer warranty of 10 years on hollow flooring and 15 years on solid flooring, under normal conditions and when used as designed.",
  WARRANTY_EXCLUSIONS.replace("These are manufacturer warranties: they", "The warranties"),
  WARRANTY_CLAIM,
].join(" ");

/** /warranty is listed (footer link, sitemap, indexing) now that the terms are in. */
export const WARRANTY_READY = true;
