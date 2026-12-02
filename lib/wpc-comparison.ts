// /why-our-wpc comparison by material type (brief §7): no competitor names, no prices.
// Every value waits on EFS ([TODO: EFS to supply real values]). Fill a cell by replacing its
// todo(...) with the text, e.g. "Capped, UV-stabilized color". The page stays unlisted
// (lib/content-readiness.ts) until every cell is filled.

import { isTodo, todo, type Fact } from "@/lib/facts";

export const MATERIALS = ["EFS WPC", "Standard composite", "Vinyl / PVC", "Wood", "Aluminum"] as const;

export const CRITERIA = [
  "Board density",
  "UV and color protection",
  "Florida heat and salt performance",
  "Maintenance",
  "Warranty",
  "Expected lifespan",
] as const;

const cell = (criterion: string, material: string): Fact => todo(`${criterion} — ${material}`);

/** COMPARISON[criterion][material] */
export const COMPARISON: Record<(typeof CRITERIA)[number], Fact[]> = Object.fromEntries(
  CRITERIA.map((c) => [c, MATERIALS.map((m) => cell(c, m))])
) as Record<(typeof CRITERIA)[number], Fact[]>;

export const COMPARISON_READY = Object.values(COMPARISON).every((row) => row.every((v) => !isTodo(v)));
