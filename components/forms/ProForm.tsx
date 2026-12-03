"use client";

// Pro form (brief §5): one form, three branches — developers/builders/GCs (A), fence, pool
// and landscape contractors (B), architects and designers (C). Lives at /pro; links
// preselect the role with ?role=developer|contractor|architect. Contact details come last.

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import StepForm, { clearSavedProgress, type Answers, type StepDef } from "@/components/forms/StepForm";
import { submitScored } from "@/components/forms/submit-scored";
import { PRO_CARRY_KEY } from "@/components/forms/quiz-params";
import {
  ARCHITECT_NEEDS,
  BUILD_FREQUENCY,
  CURRENT_PROJECT,
  INSTALLS_NOW,
  MAX_PLAN_BYTES_TOTAL,
  MAX_PLAN_FILES,
  MONTHLY_SPEND,
  PLAN_FILE_TYPES,
  PRO_DELIVERY,
  PRO_PRODUCTS,
  PRO_ROLE_PARAM,
  PRO_ROLES,
  PROJECT_SCOPE,
  PROJECT_STAGES,
  PROJECT_TYPES,
  SERVICE_COUNTIES,
  SUPPLY_MODES,
  proBranch,
} from "@/lib/forms/pro";

export const PRO_STORAGE_KEY = "efs_pro";

const ROLE_OPTIONS = [...PRO_ROLES, { value: "homeowner", label: "I'm a homeowner" }];

function steps(a: Answers): StepDef[] {
  const s: StepDef[] = [{ id: "role", title: "What best describes you?", fields: [{ name: "role", type: "single", options: ROLE_OPTIONS, required: true }] }];
  const branch = proBranch(typeof a.role === "string" ? a.role : undefined);

  if (branch === "A") {
    s.push(
      { id: "location", title: "Where's the project?", fields: [{ name: "location", type: "text", label: "Project location (city or ZIP)", required: true, placeholder: "e.g. Coral Gables or 33134" }] },
      { id: "projectType", title: "What type of project?", fields: [{ name: "projectType", type: "single", options: PROJECT_TYPES, required: true }] },
      { id: "scope", title: "What's in scope?", fields: [{ name: "scope", type: "multi", options: PROJECT_SCOPE, required: true }] },
      {
        id: "size",
        title: "Rough size",
        helper: "Both optional. Estimates are fine.",
        fields: [
          { name: "homesCount", type: "text", label: "Number of homes or units", placeholder: "e.g. 1, or 12" },
          { name: "fenceLengthFt", type: "text", label: "Approximate fence length", placeholder: "e.g. 300 ft" },
        ],
      },
      { id: "stage", title: "What stage is the project in?", fields: [{ name: "stage", type: "single", options: PROJECT_STAGES, required: true }] },
      { id: "supplyMode", title: "Supply only, or supply and installation?", fields: [{ name: "supplyMode", type: "single", options: SUPPLY_MODES, required: true }] },
      { id: "frequency", title: "How often do you build?", fields: [{ name: "frequency", type: "single", options: BUILD_FREQUENCY, required: true }] },
      {
        id: "plans",
        title: "Upload plans or renderings",
        helper: "Optional. We'll send a takeoff and package quote from your plans.",
        fields: [
          {
            name: "plans",
            type: "upload",
            label: "Plans or renderings",
            upload: { kind: "plan", maxFiles: MAX_PLAN_FILES, maxTotalBytes: MAX_PLAN_BYTES_TOTAL, accept: PLAN_FILE_TYPES.join(","), extensions: PLAN_FILE_TYPES, hint: "PDF, DWG, JPG or PNG; up to 25 MB total." },
          },
        ],
      },
      {
        id: "details",
        title: "Your details",
        fields: [
          { name: "company", type: "text", label: "Company name", required: true, autoComplete: "organization" },
          { name: "website", type: "text", label: "Company website", required: true, placeholder: "e.g. yourcompany.com", autoComplete: "url" },
          { name: "contactName", type: "text", label: "Name", required: true, autoComplete: "name" },
          { name: "jobTitle", type: "text", label: "Your role", placeholder: "e.g. Project manager", autoComplete: "organization-title" },
          { name: "phone", type: "tel", label: "Phone", required: true, placeholder: "(305) 555-0123" },
          { name: "email", type: "email", label: "Email", required: true },
        ],
      }
    );
  } else if (branch === "B") {
    s.push(
      { id: "serviceCounties", title: "Where do you work?", fields: [{ name: "serviceCounties", type: "multi", options: SERVICE_COUNTIES, required: true }] },
      { id: "products", title: "What would you buy from us?", fields: [{ name: "products", type: "multi", options: PRO_PRODUCTS, required: true }] },
      { id: "monthlySpend", title: "Estimated monthly material spend", helper: "Trade accounts start at $20k a month.", fields: [{ name: "monthlySpend", type: "single", options: MONTHLY_SPEND, required: true }] },
      { id: "installsNow", title: "What do you install now?", fields: [{ name: "installsNow", type: "multi", options: INSTALLS_NOW, required: true }] },
      { id: "delivery", title: "Delivery or pickup?", fields: [{ name: "delivery", type: "single", options: PRO_DELIVERY, required: true }] },
      {
        id: "details",
        title: "Your details",
        fields: [
          { name: "company", type: "text", label: "Company name", required: true, autoComplete: "organization" },
          { name: "license", type: "text", label: "License #" },
          { name: "website", type: "text", label: "Website or Instagram", required: true, placeholder: "yourcompany.com or @yourcompany" },
          { name: "contactName", type: "text", label: "Name", required: true, autoComplete: "name" },
          { name: "phone", type: "tel", label: "Phone", required: true, placeholder: "(305) 555-0123" },
          { name: "email", type: "email", label: "Email", required: true },
        ],
      }
    );
  } else if (branch === "C") {
    s.push(
      {
        id: "firm",
        title: "Your firm",
        fields: [
          { name: "company", type: "text", label: "Firm name", required: true, autoComplete: "organization" },
          { name: "website", type: "text", label: "Firm website", required: true, placeholder: "e.g. yourfirm.com", autoComplete: "url" },
        ],
      },
      { id: "currentProject", title: "Do you have a current project where WPC could be specified?", fields: [{ name: "currentProject", type: "single", options: CURRENT_PROJECT, required: true }] }
    );
    if (a.currentProject === "yes") {
      s.push({
        id: "project",
        title: "About the project",
        fields: [
          { name: "projectStage", type: "single", label: "Stage", options: PROJECT_STAGES, required: true },
          { name: "projectLocation", type: "text", label: "Location (city or ZIP)", required: true },
        ],
      });
    }
    s.push(
      { id: "needs", title: "What do you need?", fields: [{ name: "needs", type: "multi", options: ARCHITECT_NEEDS, required: true }] },
      {
        id: "details",
        title: "Your details",
        fields: [
          { name: "contactName", type: "text", label: "Name", required: true, autoComplete: "name" },
          { name: "phone", type: "tel", label: "Phone", required: true, placeholder: "(305) 555-0123" },
          { name: "email", type: "email", label: "Email", required: true },
        ],
      }
    );
  }
  return s;
}

// Quiz answers carried over when a builder/contractor picked "I'm a builder or contractor".
const SCOPE_FROM_QUIZ: Record<string, string> = {
  fence: "fence",
  gate_pedestrian: "gates",
  gate_driveway: "gates",
  pergola: "pergolas",
  cladding: "cladding",
  container_pool: "container_pool",
  full_package: "full_package",
};

export default function ProForm({ roleParam }: { roleParam?: string }) {
  const router = useRouter();
  const preset = roleParam ? PRO_ROLE_PARAM[roleParam] : undefined;
  const [initial, setInitial] = useState<Answers | null>(null);

  useEffect(() => {
    const start: Answers = preset ? { role: preset } : {};
    try {
      const raw = sessionStorage.getItem(PRO_CARRY_KEY);
      if (raw) {
        const carry = JSON.parse(raw) as { zip?: string; products?: string[] };
        if (carry.zip) start.location = carry.zip;
        const scope = Array.from(new Set((carry.products ?? []).map((p) => SCOPE_FROM_QUIZ[p]).filter(Boolean)));
        if (scope.length) start.scope = scope;
        sessionStorage.removeItem(PRO_CARRY_KEY);
      }
    } catch {
      /* ignore */
    }
    setInitial(start);
  }, [preset]);

  async function beforeNext(stepId: string, a: Answers) {
    if (stepId === "role" && a.role === "homeowner") {
      router.push("/get-a-quote");
      return { stop: true };
    }
  }

  async function onSubmit(a: Answers, meta: { hp: string; elapsedMs: number }) {
    try {
      const r = await submitScored("pro", a, meta);
      clearSavedProgress(PRO_STORAGE_KEY);
      router.push(`/thank-you-trade?screen=${encodeURIComponent(r.screen)}`);
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : "We couldn't send your details.";
    }
  }

  if (!initial) return <div className="efs-visit-form" style={{ minHeight: 360 }} aria-busy="true" />;
  return (
    <StepForm
      form="pro"
      storageKey={PRO_STORAGE_KEY}
      steps={steps}
      initial={initial}
      startAt={preset ? (proBranch(preset) === "C" ? "firm" : proBranch(preset) === "B" ? "serviceCounties" : "location") : undefined}
      beforeNext={beforeNext}
      onSubmit={onSubmit}
      submitLabel="Send"
    />
  );
}
