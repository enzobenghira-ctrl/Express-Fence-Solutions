// Funnel conversion events (blueprint "Tracking and measurement").
// Each event goes to: Meta pixel + Conversions API (same event id → counted once),
// GA4, and — for the two lead events — a Google Ads conversion when its label is set.

import { trackEvent, trackPixelOnly, type MetaUserData } from "@/lib/metaEvents";
import type { LeadKind } from "@/lib/forms/registry";
import type { FormValues } from "@/lib/forms/schema";

export type FunnelEventName =
  | "Lead_Trade"
  | "Lead_Home"
  | "Schedule_Trade"
  | "Schedule_Home"
  | "SpecKit"
  | "SampleRequest"
  | "PalletReservation";

const LEAD_EVENT: Record<LeadKind, FunnelEventName> = {
  trade_application: "Lead_Trade",
  home_quote: "Lead_Home",
  package: "Lead_Home",
  spec_kit: "SpecKit",
  sample_request: "SampleRequest",
  pallet_reservation: "PalletReservation",
};

const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
const ADS_LABEL: Partial<Record<FunnelEventName, string | undefined>> = {
  Lead_Trade: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_LEAD_TRADE,
  Lead_Home: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_LEAD_HOME,
};

function gtagEvent(name: string, params: Record<string, unknown>): void {
  if (typeof window !== "undefined" && typeof window.gtag === "function") window.gtag("event", name, params);
}

export function trackFunnelEvent(
  name: FunnelEventName,
  { eventId, userData = {}, params = {} }: { eventId?: string; userData?: MetaUserData; params?: Record<string, unknown> }
): void {
  const id = eventId || (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}`);
  trackEvent(name, params, userData, id);
  gtagEvent(name, { ...params, event_id: id });
  const label = ADS_LABEL[name];
  if (ADS_ID && label) gtagEvent("conversion", { send_to: `${ADS_ID}/${label}`, transaction_id: id });
}

/** Contact details from a form, in the shape Meta's advanced matching expects (hashed server-side). */
export function userDataFrom(values: Partial<Record<string, string | string[]>>): MetaUserData {
  const str = (k: string) => (typeof values[k] === "string" ? (values[k] as string) : undefined);
  const [firstName, ...rest] = (str("contactName") ?? "").trim().split(/\s+/);
  return {
    email: str("email"),
    phone: str("phone"),
    firstName: firstName || undefined,
    lastName: rest.join(" ") || undefined,
    zip: str("zip"),
  };
}

const LEAD_NAME: Partial<Record<LeadKind, string>> = {
  trade_application: "Trade application",
  home_quote: "Home quote",
  package: "Package request",
};

/** Called once per accepted lead, with the same id the CRM receives. `params` adds custom parameters, e.g. package_name. */
export function trackLeadSubmitted(
  kind: LeadKind,
  eventId: string,
  values: FormValues,
  route: string | null,
  params: Record<string, unknown> = {}
): void {
  const userData = userDataFrom(values);
  const funnel = kind === "home_quote" || kind === "package" ? "home" : "trade";
  trackFunnelEvent(LEAD_EVENT[kind], { eventId, userData, params: { content_category: funnel, route: route ?? undefined, ...params } });
  // Standard "Lead" alongside during the switchover, so existing Meta campaigns keep their signal.
  const name = LEAD_NAME[kind];
  if (name) trackEvent("Lead", { content_name: name, content_category: funnel, ...params }, userData, eventId);
}

// ---------------------------------------------------------------- Quiz / Pro form (brief §6)
// GA4 gets the funnel steps and the final screen type (never the bucket letter — decisions
// file). The Qualified events go to the browser pixel + Google Ads here; /api/lead already
// sent them through the Conversions API with the same eventId, so Meta counts each once.

export type ScoredForm = "quiz" | "pro";

export interface ScoredLeadResult {
  screen: string;
  eventId: string;
  qualified: boolean;
}

const ADS_QUALIFIED_LABEL: Record<ScoredForm, string | undefined> = {
  quiz: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_QUALIFIED_HOME,
  pro: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_QUALIFIED_PRO,
};
const QUALIFIED_EVENT: Record<ScoredForm, string> = { quiz: "QualifiedHomeownerLead", pro: "QualifiedProLead" };

/** quiz_start / pro_start — call once, on the first answer. */
export function trackFormStart(form: ScoredForm): void {
  gtagEvent(form === "quiz" ? "quiz_start" : "pro_start", {});
}

/** quiz_step / pro_step — call on each step, with its number (1-based). */
export function trackFormStep(form: ScoredForm, step: number, stepName?: string): void {
  gtagEvent(form === "quiz" ? "quiz_step" : "pro_step", { step, step_name: stepName });
}

/** lead_submitted on every submit; the Qualified event only when /api/lead says so. */
export function trackScoredLead(form: ScoredForm, result: ScoredLeadResult): void {
  gtagEvent("lead_submitted", { form, screen: result.screen, event_id: result.eventId });
  if (!result.qualified) return;
  trackPixelOnly(QUALIFIED_EVENT[form], { content_category: form === "quiz" ? "home" : "trade" }, result.eventId);
  const label = ADS_QUALIFIED_LABEL[form];
  if (ADS_ID && label) gtagEvent("conversion", { send_to: `${ADS_ID}/${label}`, transaction_id: result.eventId });
}

const ADS_CLICK_LABEL = {
  call: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_CLICK_CALL,
  whatsapp: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_CLICK_WHATSAPP,
};

/** click_call / click_whatsapp to GA4, plus a Google Ads conversion when its label is set. */
export function trackContactClick(kind: "call" | "whatsapp", params: Record<string, unknown> = {}): void {
  gtagEvent(kind === "call" ? "click_call" : "click_whatsapp", params);
  const label = ADS_CLICK_LABEL[kind];
  if (ADS_ID && label) gtagEvent("conversion", { send_to: `${ADS_ID}/${label}` });
}
