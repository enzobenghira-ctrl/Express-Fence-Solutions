// Pro form (brief §5): every question and answer option, shared by the form UI (Phase 3)
// and /api/lead's validation. Browser-safe: no thresholds or scoring rules here — the
// monthly-spend labels are public answer choices that mirror the /trade tiers.

import type { Option } from "@/lib/forms/quiz";

export const PRO_KIND = "pro";

/** Q1. "homeowner" is handled by the UI (it links to the Homeowner Quiz) and never posted. */
export const PRO_ROLES = [
  { value: "developer", label: "Developer / home builder" },
  { value: "gc", label: "General contractor" },
  { value: "trade_contractor", label: "Fence, pool or landscape contractor" },
  { value: "architect", label: "Architect / designer" },
] as const satisfies readonly Option[];
export type ProRole = (typeof PRO_ROLES)[number]["value"];

/** ?role= link values → Q1 preselect (brief §5; decisions: architects use /pro?role=architect). */
export const PRO_ROLE_PARAM: Record<string, ProRole> = {
  developer: "developer",
  builder: "developer",
  gc: "gc",
  contractor: "trade_contractor",
  architect: "architect",
};

export function proBranch(role: string | undefined): "A" | "B" | "C" | null {
  if (role === "developer" || role === "gc") return "A";
  if (role === "trade_contractor") return "B";
  if (role === "architect") return "C";
  return null;
}

// Branch A — developers, builders, general contractors (project-based)
export const PROJECT_TYPES = [
  { value: "single_luxury", label: "Single luxury home" },
  { value: "multi_community", label: "Multiple homes / community" },
  { value: "renovation", label: "Renovation" },
  { value: "commercial", label: "Commercial" },
] as const satisfies readonly Option[];

export const PROJECT_SCOPE = [
  { value: "fence", label: "Fence" },
  { value: "gates", label: "Gates" },
  { value: "pergolas", label: "Pergolas" },
  { value: "cladding", label: "Cladding" },
  { value: "container_pool", label: "Container pool" },
  { value: "full_package", label: "Full outdoor package" },
] as const satisfies readonly Option[];

export const PROJECT_STAGES = [
  { value: "design", label: "Design" },
  { value: "permitting", label: "Permitting" },
  { value: "construction", label: "Under construction" },
  { value: "finishing", label: "Finishing" },
] as const satisfies readonly Option[];

export const SUPPLY_MODES = [
  { value: "supply_only", label: "Supply only" },
  { value: "supply_install", label: "Supply + EFS installation" },
  { value: "not_sure", label: "Not sure" },
] as const satisfies readonly Option[];

export const BUILD_FREQUENCY = [
  { value: "this_project", label: "This project only" },
  { value: "2_5", label: "2–5 projects a year" },
  { value: "6_plus", label: "6+ a year" },
] as const satisfies readonly Option[];

/** Branch A plans: PDF, DWG, JPG, PNG; up to 25 MB total (brief §5). */
export const PLAN_FILE_TYPES = [".pdf", ".dwg", ".jpg", ".jpeg", ".png"];
export const MAX_PLAN_BYTES_TOTAL = 25 * 1024 * 1024;
export const MAX_PLAN_FILES = 10;

// Branch B — fence, pool and landscape contractors (volume-based)
export const SERVICE_COUNTIES = [
  { value: "miami_dade", label: "Miami-Dade" },
  { value: "broward", label: "Broward" },
  { value: "palm_beach", label: "Palm Beach" },
  { value: "martin", label: "Martin" },
  { value: "st_lucie", label: "St. Lucie" },
  { value: "okeechobee", label: "Okeechobee" },
  { value: "other", label: "Other" },
] as const satisfies readonly Option[];

export const PRO_PRODUCTS = [
  { value: "fence", label: "WPC fencing" },
  { value: "gates", label: "Gates" },
  { value: "pergolas", label: "Pergolas" },
  { value: "cladding", label: "Wall cladding" },
  { value: "aluminum", label: "Aluminum fences, gates and pergolas" },
  { value: "container_pool", label: "Container pools" },
] as const satisfies readonly Option[];

/** Maps to the Standard, Partner and Anchor tiers on /trade. $20k/month is the trade-account minimum. */
export const MONTHLY_SPEND = [
  { value: "20k_35k", label: "$20k–$35k" },
  { value: "35k_50k", label: "$35k–$50k" },
  { value: "50k_plus", label: "$50k+" },
] as const satisfies readonly Option[];

export const INSTALLS_NOW = [
  { value: "composite", label: "Composite" },
  { value: "vinyl", label: "Vinyl/PVC" },
  { value: "aluminum", label: "Aluminum" },
  { value: "wood", label: "Wood" },
  { value: "other", label: "Other" },
] as const satisfies readonly Option[];

export const PRO_DELIVERY = [
  { value: "delivery", label: "Delivery to the job site" },
  { value: "pickup", label: "Pickup" },
] as const satisfies readonly Option[];

// Branch C — architects and designers
export const CURRENT_PROJECT = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "Not right now" },
] as const satisfies readonly Option[];

export const ARCHITECT_NEEDS = [
  { value: "spec_sheets", label: "Spec sheets" },
  { value: "cad", label: "CAD details" },
  { value: "samples", label: "Samples" },
  { value: "lunch_learn", label: "Lunch & learn presentation" },
] as const satisfies readonly Option[];

/** The answers the Pro form posts to /api/lead as `values` (kind "pro"). */
export interface ProAnswers {
  role: string;
  // A
  location?: string;
  projectType?: string;
  scope?: string[];
  homesCount?: string;
  fenceLengthFt?: string;
  stage?: string;
  supplyMode?: string;
  frequency?: string;
  /** Pathnames of plan files the browser uploaded to Blob (lead-uploads/…). */
  plans?: string[];
  jobTitle?: string;
  // B
  serviceCounties?: string[];
  products?: string[];
  monthlySpend?: string;
  installsNow?: string[];
  delivery?: string;
  license?: string;
  // C
  currentProject?: string;
  projectStage?: string;
  projectLocation?: string;
  needs?: string[];
  // Shared
  company?: string;
  website?: string;
  contactName?: string;
  phone?: string;
  email?: string;
}
