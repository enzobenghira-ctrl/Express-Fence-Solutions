// Phase 2 check (brief §11): every bucket rule has a sample answer set. Prices here are
// made-up test numbers, not EFS prices — real values live only in Vercel env vars.

import { describe, expect, it } from "vitest";
import type { QuizAnswers } from "@/lib/forms/quiz";
import type { ProAnswers } from "@/lib/forms/pro";
import { parseAmount, readScoringConfig, type ScoringConfig } from "@/lib/server/pricing";
import {
  SCREEN_FOR,
  estimateValue,
  homeownerBucket,
  isQualified,
  needsVerification,
  proBucket,
  type Bucket,
} from "@/lib/server/scoring";
import { validatePro, validateQuiz } from "@/lib/server/validate-leads";
import { lookupZone } from "@/lib/server/zones";

const TEST_ENV = {
  PRICE_FENCE_PER_FT_INSTALLED: "50",
  PRICE_FENCE_PER_FT_MATERIAL: "30",
  PRICE_GATE_PEDESTRIAN_INSTALLED: "1500",
  PRICE_GATE_PEDESTRIAN_MATERIAL: "900",
  PRICE_GATE_DRIVEWAY_INSTALLED: "5000",
  PRICE_GATE_DRIVEWAY_MATERIAL: "3000",
  PRICE_PERGOLA_SMALL_INSTALLED: "8000",
  PRICE_PERGOLA_SMALL_MATERIAL: "5000",
  PRICE_PERGOLA_MEDIUM_INSTALLED: "12000",
  PRICE_PERGOLA_MEDIUM_MATERIAL: "8000",
  PRICE_PERGOLA_LARGE_INSTALLED: "18000",
  PRICE_PERGOLA_LARGE_MATERIAL: "12000",
  PRICE_CLADDING_PER_SQFT_INSTALLED: "40",
  PRICE_CLADDING_PER_SQFT_MATERIAL: "25",
  MIN_MATERIAL_ORDER: "1000",
};
const PRICED: ScoringConfig = readScoringConfig(TEST_ENV);
const UNPRICED: ScoringConfig = readScoringConfig({}); // decisions file: drafts as defaults, no unit prices

const MIAMI = "33134"; // Miami-Dade → zone 1
const OKEECHOBEE = "34974"; // zone 3
const ORLANDO = "32801"; // out of area

const base: QuizAnswers = {
  zip: MIAMI,
  products: ["fence"],
  path: "efs_installs",
  fenceLength: "150_300", // 225 ft
  owner: "yes",
  hoa: "no",
  timeline: "1_3_months",
  budget: "20k_40k",
  contactName: "Test Person",
  phone: "3055550123",
  email: "test@example.com",
};

function home(a: Partial<QuizAnswers>, cfg = PRICED): Bucket {
  const answers = { ...base, ...a };
  const { zone } = lookupZone(answers.zip);
  return homeownerBucket(answers, zone, estimateValue(answers, cfg), cfg);
}

describe("config", () => {
  it("parses numbers and ranges", () => {
    expect(parseAmount("48")).toBe(48);
    expect(parseAmount("45-60")).toBe(52.5);
    expect(parseAmount("$1,200")).toBe(1200);
    expect(parseAmount("abc")).toBeUndefined();
  });
  it("uses the brief's drafts as defaults", () => {
    expect(UNPRICED.zoneMinimum).toEqual({ 1: 3000, 2: 6000, 3: 10000 });
    expect(UNPRICED.budgetGapRatio).toBe(0.7);
    expect(readScoringConfig({ BUDGET_GAP_RATIO: "65" }).budgetGapRatio).toBe(0.65);
  });
  it("maps ZIPs to zones", () => {
    expect(lookupZone(MIAMI)).toEqual({ zone: 1, county: "Miami-Dade" });
    expect(lookupZone("33401").zone).toBe(2); // West Palm Beach
    expect(lookupZone("34994").zone).toBe(3); // Stuart, Martin
    expect(lookupZone(OKEECHOBEE).zone).toBe(3);
    expect(lookupZone(ORLANDO).zone).toBeNull();
  });
});

describe("estimate", () => {
  it("multiplies midpoint sizes by installed or material prices", () => {
    expect(estimateValue(base, PRICED)).toEqual({ value: 225 * 50, basis: "prices", mode: "installed" });
    expect(estimateValue({ ...base, path: "diy" }, PRICED)).toMatchObject({ value: 225 * 30, mode: "material" });
    expect(estimateValue({ ...base, fenceLength: "300_plus" }, PRICED).value).toBe(400 * 50); // decisions: 300+ ft = 400 ft
    expect(estimateValue({ ...base, fenceLength: "not_sure" }, PRICED).value).toBe(150 * 50);
  });
  it("sums several products", () => {
    const a = { ...base, products: ["fence", "gate_driveway", "pergola"], gatesDriveway: "2", pergolaSize: "medium" };
    expect(estimateValue(a, PRICED).value).toBe(225 * 50 + 2 * 5000 + 12000);
  });
  it("falls back to the budget top when unit prices aren't set", () => {
    expect(estimateValue(base, UNPRICED)).toMatchObject({ value: 40000, basis: "budget" });
  });
});

describe("homeowner buckets (first match wins)", () => {
  it("D: out of area", () => expect(home({ zip: ORLANDO })).toBe("D"));
  it("R: renter", () => expect(home({ owner: "renting" })).toBe("R"));
  it("S+: product only, own installer, over the material minimum", () => expect(home({ path: "own_installer" })).toBe("S+"));
  it("S: product only, DIY, over the material minimum", () => expect(home({ path: "diy" })).toBe("S"));
  it("C: EFS installs, under the zone minimum", () => expect(home({ zip: OKEECHOBEE, fenceLength: "under_75" })).toBe("C"));
  it("B: budget top under 70% of the estimate", () => expect(home({ fenceLength: "300_plus", budget: "under_5k" })).toBe("B"));
  it("A+: installs, meets minimum, budget fits, within 3 months, add-ons", () => expect(home({ addons: ["pergola"] })).toBe("A+"));
  it("A: same without add-ons", () => expect(home({})).toBe("A"));
  it("W: in area, budget fits, 3–6 months", () => expect(home({ timeline: "3_6_months" })).toBe("W"));
  it("W: in area, budget fits, just researching", () => expect(home({ timeline: "researching", addons: ["gates"] })).toBe("W"));
  it("'Not sure yet' is scored as EFS installs", () => expect(home({ path: "not_sure" })).toBe("A"));
  it("product only under the material minimum falls through to W", () =>
    expect(home({ path: "diy", fenceLength: "under_75", budget: "under_5k" }, readScoringConfig({ ...TEST_ENV, MIN_MATERIAL_ORDER: "5000" }))).toBe("W"));
});

describe("owner decisions (docs/efs-brief-decisions.md)", () => {
  it("no prices: budget top below the zone minimum → C", () => expect(home({ zip: OKEECHOBEE, budget: "under_5k" }, UNPRICED)).toBe("C"));
  it("no prices: budget top at the zone minimum isn't C", () => expect(home({ zip: OKEECHOBEE, budget: "5k_10k" }, UNPRICED)).toBe("A"));
  it("no prices: never a budget gap", () => expect(home({ budget: "under_5k" }, UNPRICED)).toBe("A"));
  it("no prices: product-only → S/S+ by path", () => {
    expect(home({ path: "own_installer", budget: "under_5k" }, UNPRICED)).toBe("S+");
    expect(home({ path: "diy", budget: "under_5k" }, UNPRICED)).toBe("S");
  });
  it("full outdoor package meets the zone minimum and triggers A+", () =>
    expect(home({ zip: OKEECHOBEE, products: ["full_package"], fenceLength: undefined, budget: "under_5k" })).toBe("A+"));
  it("container pool 'need guidance' meets the zone minimum and triggers A+", () =>
    expect(home({ zip: OKEECHOBEE, products: ["container_pool"], fenceLength: undefined, budget: "under_5k" }, UNPRICED)).toBe("A+"));
  it("…but still needs a timeline within 3 months", () =>
    expect(home({ products: ["full_package"], fenceLength: undefined, timeline: "3_6_months" })).toBe("W"));
});

const pro = (a: Partial<ProAnswers>, verify: string | null = null) =>
  proBucket({ role: "developer", website: "example.com", email: "a@example.com", ...a } as ProAnswers, verify);

describe("pro buckets (first match wins)", () => {
  it("P1: developer in permitting", () => expect(pro({ stage: "permitting", frequency: "this_project" }).bucket).toBe("P1"));
  it("P1: GC under construction", () => expect(pro({ role: "gc", stage: "construction", frequency: "this_project" }).bucket).toBe("P1"));
  it("P2: builds 2+ projects a year (design stage)", () => expect(pro({ stage: "design", frequency: "6_plus" }).bucket).toBe("P2"));
  it("P2: contractor spend ≥ $35k/month", () => expect(pro({ role: "trade_contractor", monthlySpend: "35k_50k" }).bucket).toBe("P2"));
  it("P2: contractor spend $50k+/month", () => expect(pro({ role: "trade_contractor", monthlySpend: "50k_plus" }).bucket).toBe("P2"));
  it("P3: developer in design, this project only", () => expect(pro({ stage: "design", frequency: "this_project" }).bucket).toBe("P3"));
  it("P3: architect with a current project", () => expect(pro({ role: "architect", currentProject: "yes" }).bucket).toBe("P3"));
  it("P4: contractor spend $20k–$35k/month (Standard tier)", () => expect(pro({ role: "trade_contractor", monthlySpend: "20k_35k" }).bucket).toBe("P4"));
  it("P5: architect, no current project", () => expect(pro({ role: "architect", currentProject: "no" }).bucket).toBe("P5"));
  it("VERIFY overrides and keeps the underlying bucket", () =>
    expect(pro({ stage: "finishing" }, "Website doesn't resolve")).toEqual({ bucket: "VERIFY", underlying: "P1" }));
});

describe("verify rule", () => {
  const a = (over: Partial<ProAnswers>) => ({ role: "developer", website: "example.com", email: "a@example.com", ...over }) as ProAnswers;
  it("website missing", () => expect(needsVerification(a({ website: "" }), { websiteResolves: null })).toMatch(/No website/));
  it("website doesn't resolve", () => expect(needsVerification(a({}), { websiteResolves: false })).toMatch(/doesn't resolve/));
  it("free email with no website (Instagram only)", () =>
    expect(needsVerification(a({ website: "@builderco", email: "x@gmail.com" }), { websiteResolves: null })).toMatch(/Free email/));
  it("free email with a real website is fine", () => expect(needsVerification(a({ email: "x@gmail.com" }), { websiteResolves: true })).toBeNull());
  it("company email + Instagram is fine", () => expect(needsVerification(a({ website: "instagram.com/builderco" }), { websiteResolves: null })).toBeNull());
});

describe("screens and Qualified events", () => {
  it("maps every bucket to its final screen", () => {
    expect(SCREEN_FOR).toEqual({
      "A+": "book", A: "book", "S+": "supply", S: "supply", B: "options", R: "options", C: "waitlist", D: "out_of_area",
      W: "callback", P1: "pro_call", P2: "pro_call", P3: "pro_spec", P4: "pro_review", VERIFY: "pro_review", P5: "pro_spec_download",
    });
  });
  it("fires Qualified only for A, A+, S, S+ and P1–P4", () => {
    const qualified = (Object.keys(SCREEN_FOR) as Bucket[]).filter(isQualified).sort();
    expect(qualified).toEqual(["A", "A+", "P1", "P2", "P3", "P4", "S", "S+"].sort());
  });
});

describe("validation", () => {
  it("drops add-ons already picked and 'none' next to real picks", () => {
    const { values, errors } = validateQuiz({ ...base, products: ["fence", "pergola"], pergolaSize: "small", addons: ["pergola", "gates", "none"] });
    expect(errors).toEqual({});
    expect(values.addons).toEqual(["gates"]);
  });
  it("requires sizes only for picked products", () => {
    expect(validateQuiz({ ...base, products: ["fence", "cladding"] }).errors).toHaveProperty("claddingArea");
    expect(validateQuiz({ ...base }).errors).not.toHaveProperty("claddingArea");
  });
  it("out of area: only optional contact, but at least a phone or email", () => {
    expect(validateQuiz({ zip: ORLANDO }).errors).toHaveProperty("phone");
    expect(validateQuiz({ zip: ORLANDO, email: "x@example.com" }).errors).toEqual({});
  });
  it("DIY needs the acknowledgement and a delivery choice", () => {
    const { errors } = validateQuiz({ ...base, path: "diy" });
    expect(errors).toHaveProperty("diyAck");
    expect(errors).toHaveProperty("delivery");
  });
  it("builders are sent to the Pro form", () => expect(validateQuiz({ ...base, owner: "builder" }).errors).toHaveProperty("owner"));
  it("only accepts uploads under lead-uploads/", () => expect(validateQuiz({ ...base, photos: ["leads/2026-12-01/x.json"] }).errors).toHaveProperty("photos"));
  it("Pro branch C asks stage and location only with a current project", () => {
    const c = { role: "architect", company: "Firm", website: "firm.com", needs: ["cad"], contactName: "A B", phone: "3055550123", email: "a@firm.com" };
    expect(validatePro({ ...c, currentProject: "no" }).errors).toEqual({});
    expect(validatePro({ ...c, currentProject: "yes" }).errors).toHaveProperty("projectLocation");
  });
});
