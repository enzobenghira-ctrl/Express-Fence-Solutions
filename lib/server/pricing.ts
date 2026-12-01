import "server-only";

// Prices, zone minimums and thresholds for lead scoring (brief §6, hard requirement):
// server-only. Values come from Vercel environment variables (never NEXT_PUBLIC_*), are
// imported only by /api/lead's scoring code, and never reach the browser — the API answers
// with a screen name, not a number. The full list of variables is in docs/phase2-env-vars.md.
//
// Each price may be a single number ("48") or a range ("45-60", whose midpoint is used).
// "$" and "," are ignored. A missing or unreadable price is treated as "not set yet".

export type PriceMode = "installed" | "material";

export interface UnitPrices {
  fencePerFt?: number;
  gatePedestrian?: number;
  gateDriveway?: number;
  pergolaSmall?: number;
  pergolaMedium?: number;
  pergolaLarge?: number;
  claddingPerSqft?: number;
  containerPool?: number;
}

export interface ScoringConfig {
  prices: Record<PriceMode, UnitPrices>;
  /** Minimum installed project per zone (brief §6 zones table). */
  zoneMinimum: Record<1 | 2 | 3, number>;
  /** Minimum material-only order for S/S+. 0 until EFS sets one. */
  minMaterialOrder: number;
  /** B (budget gap): budget top below this share of the estimate. */
  budgetGapRatio: number;
}

// Owner decision (docs/efs-brief-decisions.md): the brief's drafts are the defaults until
// the env vars are set. They live here, server-side, like every other threshold.
const DEFAULT_ZONE_MINIMUM = { 1: 3000, 2: 6000, 3: 10000 } as const;
const DEFAULT_BUDGET_GAP_RATIO = 0.7;
const DEFAULT_MIN_MATERIAL_ORDER = 0;

type Env = Record<string, string | undefined>;

/** "48" → 48, "45-60" → 52.5, "$1,200" → 1200; anything else → undefined. */
export function parseAmount(raw: string | undefined): number | undefined {
  if (raw === undefined) return undefined;
  const cleaned = raw.replace(/[$,\s]/g, "");
  if (!cleaned) return undefined;
  const range = cleaned.match(/^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/);
  if (range) return (Number(range[1]) + Number(range[2])) / 2;
  return /^\d+(?:\.\d+)?$/.test(cleaned) ? Number(cleaned) : undefined;
}

function amount(env: Env, name: string): number | undefined {
  const value = parseAmount(env[name]);
  if (env[name] !== undefined && env[name] !== "" && value === undefined) {
    console.error(`[pricing] ${name} isn't a number or a "low-high" range — ignored.`);
  }
  return value;
}

function unitPrices(env: Env, mode: PriceMode): UnitPrices {
  const s = mode === "installed" ? "INSTALLED" : "MATERIAL";
  return {
    fencePerFt: amount(env, `PRICE_FENCE_PER_FT_${s}`),
    gatePedestrian: amount(env, `PRICE_GATE_PEDESTRIAN_${s}`),
    gateDriveway: amount(env, `PRICE_GATE_DRIVEWAY_${s}`),
    pergolaSmall: amount(env, `PRICE_PERGOLA_SMALL_${s}`),
    pergolaMedium: amount(env, `PRICE_PERGOLA_MEDIUM_${s}`),
    pergolaLarge: amount(env, `PRICE_PERGOLA_LARGE_${s}`),
    claddingPerSqft: amount(env, `PRICE_CLADDING_PER_SQFT_${s}`),
    containerPool: amount(env, `PRICE_CONTAINER_POOL_${s}`),
  };
}

export function readScoringConfig(env: Env = process.env): ScoringConfig {
  const ratio = amount(env, "BUDGET_GAP_RATIO");
  return {
    prices: { installed: unitPrices(env, "installed"), material: unitPrices(env, "material") },
    zoneMinimum: {
      1: amount(env, "MIN_INSTALLED_ZONE1") ?? DEFAULT_ZONE_MINIMUM[1],
      2: amount(env, "MIN_INSTALLED_ZONE2") ?? DEFAULT_ZONE_MINIMUM[2],
      3: amount(env, "MIN_INSTALLED_ZONE3") ?? DEFAULT_ZONE_MINIMUM[3],
    },
    minMaterialOrder: amount(env, "MIN_MATERIAL_ORDER") ?? DEFAULT_MIN_MATERIAL_ORDER,
    // Accept 0.7 or 70 (percent).
    budgetGapRatio: ratio === undefined ? DEFAULT_BUDGET_GAP_RATIO : ratio > 1 ? ratio / 100 : ratio,
  };
}

// Size answers → quantities (brief §6: "Midpoint of each size answer"). Not prices, but kept
// server-side with the rest of the estimate. Open-ended answers: 300+ ft = 400 ft (owner
// decision); 500+ sq ft = 650 sq ft and 3+ gates = 3 follow the same idea (Claude's choice,
// flagged in the Phase 2 report). "Not sure" fence length = 150 ft, the brief's
// "average backyard" helper, between the two middle options.
export const FENCE_FEET: Record<string, number> = { under_75: 37.5, "75_150": 112.5, "150_300": 225, "300_plus": 400, not_sure: 150 };
export const GATE_COUNT: Record<string, number> = { "1": 1, "2": 2, "3_plus": 3 };
export const CLADDING_SQFT: Record<string, number> = { under_200: 100, "200_500": 350, "500_plus": 650 };

/** Top of each budget answer (Q10). "$40k+" has no top, so it never shows a budget gap. */
export const BUDGET_TOP: Record<string, number> = {
  under_5k: 5000,
  "5k_10k": 10000,
  "10k_20k": 20000,
  "20k_40k": 40000,
  "40k_plus": Number.POSITIVE_INFINITY,
};
