// Homeowner Project Quiz (brief §4): every question and answer option, shared by the quiz
// UI (Phase 3) and /api/lead's validation. Browser-safe on purpose: nothing here is a price,
// a threshold or a scoring rule. Those live only in lib/server/ (brief §6).

export const QUIZ_KIND = "home_quiz";

export interface Option<V extends string = string> {
  value: V;
  label: string;
}

/** Q2 — what are you planning? (multi-select) */
export const QUIZ_PRODUCTS = [
  { value: "fence", label: "WPC fence" },
  { value: "gate_pedestrian", label: "Pedestrian/side gate" },
  { value: "gate_driveway", label: "Driveway gate" },
  { value: "pergola", label: "Pergola" },
  { value: "cladding", label: "Wall cladding" },
  { value: "container_pool", label: "Container pool" },
  { value: "full_package", label: "Full outdoor package" },
] as const satisfies readonly Option[];
export type QuizProduct = (typeof QUIZ_PRODUCTS)[number]["value"];

/** Q3 — how would you like to do this project? */
export const QUIZ_PATHS = [
  { value: "efs_installs", label: "EFS installs it (we measure, supply and install)" },
  { value: "own_installer", label: "I have my own installer or contractor (product only)" },
  { value: "diy", label: "I'll install it myself (product only)" },
  { value: "not_sure", label: "Not sure yet, help me decide" },
] as const satisfies readonly Option[];
export type QuizPath = (typeof QUIZ_PATHS)[number]["value"];

/**
 * Brief §10: "Sells to DIY homeowners? If no, remove the DIY option." Not confirmed yet, so
 * the option stays. Set to false to hide it in the quiz and reject it in /api/lead.
 */
export const QUIZ_ALLOWS_DIY = true;

/** Q4 — sizes, each shown only for the matching product picked in Q2. */
export const FENCE_LENGTHS = [
  { value: "under_75", label: "Under 75 ft" },
  { value: "75_150", label: "75–150 ft" },
  { value: "150_300", label: "150–300 ft" },
  { value: "300_plus", label: "300+ ft" },
  { value: "not_sure", label: "Not sure" },
] as const satisfies readonly Option[];
export const FENCE_LENGTH_HELPER = "An average backyard is about 150 ft.";

export const GATE_COUNTS = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3_plus", label: "3+" },
] as const satisfies readonly Option[];

export const PERGOLA_SIZES = [
  { value: "small", label: "Small (up to 10×10 ft)" },
  { value: "medium", label: "Medium (up to 12×16 ft)" },
  { value: "large", label: "Large (bigger than 12×16 ft)" },
] as const satisfies readonly Option[];

export const CLADDING_AREAS = [
  { value: "under_200", label: "Under 200 sq ft" },
  { value: "200_500", label: "200–500 sq ft" },
  { value: "500_plus", label: "500+ sq ft" },
] as const satisfies readonly Option[];

export const POOL_INTEREST = [{ value: "need_guidance", label: "Interested, need guidance" }] as const satisfies readonly Option[];

/** Q5 — add-ons. The UI shows only options not already picked in Q2. "none" is exclusive. */
export const QUIZ_ADDONS = [
  { value: "pergola", label: "Pergola" },
  { value: "container_pool", label: "Container pool" },
  { value: "cladding", label: "Cladding feature wall" },
  { value: "gates", label: "Gates" },
  { value: "none", label: "No, just this" },
] as const satisfies readonly Option[];

/** Which Q2 picks make an add-on redundant (so the UI hides it). */
export const ADDON_COVERED_BY: Record<string, QuizProduct[]> = {
  pergola: ["pergola"],
  container_pool: ["container_pool"],
  cladding: ["cladding"],
  gates: ["gate_pedestrian", "gate_driveway"],
};

/** Q6 — product-only follow-up. */
export const DELIVERY_OPTIONS = [
  { value: "delivery", label: "Delivery to my address" },
  { value: "pickup", label: "I'll arrange pickup" },
] as const satisfies readonly Option[];
export const DIY_ACK_TEXT = "I understand EFS supplies the product and installation is my responsibility.";

/** Q7 — "builder" ends the quiz and moves to the Pro form with answers carried over. */
export const OWNERSHIP = [
  { value: "yes", label: "Yes" },
  { value: "renting", label: "No, I'm renting" },
  { value: "builder", label: "I'm a builder or contractor" },
] as const satisfies readonly Option[];

export const HOA = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "not_sure", label: "Not sure" },
] as const satisfies readonly Option[];

export const TIMELINES = [
  { value: "within_1_month", label: "Within 1 month" },
  { value: "1_3_months", label: "1–3 months" },
  { value: "3_6_months", label: "3–6 months" },
  { value: "researching", label: "Just researching" },
] as const satisfies readonly Option[];

/** Q10 — the customer's own range. Labels are public answer choices, not EFS prices. */
export const BUDGETS = [
  { value: "under_5k", label: "Under $5k" },
  { value: "5k_10k", label: "$5k–$10k" },
  { value: "10k_20k", label: "$10k–$20k" },
  { value: "20k_40k", label: "$20k–$40k" },
  { value: "40k_plus", label: "$40k+" },
] as const satisfies readonly Option[];
export const BUDGET_HELPER = "This helps us recommend the right materials and scope. There's no commitment.";

export const MAX_QUIZ_PHOTOS = 5;

/** The answers the quiz posts to /api/lead as `values` (kind "home_quiz"). */
export interface QuizAnswers {
  zip: string;
  products?: string[];
  path?: string;
  fenceLength?: string;
  gatesPedestrian?: string;
  gatesDriveway?: string;
  pergolaSize?: string;
  claddingArea?: string;
  poolInterest?: string;
  addons?: string[];
  delivery?: string;
  installerCompany?: string;
  diyAck?: string;
  owner?: string;
  hoa?: string;
  timeline?: string;
  budget?: string;
  contactName?: string;
  phone?: string;
  email?: string;
  okToText?: string;
  notes?: string;
  /** Pathnames of photos the browser uploaded to Blob (lead-uploads/…), up to MAX_QUIZ_PHOTOS. */
  photos?: string[];
  /** Preselects carried from links, e.g. ?product=pergola or a /projects package slug. */
  preselectProduct?: string;
  preselectPackage?: string;
}
