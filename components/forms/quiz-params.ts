// Small, dependency-free helpers shared by the quiz launcher (loaded on every page) and the
// quiz itself (loaded on demand). Kept apart so importing them doesn't pull in the quiz.

import type { Answers } from "@/components/forms/StepForm";

export const QUIZ_STORAGE_KEY = "efs_quiz";
export const PRO_CARRY_KEY = "efs_pro_carry";

/** ?product= / ?type= / ?package= → the quiz's starting answers (brief §4 preselects). */
const PRODUCT_PARAM: Record<string, string> = {
  fence: "fence",
  "wpc-fence": "fence",
  gate: "gate_pedestrian",
  "pedestrian-gate": "gate_pedestrian",
  "driveway-gate": "gate_driveway",
  pergola: "pergola",
  cladding: "cladding",
  "container-pool": "container_pool",
  container_pool: "container_pool",
  pool: "container_pool",
  "outdoor-living-package": "full_package",
  package: "full_package",
  full_package: "full_package",
};

export function quizInitial(params: { product?: string | null; type?: string | null; package?: string | null }): Answers {
  if (params.package) return { products: ["full_package"], preselectPackage: params.package.slice(0, 60) };
  const raw = params.product ?? params.type ?? undefined;
  const product = raw ? PRODUCT_PARAM[raw] : undefined;
  return product ? { products: [product], preselectProduct: raw!.slice(0, 60) } : {};
}
