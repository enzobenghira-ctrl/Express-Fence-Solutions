import "server-only";

// Server-side validation for the Homeowner Quiz and the Pro form. Both forms are branching
// (sizes only for picked products, follow-ups only for some answers), so each submission is
// checked against the questions that actually applied to it. Returns cleaned answers with
// unknown or non-applicable fields dropped, or the first error per field.

import { EMAIL_RE, ZIP_RE, isValidPhone } from "@/lib/form-validation";
import {
  ADDON_COVERED_BY,
  BUDGETS,
  CLADDING_AREAS,
  DELIVERY_OPTIONS,
  FENCE_LENGTHS,
  GATE_COUNTS,
  HOA,
  MAX_QUIZ_PHOTOS,
  OWNERSHIP,
  PERGOLA_SIZES,
  QUIZ_ADDONS,
  QUIZ_ALLOWS_DIY,
  QUIZ_PATHS,
  QUIZ_PRODUCTS,
  TIMELINES,
  type Option,
  type QuizAnswers,
} from "@/lib/forms/quiz";
import {
  ARCHITECT_NEEDS,
  BUILD_FREQUENCY,
  CURRENT_PROJECT,
  INSTALLS_NOW,
  MAX_PLAN_FILES,
  MONTHLY_SPEND,
  PRO_DELIVERY,
  PRO_PRODUCTS,
  PRO_ROLES,
  PROJECT_SCOPE,
  PROJECT_STAGES,
  PROJECT_TYPES,
  SERVICE_COUNTIES,
  SUPPLY_MODES,
  proBranch,
  type ProAnswers,
} from "@/lib/forms/pro";
import { lookupZone } from "@/lib/server/zones";

export const UPLOAD_PREFIX = "lead-uploads/";
const MAX_TEXT = 200;
const MAX_NOTES = 2000;

type Raw = Record<string, unknown>;
type Errors = Record<string, string>;

class Reader {
  out: Record<string, string | string[]> = {};
  errors: Errors = {};
  constructor(private raw: Raw) {}

  private str(name: string): string | undefined {
    const v = this.raw[name];
    return typeof v === "string" && v.trim() ? v.trim() : undefined;
  }

  text(name: string, { required = false, max = MAX_TEXT } = {}): string | undefined {
    const v = this.str(name);
    if (!v) {
      if (required) this.errors[name] = "This field is required.";
      return undefined;
    }
    if (v.length > max) {
      this.errors[name] = "That's too long.";
      return undefined;
    }
    this.out[name] = v;
    return v;
  }

  choice(name: string, options: readonly Option[], required = true): string | undefined {
    const v = this.str(name);
    if (!v) {
      if (required) this.errors[name] = "Please choose an option.";
      return undefined;
    }
    if (!options.some((o) => o.value === v)) {
      this.errors[name] = "Please choose from the options shown.";
      return undefined;
    }
    this.out[name] = v;
    return v;
  }

  multi(name: string, options: readonly Option[], required = true): string[] {
    const v = this.raw[name];
    const picked = Array.isArray(v) ? Array.from(new Set(v.filter((x): x is string => typeof x === "string"))) : [];
    if (picked.length === 0) {
      if (required) this.errors[name] = "Please choose at least one.";
      return [];
    }
    if (picked.some((p) => !options.some((o) => o.value === p))) {
      this.errors[name] = "Please choose from the options shown.";
      return [];
    }
    this.out[name] = picked;
    return picked;
  }

  /** Blob pathnames the browser uploaded under lead-uploads/. Checked again against Blob at submit. */
  uploads(name: string, max: number): string[] {
    const v = this.raw[name];
    if (v === undefined) return [];
    const list = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
    if (list.length > max || list.some((p) => !p.startsWith(UPLOAD_PREFIX) || p.includes("..") || p.length > 300)) {
      this.errors[name] = "Please re-attach your files.";
      return [];
    }
    if (list.length) this.out[name] = list;
    return list;
  }

  contact({ required }: { required: boolean }) {
    this.text("contactName", { required });
    const phone = this.text("phone", { required });
    if (phone && !isValidPhone(phone)) this.errors.phone = "Please enter a valid 10-digit phone number.";
    const email = this.text("email", { required });
    if (email && !EMAIL_RE.test(email)) this.errors.email = "Please enter a valid email address.";
  }
}

export interface Validated<T> {
  values: T;
  errors: Errors;
}

export function validateQuiz(raw: unknown): Validated<QuizAnswers> {
  const r = new Reader(raw && typeof raw === "object" ? (raw as Raw) : {});
  const zip = r.text("zip", { required: true });
  if (zip && !ZIP_RE.test(zip)) r.errors.zip = "Please enter a 5-digit ZIP code.";
  r.text("preselectProduct", { max: 60 });
  r.text("preselectPackage", { max: 60 });

  // Out of area: the quiz skips straight to the out-of-area message, with optional contact
  // details for supply-only follow-up — at least a phone or an email, or there's nothing to send.
  if (zip && !r.errors.zip && lookupZone(zip).zone === null) {
    r.contact({ required: false });
    r.text("notes", { max: MAX_NOTES });
    if (!r.out.phone && !r.out.email && !r.errors.phone && !r.errors.email) r.errors.phone = "Please leave a phone number or an email.";
    return { values: r.out as unknown as QuizAnswers, errors: r.errors };
  }

  const products = r.multi("products", QUIZ_PRODUCTS);
  const path = r.choice("path", QUIZ_PATHS);
  if (path === "diy" && !QUIZ_ALLOWS_DIY) r.errors.path = "Please choose from the options shown.";

  if (products.includes("fence")) r.choice("fenceLength", FENCE_LENGTHS);
  if (products.includes("gate_pedestrian")) r.choice("gatesPedestrian", GATE_COUNTS);
  if (products.includes("gate_driveway")) r.choice("gatesDriveway", GATE_COUNTS);
  if (products.includes("pergola")) r.choice("pergolaSize", PERGOLA_SIZES);
  if (products.includes("cladding")) r.choice("claddingArea", CLADDING_AREAS);
  if (products.includes("container_pool")) r.out.poolInterest = "need_guidance";

  // Add-ons: drop any already covered by Q2, and "none" when something real was picked.
  const addons = r.multi("addons", QUIZ_ADDONS, false).filter((a) => !(ADDON_COVERED_BY[a] ?? []).some((p) => products.includes(p as never)));
  const real = addons.filter((a) => a !== "none");
  if (real.length) r.out.addons = real;
  else delete r.out.addons;

  if (path === "own_installer" || path === "diy") {
    r.choice("delivery", DELIVERY_OPTIONS);
    if (path === "own_installer") r.text("installerCompany");
    if (path === "diy") {
      if (r.text("diyAck") !== "yes") r.errors.diyAck = "Please confirm to continue.";
    }
  }

  const owner = r.choice("owner", OWNERSHIP);
  if (owner === "builder") r.errors.owner = "Builders and contractors use the Pro form.";
  r.choice("hoa", HOA);
  r.choice("timeline", TIMELINES);
  r.choice("budget", BUDGETS);

  r.contact({ required: true });
  if (r.text("okToText") !== undefined && r.out.okToText !== "yes") delete r.out.okToText;
  r.text("notes", { max: MAX_NOTES });
  r.uploads("photos", MAX_QUIZ_PHOTOS);
  return { values: r.out as unknown as QuizAnswers, errors: r.errors };
}

export function validatePro(raw: unknown): Validated<ProAnswers> {
  const r = new Reader(raw && typeof raw === "object" ? (raw as Raw) : {});
  const role = r.choice("role", PRO_ROLES);
  const branch = proBranch(role);

  if (branch === "A") {
    r.text("location", { required: true });
    r.choice("projectType", PROJECT_TYPES);
    r.multi("scope", PROJECT_SCOPE);
    r.text("homesCount", { max: 40 });
    r.text("fenceLengthFt", { max: 40 });
    r.choice("stage", PROJECT_STAGES);
    r.choice("supplyMode", SUPPLY_MODES);
    r.choice("frequency", BUILD_FREQUENCY);
    r.uploads("plans", MAX_PLAN_FILES);
    r.text("company", { required: true });
    r.text("website", { required: true });
    r.text("jobTitle");
  } else if (branch === "B") {
    r.multi("serviceCounties", SERVICE_COUNTIES);
    r.multi("products", PRO_PRODUCTS);
    r.choice("monthlySpend", MONTHLY_SPEND);
    r.multi("installsNow", INSTALLS_NOW);
    r.choice("delivery", PRO_DELIVERY);
    r.text("company", { required: true });
    r.text("license", { max: 60 });
    r.text("website", { required: true }); // website or Instagram
  } else if (branch === "C") {
    r.text("company", { required: true }); // firm name
    r.text("website", { required: true });
    if (r.choice("currentProject", CURRENT_PROJECT) === "yes") {
      r.choice("projectStage", PROJECT_STAGES);
      r.text("projectLocation", { required: true });
    }
    r.multi("needs", ARCHITECT_NEEDS);
  }
  r.contact({ required: true });
  return { values: r.out as unknown as ProAnswers, errors: r.errors };
}
