import "server-only";

// Homeowner Quiz and Pro form leads: scored server-side into one bucket, then stored,
// emailed, logged to the Sheet, alerted and tracked (brief §6). /api/lead calls
// scoreLead() then deliverScoredLead(); the retry job calls deliverScoredLead(…, retry).

import { head } from "@vercel/blob";
import * as QUIZ from "@/lib/forms/quiz";
import * as PRO from "@/lib/forms/pro";
import type { Option, QuizAnswers } from "@/lib/forms/quiz";
import type { ProAnswers } from "@/lib/forms/pro";
import { deliveryAttempt, type DeliveryAttempt } from "@/lib/lead-store";
import { detailsEmailHtml, sendMail } from "@/lib/mailer";
import { SITE } from "@/lib/site-config";
import { sendLeadAlert } from "@/lib/server/alerts";
import { AUTO_EMAIL_BUCKETS, autoEmailFor, autoEmailsEnabled } from "@/lib/server/auto-emails";
import { signedFileUrl } from "@/lib/server/file-links";
import { sendCapiEvent, type CapiRequestContext } from "@/lib/server/meta-capi";
import { readScoringConfig } from "@/lib/server/pricing";
import {
  SCREEN_FOR,
  estimateValue,
  homeownerBucket,
  isQualified,
  needsVerification,
  proBucket,
  type Bucket,
  type Estimate,
  type Screen,
} from "@/lib/server/scoring";
import { appendLeadRow, type SheetRow } from "@/lib/server/sheets";
import { websiteResolves } from "@/lib/server/verify-company";
import { lookupZone, zipIn, type Zone } from "@/lib/server/zones";

export type ScoredKind = "home_quiz" | "pro";

export interface LeadFile {
  pathname: string;
  size: number;
  contentType: string;
}

/** A Quiz or Pro submission, as saved in leads/ (private Blob store). */
export interface ScoredLead {
  id: string;
  kind: ScoredKind;
  funnel: "home" | "trade";
  bucket: Bucket;
  /** Pro leads flagged VERIFY: the bucket they'd otherwise be. */
  underlyingBucket?: Bucket;
  verifyReason?: string;
  screen: Screen;
  qualified: boolean;
  values: QuizAnswers | ProAnswers;
  zone: Zone | null;
  county: string | null;
  estimate?: Estimate;
  files: LeadFile[];
  fileNotes: string[];
  attribution: Record<string, string>;
  pageUrl: string;
  submittedAt: string;
}

const PRO_PLANS_MAX_BYTES = PRO.MAX_PLAN_BYTES_TOTAL;
const PHOTO_MAX_BYTES = 10 * 1024 * 1024;

/** Confirms each uploaded file exists in Blob and keeps within the size limits. */
async function checkFiles(pathnames: string[], maxTotal: number): Promise<{ files: LeadFile[]; notes: string[] }> {
  const files: LeadFile[] = [];
  const notes: string[] = [];
  let total = 0;
  for (const pathname of pathnames) {
    try {
      const h = await head(pathname);
      if (total + h.size > maxTotal) {
        notes.push(`${pathname.split("/").pop()} skipped: over the ${Math.round(maxTotal / 1048576)} MB total`);
        continue;
      }
      total += h.size;
      files.push({ pathname: h.pathname, size: h.size, contentType: h.contentType });
    } catch (err) {
      notes.push(`${pathname.split("/").pop()} couldn't be found in storage`);
      console.warn(`[lead] Upload ${pathname} not found:`, err instanceof Error ? err.message : err);
    }
  }
  return { files, notes };
}

export interface ScoreInput {
  id: string;
  kind: ScoredKind;
  values: QuizAnswers | ProAnswers;
  attribution: Record<string, string>;
  pageUrl: string;
}

export async function scoreLead(input: ScoreInput): Promise<ScoredLead> {
  const base = { id: input.id, kind: input.kind, attribution: input.attribution, pageUrl: input.pageUrl, submittedAt: new Date().toISOString() };

  if (input.kind === "home_quiz") {
    const a = input.values as QuizAnswers;
    const { zone, county } = lookupZone(a.zip);
    const cfg = readScoringConfig();
    const estimate = zone === null ? undefined : estimateValue(a, cfg);
    const bucket = estimate ? homeownerBucket(a, zone, estimate, cfg) : "D";
    const { files, notes } = await checkFiles(a.photos ?? [], PHOTO_MAX_BYTES * QUIZ.MAX_QUIZ_PHOTOS);
    return { ...base, funnel: "home", bucket, screen: SCREEN_FOR[bucket], qualified: isQualified(bucket), values: a, zone, county, estimate, files, fileNotes: notes };
  }

  const a = input.values as ProAnswers;
  const verifyReason = needsVerification(a, { websiteResolves: await websiteResolves(a.website) });
  const { bucket, underlying } = proBucket(a, verifyReason);
  const zip = zipIn(a.location) ?? zipIn(a.projectLocation);
  const { zone, county } = lookupZone(zip);
  const { files, notes } = await checkFiles(a.plans ?? [], PRO_PLANS_MAX_BYTES);
  return {
    ...base,
    funnel: "trade",
    bucket,
    ...(bucket === "VERIFY" ? { underlyingBucket: underlying, verifyReason: verifyReason! } : {}),
    screen: SCREEN_FOR[bucket],
    qualified: isQualified(bucket),
    values: a,
    zone,
    county,
    files,
    fileNotes: notes,
  };
}

// ---------------------------------------------------------------- describing a lead

const FIELD_LABELS: Record<string, [label: string, options?: readonly Option[]]> = {
  zip: ["ZIP"],
  products: ["Planning", QUIZ.QUIZ_PRODUCTS],
  path: ["How", QUIZ.QUIZ_PATHS],
  fenceLength: ["Fence length", QUIZ.FENCE_LENGTHS],
  gatesPedestrian: ["Pedestrian/side gates", QUIZ.GATE_COUNTS],
  gatesDriveway: ["Driveway gates", QUIZ.GATE_COUNTS],
  pergolaSize: ["Pergola size", QUIZ.PERGOLA_SIZES],
  claddingArea: ["Cladding area", QUIZ.CLADDING_AREAS],
  poolInterest: ["Container pool", QUIZ.POOL_INTEREST],
  addons: ["Would consider adding", QUIZ.QUIZ_ADDONS],
  delivery: ["Delivery or pickup", [...QUIZ.DELIVERY_OPTIONS, ...PRO.PRO_DELIVERY]],
  installerCompany: ["Installer company"],
  diyAck: ["DIY acknowledged"],
  owner: ["Owns the property", QUIZ.OWNERSHIP],
  hoa: ["HOA", QUIZ.HOA],
  timeline: ["Timeline", QUIZ.TIMELINES],
  budget: ["Investment range", QUIZ.BUDGETS],
  okToText: ["OK to text"],
  notes: ["Notes"],
  preselectProduct: ["Came from product"],
  preselectPackage: ["Came from package"],
  role: ["Role", PRO.PRO_ROLES],
  location: ["Project location"],
  projectType: ["Project type", PRO.PROJECT_TYPES],
  scope: ["Scope", PRO.PROJECT_SCOPE],
  homesCount: ["Homes / units"],
  fenceLengthFt: ["Approx. fence length"],
  stage: ["Project stage", PRO.PROJECT_STAGES],
  supplyMode: ["Supply or install", PRO.SUPPLY_MODES],
  frequency: ["How often they build", PRO.BUILD_FREQUENCY],
  serviceCounties: ["Service area", PRO.SERVICE_COUNTIES],
  monthlySpend: ["Monthly material spend", PRO.MONTHLY_SPEND],
  installsNow: ["Installs now", PRO.INSTALLS_NOW],
  license: ["License #"],
  currentProject: ["Current project", PRO.CURRENT_PROJECT],
  projectStage: ["Project stage", PRO.PROJECT_STAGES],
  projectLocation: ["Project location"],
  needs: ["Needs", PRO.ARCHITECT_NEEDS],
  company: ["Company"],
  website: ["Website / Instagram"],
  contactName: ["Name"],
  jobTitle: ["Role at company"],
  phone: ["Phone"],
  email: ["Email"],
};
const PRODUCT_FIELD: Record<ScoredKind, string[]> = { home_quiz: ["products"], pro: ["scope", "products", "needs"] };
const SKIP = new Set(["photos", "plans"]);

function display(name: string, value: string | string[]): string {
  const [, options] = FIELD_LABELS[name] ?? [];
  const label = (v: string) => options?.find((o) => o.value === v)?.label ?? v;
  return Array.isArray(value) ? value.map(label).join(", ") : label(value);
}

function answerRows(lead: ScoredLead): [string, string][] {
  return Object.entries(lead.values as unknown as Record<string, string | string[]>)
    .filter(([k, v]) => !SKIP.has(k) && v !== undefined && v !== "")
    .map(([k, v]) => [FIELD_LABELS[k]?.[0] ?? k, display(k, v)]);
}

const money = (n: number) => (Number.isFinite(n) ? `$${Math.round(n).toLocaleString("en-US")}` : "$40,000+");

function estimateText(e: Estimate | undefined): string {
  if (!e) return "—";
  return e.basis === "budget"
    ? `${money(e.value)} — estimate based on budget (unit prices not set)`
    : `${money(e.value)} (${e.mode === "material" ? "material only" : "installed"})`;
}

const bucketTag = (lead: ScoredLead) => (lead.bucket === "VERIFY" ? `VERIFY · ${lead.underlyingBucket}` : lead.bucket);

function who(lead: ScoredLead): string {
  const v = lead.values as Partial<QuizAnswers & ProAnswers>;
  return [v.contactName, v.company].filter(Boolean).join(", ") || v.email || "New lead";
}

function productsText(lead: ScoredLead): string {
  const v = lead.values as unknown as Record<string, string | string[]>;
  const field = PRODUCT_FIELD[lead.kind].find((f) => v[f]);
  return field ? display(field, v[field]) : "—";
}

function placeText(lead: ScoredLead): string {
  const v = lead.values as Partial<ProAnswers>;
  if (lead.county) return `${lead.county} County`;
  if (v.serviceCounties?.length) return display("serviceCounties", v.serviceCounties);
  return v.location || v.projectLocation || (lead.kind === "home_quiz" ? "Out of area" : "—");
}

/** Brief §6 subject: [BUCKET] Name – County – Products (decisions file: county instead of city). */
export function leadSubject(lead: ScoredLead, retry = false): string {
  return `${retry ? "[RETRY] " : ""}[${bucketTag(lead)}] ${who(lead)} – ${placeText(lead)} – ${productsText(lead)}`;
}

function fileRows(lead: ScoredLead): [string, string][] {
  const rows: [string, string][] = lead.files.map((f, i) => [
    `File ${i + 1}`,
    `${f.pathname.split("/").pop()} (${(f.size / 1048576).toFixed(1)} MB): ${signedFileUrl(f.pathname) ?? `stored at ${f.pathname} — no download link (CRON_SECRET / LEAD_FILE_SECRET not set)`}`,
  ]);
  for (const note of lead.fileNotes) rows.push(["File note", note]);
  return rows;
}

const ACTION: Partial<Record<Bucket, string>> = {
  "A+": "Instant alert. Call within 15 minutes. Bring add-on samples to the measurement.",
  A: "Instant alert. Call within 15 minutes.",
  "S+": "Call within 1 business day; flag the installer company for trade outreach.",
  S: "Call within 1 business day to confirm specs. Quote only after the call.",
  C: "Add to the area waitlist. Offer supply only. Call when a crew is booked nearby.",
  B: "Email alternatives. No call unless they reply.",
  W: "Call within 24 hours, then the nurture email.",
  R: "Email only.",
  D: "No call. Supply-only follow-up by email.",
  P1: "Same-day call from Marcelo. Book a site meeting or sample drop within the week.",
  P2: "In-person meeting: office sample drop or a job-site visit.",
  P3: "Send spec package. Calendar reminder for bid time.",
  P4: "Approve the account after a short call; pricing sheet after approval.",
  P5: "Auto email with spec sheets; quarterly check-in.",
  VERIFY: "Check the company before anyone quotes.",
};

// TEMPORARY (owner request, 2026-12-01; remove right after the out-of-area test lead):
// the owner can't see the service account's address anywhere else, and needs it to share
// the lead Sheet. Out-of-area (D) leads only, team email only (never the customer
// auto-email), and only a value shaped like a service-account email: anything else in the
// variable is never echoed. GOOGLE_PRIVATE_KEY is not read here.
const SERVICE_ACCOUNT_EMAIL_RE = /^[a-z0-9][a-z0-9-]*@[a-z0-9-]+\.iam\.gserviceaccount\.com$/i;
function sheetShareRow(lead: ScoredLead): [string, string] | null {
  if (lead.bucket !== "D") return null;
  const raw = (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ?? "").trim();
  if (SERVICE_ACCOUNT_EMAIL_RE.test(raw)) return ["Share the Sheet with", raw];
  return ["Share the Sheet with", "(GOOGLE_SERVICE_ACCOUNT_EMAIL isn't a service-account address; not shown)"];
}

function teamEmailRows(lead: ScoredLead, retry: boolean): [string, string][] {
  const rows: [string, string][] = [];
  const share = sheetShareRow(lead);
  if (share) rows.push(share);
  if (retry) rows.push(["Originally submitted", `${new Date(lead.submittedAt).toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "medium", timeStyle: "short" })} ET`]);
  rows.push(["Bucket", bucketTag(lead)], ["Next step", ACTION[lead.bucket] ?? "—"]);
  if (lead.verifyReason) rows.push(["Why verify", lead.verifyReason]);
  if (lead.kind === "home_quiz") rows.push(["Estimated value", estimateText(lead.estimate)]);
  rows.push(["Zone", lead.zone ? `Zone ${lead.zone}` : lead.kind === "home_quiz" ? "Out of area" : "—"], ["County", lead.county ?? "—"]);
  rows.push(...answerRows(lead), ...fileRows(lead));
  if (AUTO_EMAIL_BUCKETS.includes(lead.bucket)) {
    rows.push(["Auto email", autoEmailsEnabled() ? "Sent to the customer (if they gave an email)" : "Off (AUTO_EMAILS_ENABLED isn't set to 1)"]);
  }
  rows.push(...Object.entries(lead.attribution), ["Page", lead.pageUrl || "—"], ["Lead ID", lead.id]);
  return rows;
}

function sheetRow(lead: ScoredLead): SheetRow {
  const v = lead.values as Partial<QuizAnswers & ProAnswers>;
  const a = lead.attribution;
  return {
    "Timestamp (ET)": new Date(lead.submittedAt).toLocaleString("en-US", { timeZone: "America/New_York" }),
    Bucket: bucketTag(lead),
    Form: lead.kind === "home_quiz" ? "Homeowner Quiz" : "Pro form",
    Name: v.contactName ?? "",
    Company: v.company ?? "",
    Phone: v.phone ?? "",
    Email: v.email ?? "",
    County: lead.county ?? "",
    Zone: lead.zone ? String(lead.zone) : "",
    "Products / scope": productsText(lead),
    "Estimated value": lead.estimate ? (Number.isFinite(lead.estimate.value) ? String(Math.round(lead.estimate.value)) : "40000+") : "",
    "Estimate basis": lead.estimate?.basis === "budget" ? "budget" : lead.estimate ? `prices (${lead.estimate.mode})` : "",
    Answers: answerRows(lead).map(([k, val]) => `${k}: ${val}`).join("; "),
    utm_source: a.utm_source ?? "",
    utm_medium: a.utm_medium ?? "",
    utm_campaign: a.utm_campaign ?? "",
    utm_content: a.utm_content ?? "",
    utm_term: a.utm_term ?? "",
    Page: lead.pageUrl,
    "Lead ID": lead.id,
    Status: "",
  };
}

// ---------------------------------------------------------------- delivery

const PRIORITY = new Set<Bucket>(["A+", "A", "P1"]);

export const QUALIFIED_EVENT: Record<ScoredKind, string> = { home_quiz: "QualifiedHomeownerLead", pro: "QualifiedProLead" };

/**
 * First attempt: team email (+ owner CC on A/A+/P1), Sheet row, instant alert, customer auto
 * email and the server-side Qualified event. A retry re-sends only the team email — the one
 * channel that decides "delivered" (the retry job keeps trying until the inbox has it).
 */
export async function deliverScoredLead(lead: ScoredLead, capi: CapiRequestContext | null, retry = false): Promise<DeliveryAttempt[]> {
  const v = lead.values as Partial<QuizAnswers & ProAnswers>;
  const attempts: DeliveryAttempt[] = [];

  const email = await sendMail({
    to: SITE.email,
    cc: PRIORITY.has(lead.bucket) ? process.env.LEAD_PRIORITY_CC || "mbraun@expressfencesolutions.com" : undefined,
    replyTo: v.email,
    subject: leadSubject(lead, retry),
    html: detailsEmailHtml(lead.kind === "home_quiz" ? "Homeowner Quiz lead" : "Pro form lead", teamEmailRows(lead, retry)),
    context: `${retry ? "retry of " : ""}lead ${lead.id}`,
  });
  attempts.push(deliveryAttempt("email", email.ok ? null : email.error, retry));
  if (retry) return attempts;

  const sheet = await appendLeadRow(sheetRow(lead));
  attempts.push(deliveryAttempt("sheet", sheet.ok ? null : sheet.error));

  if (PRIORITY.has(lead.bucket)) {
    const alert = await sendLeadAlert(`EFS ${lead.bucket} lead: ${who(lead)}, ${v.phone ?? "no phone"}, ${placeText(lead)}, ${productsText(lead)}. Call now.`);
    attempts.push(deliveryAttempt("alert", alert.ok ? null : alert.error));
  }

  if (AUTO_EMAIL_BUCKETS.includes(lead.bucket) && autoEmailsEnabled() && v.email) {
    const draft = autoEmailFor(lead.bucket, (v.contactName ?? "").split(/\s+/)[0]);
    if (draft) {
      const sent = await sendMail({ to: v.email, replyTo: SITE.email, subject: draft.subject, html: draft.html, text: draft.text, context: `auto email for lead ${lead.id}` });
      attempts.push(deliveryAttempt("auto_email", sent.ok ? null : sent.error));
    }
  }

  if (lead.qualified && capi) {
    const [firstName, ...rest] = (v.contactName ?? "").trim().split(/\s+/);
    const zip = lead.kind === "home_quiz" ? (v as QuizAnswers).zip : undefined;
    const sent = await sendCapiEvent(
      QUALIFIED_EVENT[lead.kind],
      lead.id,
      { email: v.email, phone: v.phone, firstName: firstName || undefined, lastName: rest.join(" ") || undefined, zip },
      capi,
      { content_category: lead.funnel, screen: lead.screen }
    );
    attempts.push(deliveryAttempt("capi", sent.ok ? null : sent.error));
  }
  return attempts;
}
