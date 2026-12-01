// Posts a Homeowner Quiz or Pro form submission to /api/lead and records what the
// thank-you page needs. Shared by HomeQuiz and ProForm.

import { getAttribution } from "@/lib/attribution";
import { saveLastLead } from "@/lib/last-lead";
import { SITE } from "@/lib/site-config";
import { trackScoredLead, type ScoredForm } from "@/lib/tracking";
import type { Answers } from "@/components/forms/StepForm";

export function newEventId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Drops internal keys ("_…") and empty answers. */
export function cleanAnswers(a: Answers): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  for (const [k, v] of Object.entries(a)) {
    if (k.startsWith("_") || v === undefined) continue;
    if (Array.isArray(v) ? v.length : String(v).trim()) out[k] = v;
  }
  return out;
}

export interface ScoredResponse {
  screen: string;
  eventId: string;
  qualified: boolean;
  delivered: boolean;
}

/** Resolves to the API's answer, or throws an Error whose message is safe to show. */
export async function submitScored(
  form: ScoredForm,
  answers: Answers,
  meta: { hp: string; elapsedMs: number },
  extraContact: Record<string, string> = {}
): Promise<ScoredResponse> {
  const params = new URLSearchParams(window.location.search);
  const values = cleanAnswers(answers);
  let res: Response;
  try {
    res = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: form === "quiz" ? "home_quiz" : "pro",
        values,
        attribution: { ...getAttribution(), utm_term: params.get("utm_term") ?? "", fbclid: params.get("fbclid") ?? "" },
        pageUrl: window.location.href,
        eventId: newEventId(),
        hp: meta.hp,
        elapsedMs: meta.elapsedMs,
      }),
    });
  } catch {
    throw new Error(`We couldn't send your details. Please try again or call us at ${SITE.phone.display}.`);
  }
  const data = (await res.json().catch(() => ({}))) as Partial<ScoredResponse> & { error?: string };
  if (!res.ok || !data.screen || !data.eventId) {
    throw new Error(`${data.error || "We couldn't send your details."} Please try again or call us at ${SITE.phone.display}.`);
  }
  const result: ScoredResponse = { screen: data.screen, eventId: data.eventId, qualified: Boolean(data.qualified), delivered: data.delivered !== false };
  saveLastLead(form === "quiz" ? "home_quiz" : "pro", { ...values, ...extraContact }, null, result.delivered);
  trackScoredLead(form, result);
  return result;
}
