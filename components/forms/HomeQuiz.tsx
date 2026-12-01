"use client";

// Homeowner Project Quiz (brief §4). The only homeowner form on the site: inline on
// /get-a-quote and /fence-installation-miami, and in a modal from every "Get a Home Quote"
// link (QuizLauncher). No prices or scores are shown — /api/lead scores server-side and the
// thank-you page shows only the final screen for the result.

import { useRouter } from "next/navigation";
import StepForm, { clearSavedProgress, type Answers, type StepDef } from "@/components/forms/StepForm";
import { submitScored } from "@/components/forms/submit-scored";
import { PRO_CARRY_KEY, QUIZ_STORAGE_KEY } from "@/components/forms/quiz-params";
import {
  ADDON_COVERED_BY,
  BUDGET_HELPER,
  BUDGETS,
  CLADDING_AREAS,
  DELIVERY_OPTIONS,
  DIY_ACK_TEXT,
  FENCE_LENGTH_HELPER,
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
} from "@/lib/forms/quiz";

const productOnly = (a: Answers) => a.path === "own_installer" || a.path === "diy";

function steps(a: Answers): StepDef[] {
  const s: StepDef[] = [
    {
      id: "zip",
      title: "What's your project's zip code?",
      fields: [{ name: "zip", type: "zip", label: "Project ZIP code", required: true, placeholder: "e.g. 33134" }],
    },
  ];

  // Out of area: the message, with optional contact details for supply-only follow-up.
  if (a._inArea === "no") {
    s.push({
      id: "out_of_area",
      title: "We don't currently install in your area.",
      helper: "If you have your own installer, we can supply the product. Leave your details and we'll follow up. This is optional.",
      fields: [
        { name: "contactName", type: "text", label: "Name", autoComplete: "name" },
        { name: "phone", type: "tel", label: "Mobile phone", placeholder: "(305) 555-0123" },
        { name: "email", type: "email", label: "Email" },
      ],
      nextLabel: "Send my details",
    });
    return s;
  }

  const products = Array.isArray(a.products) ? a.products : [];
  s.push(
    { id: "products", title: "What are you planning?", fields: [{ name: "products", type: "multi", options: QUIZ_PRODUCTS, required: true }] },
    {
      id: "path",
      title: "How would you like to do this project?",
      fields: [{ name: "path", type: "single", options: QUIZ_PATHS.filter((p) => QUIZ_ALLOWS_DIY || p.value !== "diy"), required: true }],
    }
  );
  if (products.includes("fence"))
    s.push({ id: "fenceLength", title: "About how long is the fence?", helper: FENCE_LENGTH_HELPER, fields: [{ name: "fenceLength", type: "single", options: FENCE_LENGTHS, required: true }] });
  if (products.includes("gate_pedestrian"))
    s.push({ id: "gatesPedestrian", title: "How many pedestrian/side gates?", fields: [{ name: "gatesPedestrian", type: "single", options: GATE_COUNTS, required: true }] });
  if (products.includes("gate_driveway"))
    s.push({ id: "gatesDriveway", title: "How many driveway gates?", fields: [{ name: "gatesDriveway", type: "single", options: GATE_COUNTS, required: true }] });
  if (products.includes("pergola"))
    s.push({ id: "pergolaSize", title: "What size pergola?", fields: [{ name: "pergolaSize", type: "single", options: PERGOLA_SIZES, required: true }] });
  if (products.includes("cladding"))
    s.push({ id: "claddingArea", title: "About how much wall cladding?", fields: [{ name: "claddingArea", type: "single", options: CLADDING_AREAS, required: true }] });

  const addons = QUIZ_ADDONS.filter((o) => !(ADDON_COVERED_BY[o.value] ?? []).some((p) => products.includes(p)));
  if (addons.length > 1)
    s.push({ id: "addons", title: "Would you consider adding any of these?", fields: [{ name: "addons", type: "multi", options: addons, exclusive: "none", required: true }] });

  if (productOnly(a)) {
    s.push({
      id: "followup",
      title: a.path === "diy" ? "Delivery, and who installs it" : "Delivery, and your installer",
      fields: [
        { name: "delivery", type: "single", label: "Delivery or pickup?", options: DELIVERY_OPTIONS, required: true },
        ...(a.path === "own_installer" ? [{ name: "installerCompany", type: "text" as const, label: "Who is installing? (company name)" }] : []),
        ...(a.path === "diy" ? [{ name: "diyAck", type: "check" as const, checkLabel: DIY_ACK_TEXT, required: true }] : []),
      ],
    });
  }

  s.push(
    { id: "owner", title: "Do you own the property?", fields: [{ name: "owner", type: "single", options: OWNERSHIP, required: true }] },
    { id: "hoa", title: "Is an HOA involved?", fields: [{ name: "hoa", type: "single", options: HOA, required: true }] },
    { id: "timeline", title: "When do you want it done?", fields: [{ name: "timeline", type: "single", options: TIMELINES, required: true }] },
    { id: "budget", title: "What investment range are you considering?", helper: BUDGET_HELPER, fields: [{ name: "budget", type: "single", options: BUDGETS, required: true }] },
    {
      id: "details",
      title: "Your details",
      fields: [
        { name: "contactName", type: "text", label: "Name", required: true, autoComplete: "name" },
        { name: "phone", type: "tel", label: "Mobile phone", required: true, placeholder: "(305) 555-0123" },
        { name: "email", type: "email", label: "Email", required: true },
        { name: "okToText", type: "check", checkLabel: "OK to text me" },
        { name: "notes", type: "textarea", label: "Notes", placeholder: "Anything we should know?" },
        {
          name: "photos",
          type: "upload",
          label: "Photos of the area",
          upload: { kind: "photo", maxFiles: MAX_QUIZ_PHOTOS, maxTotalBytes: 50 * 1024 * 1024, accept: "image/*", hint: `Up to ${MAX_QUIZ_PHOTOS} photos. Helps us plan your visit.` },
        },
      ],
    }
  );
  return s;
}

/** Quiz products → the in-house booking form's project key on /thank-you-home. */
const BOOKING_KEY: Record<string, string> = {
  fence: "fence",
  gate_pedestrian: "gate",
  gate_driveway: "gate",
  pergola: "pergola",
  cladding: "cladding",
  container_pool: "container-pool",
  full_package: "outdoor-living-package",
};

export default function HomeQuiz({ initial = {} }: { initial?: Answers }) {
  const router = useRouter();

  async function beforeNext(stepId: string, a: Answers) {
    if (stepId === "zip") {
      try {
        const res = await fetch(`/api/zone-check?zip=${encodeURIComponent(String(a.zip))}`);
        const data = (await res.json()) as { inArea?: boolean };
        // If the check itself fails, carry on: /api/lead classifies the ZIP again anyway.
        return { answers: { _inArea: data.inArea === false ? "no" : "yes" } };
      } catch {
        return { answers: { _inArea: "yes" } };
      }
    }
    if (stepId === "owner" && a.owner === "builder") {
      // Brief §4 Q7: builders and contractors go to the Pro form with their answers.
      try {
        sessionStorage.setItem(PRO_CARRY_KEY, JSON.stringify({ zip: a.zip, products: a.products }));
      } catch {
        /* ignore */
      }
      router.push("/pro?from=quiz");
      return { stop: true };
    }
  }

  async function onSubmit(a: Answers, meta: { hp: string; elapsedMs: number }) {
    const outOfArea = a._inArea === "no";
    // Out of area with no contact details: nothing to send, just the message.
    if (outOfArea && !a.phone && !a.email) {
      clearSavedProgress(QUIZ_STORAGE_KEY);
      router.push("/thank-you-home?screen=out_of_area");
      return null;
    }
    const values = outOfArea ? { zip: a.zip, contactName: a.contactName, phone: a.phone, email: a.email } : a;
    const products = Array.isArray(a.products) ? a.products : [];
    try {
      const r = await submitScored("quiz", values, meta, { projectType: BOOKING_KEY[products[0] ?? ""] ?? "" });
      clearSavedProgress(QUIZ_STORAGE_KEY);
      router.push(`/thank-you-home?screen=${encodeURIComponent(r.screen)}`);
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : "We couldn't send your details.";
    }
  }

  return (
    <StepForm
      form="quiz"
      storageKey={QUIZ_STORAGE_KEY}
      steps={steps}
      initial={initial}
      beforeNext={beforeNext}
      onSubmit={onSubmit}
      submitLabel="See my next step"
    />
  );
}
