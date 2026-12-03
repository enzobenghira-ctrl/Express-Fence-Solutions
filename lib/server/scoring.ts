import "server-only";

// Lead scoring (brief §6 + docs/efs-brief-decisions.md). Pure functions: answers + config in,
// bucket out — unit-tested in tests/scoring.test.ts. The browser only ever learns the
// screen name and whether the lead is "qualified" (decisions file); never a bucket letter,
// an estimate or a threshold.

import type { QuizAnswers } from "@/lib/forms/quiz";
import { proBranch, type ProAnswers } from "@/lib/forms/pro";
import { BUDGET_TOP, CLADDING_SQFT, FENCE_FEET, GATE_COUNT, type PriceMode, type ScoringConfig, type UnitPrices } from "@/lib/server/pricing";
import type { Zone } from "@/lib/server/zones";

export type HomeBucket = "D" | "R" | "S+" | "S" | "C" | "B" | "A+" | "A" | "W";
export type ProBucket = "P1" | "P2" | "P3" | "P4" | "P5" | "VERIFY";
export type Bucket = HomeBucket | ProBucket;

/** What /api/lead returns (decisions file: brief's list + callback, pro_review, pro_spec_download). */
export type Screen =
  | "book"
  | "supply"
  | "options"
  | "waitlist"
  | "out_of_area"
  | "callback"
  | "pro_call"
  | "pro_spec"
  | "pro_review"
  | "pro_spec_download";

export const SCREEN_FOR: Record<Bucket, Screen> = {
  "A+": "book",
  A: "book",
  "S+": "supply",
  S: "supply",
  B: "options",
  R: "options",
  C: "waitlist",
  D: "out_of_area",
  W: "callback",
  P1: "pro_call",
  P2: "pro_call",
  P3: "pro_spec",
  P4: "pro_review",
  VERIFY: "pro_review",
  P5: "pro_spec_download",
};

/** Buckets the ad platforms optimize on (brief §6). Never D, R, B, C — nor W or VERIFY. */
const QUALIFIED = new Set<Bucket>(["A+", "A", "S+", "S", "P1", "P2", "P3", "P4"]);
export const isQualified = (b: Bucket) => QUALIFIED.has(b);

// ---------------------------------------------------------------- homeowner estimate

export interface Estimate {
  /** Estimated project value in USD; with basis "budget", the top of the customer's range. */
  value: number;
  /**
   * "prices": midpoint quantities × unit prices from config.
   * "budget": unit prices for a picked product aren't set yet, so the value is the top of
   * the budget range (decisions file) and the team email says "estimate based on budget".
   */
  basis: "prices" | "budget";
  mode: PriceMode;
}

const PRODUCT_ONLY = new Set(["own_installer", "diy"]);
/** Full outdoor package and container pool count as meeting the zone minimum and trigger A+ (decisions file). */
const FORCES_MINIMUM = ["full_package", "container_pool"];

export function priceMode(a: Pick<QuizAnswers, "path">): PriceMode {
  return PRODUCT_ONLY.has(a.path ?? "") ? "material" : "installed";
}

export function estimateValue(a: QuizAnswers, cfg: ScoringConfig): Estimate {
  const mode = priceMode(a);
  const p: UnitPrices = cfg.prices[mode];
  const products = a.products ?? [];
  const budgetTop = BUDGET_TOP[a.budget ?? ""] ?? 0;

  let total = 0;
  let missing = false;
  const add = (price: number | undefined, qty: number) => {
    if (price === undefined) missing = true;
    else total += price * qty;
  };
  for (const product of products) {
    switch (product) {
      case "fence":
        add(p.fencePerFt, FENCE_FEET[a.fenceLength ?? "not_sure"] ?? FENCE_FEET.not_sure);
        break;
      case "gate_pedestrian":
        add(p.gatePedestrian, GATE_COUNT[a.gatesPedestrian ?? "1"] ?? 1);
        break;
      case "gate_driveway":
        add(p.gateDriveway, GATE_COUNT[a.gatesDriveway ?? "1"] ?? 1);
        break;
      case "pergola":
        add(a.pergolaSize === "large" ? p.pergolaLarge : a.pergolaSize === "medium" ? p.pergolaMedium : p.pergolaSmall, 1);
        break;
      case "cladding":
        add(p.claddingPerSqft, CLADDING_SQFT[a.claddingArea ?? ""] ?? 0);
        break;
      case "container_pool":
        // Optional price: the pool already counts as meeting the minimum.
        if (p.containerPool !== undefined) total += p.containerPool;
        break;
      // "full_package" has no unit price; it counts as meeting the minimum.
    }
  }
  const priced = products.some((x) => !FORCES_MINIMUM.includes(x)) || (products.includes("container_pool") && p.containerPool !== undefined);
  if (missing || !priced) return { value: budgetTop, basis: "budget", mode };
  return { value: total, basis: "prices", mode };
}

// ---------------------------------------------------------------- homeowner buckets

/** Brief §6 homeowner table, first match wins, top to bottom. */
export function homeownerBucket(a: QuizAnswers, zone: Zone | null, est: Estimate, cfg: ScoringConfig): HomeBucket {
  if (zone === null) return "D";
  if (a.owner === "renting") return "R";

  const productOnly = PRODUCT_ONLY.has(a.path ?? "");
  const forcesMinimum = (a.products ?? []).some((p) => FORCES_MINIMUM.includes(p));
  const budgetTop = BUDGET_TOP[a.budget ?? ""] ?? 0;

  if (productOnly && est.value >= cfg.minMaterialOrder) return a.path === "own_installer" ? "S+" : "S";
  if (!productOnly && !forcesMinimum && est.value < cfg.zoneMinimum[zone]) return "C";
  // A budget gap needs a real estimate; with basis "budget" the value IS the budget top.
  if (est.basis === "prices" && budgetTop < cfg.budgetGapRatio * est.value) return "B";

  if (!productOnly) {
    const soon = a.timeline === "within_1_month" || a.timeline === "1_3_months";
    const upsell = (a.addons ?? []).length > 0 || forcesMinimum;
    if (soon && upsell) return "A+";
    if (soon) return "A";
  }
  return "W";
}

// ---------------------------------------------------------------- pro buckets

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "ymail.com", "hotmail.com", "outlook.com", "live.com", "msn.com",
  "icloud.com", "me.com", "mac.com", "aol.com", "proton.me", "protonmail.com", "gmx.com", "mail.com", "zoho.com",
]);

export function isFreeEmail(email: string | undefined): boolean {
  const domain = email?.split("@")[1]?.toLowerCase().trim();
  return Boolean(domain && FREE_EMAIL_DOMAINS.has(domain));
}

/** An Instagram handle or URL rather than a website. */
export function isInstagram(site: string | undefined): boolean {
  const s = (site ?? "").trim().toLowerCase();
  return s.startsWith("@") || s.includes("instagram.com");
}

/**
 * The hostname to check from a website answer, or null when there isn't one to check
 * (empty, or an Instagram handle — Instagram blocks automated checks, so it's taken as given).
 */
export function websiteHost(site: string | undefined): string | null {
  const s = (site ?? "").trim();
  if (!s || isInstagram(s)) return null;
  try {
    const host = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`).hostname.toLowerCase();
    return host.includes(".") ? host : null;
  } catch {
    return null;
  }
}

export interface VerifyInput {
  /** Result of the DNS check on the website answer: true/false, or null when there was no host to check. */
  websiteResolves: boolean | null;
}

/** Brief "Verify": website/Instagram missing or doesn't resolve, or a free email domain with no website. */
export function needsVerification(a: ProAnswers, v: VerifyInput): string | null {
  const site = (a.website ?? "").trim();
  if (!site) return "No website or Instagram given";
  if (!isInstagram(site) && v.websiteResolves === false) return `Website doesn't resolve (${site})`;
  if (!isInstagram(site) && v.websiteResolves === null) return `Website isn't a valid address (${site})`;
  if (isFreeEmail(a.email) && isInstagram(site)) return "Free email domain with no website (Instagram only)";
  return null;
}

/** Brief §6 pro table, first match wins; Verify overrides (decisions file: same screen as P4). */
export function proBucket(a: ProAnswers, verifyReason: string | null): { bucket: ProBucket; underlying: Exclude<ProBucket, "VERIFY"> } {
  const branch = proBranch(a.role);
  let underlying: Exclude<ProBucket, "VERIFY">;
  if (branch === "A" && ["permitting", "construction", "finishing"].includes(a.stage ?? "")) underlying = "P1";
  else if ((branch === "A" && ["2_5", "6_plus"].includes(a.frequency ?? "")) || (branch === "B" && ["35k_50k", "50k_plus"].includes(a.monthlySpend ?? "")))
    underlying = "P2";
  else if ((branch === "A" && a.stage === "design") || (branch === "C" && a.currentProject === "yes")) underlying = "P3";
  else if (branch === "B") underlying = "P4"; // Standard tier: spend $20k–$35k/month
  else underlying = "P5"; // architect, no current project
  return { bucket: verifyReason ? "VERIFY" : underlying, underlying };
}
